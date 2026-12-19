"""One REST snapshot, bounded artwork cache and optional event listener per server."""

import asyncio
import logging
from collections import OrderedDict
from secrets import token_hex
from time import monotonic, time

from aiohttp import ClientError
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import AuthError
from .const import DOMAIN
from .models import items, number

_LOGGER = logging.getLogger(__name__)


class Sessions(DataUpdateCoordinator):
    def __init__(self, hass, entry, api):
        super().__init__(hass, _LOGGER, config_entry=entry, name=DOMAIN)
        self.entry = entry
        self.api = api
        self.identities = {}
        self.paths = {}
        self.cache = OrderedDict()
        self.art_limit = asyncio.Semaphore(3)
        self.changed = asyncio.Event()
        self.connected = False
        self.closed = False
        self.failures = 0
        self.tasks = []
        self.lock = asyncio.Lock()
        self.last_success = None
        self.events = 0
        self.refreshes = 0
        self.connections = 0
        self.last_attempt = 0

    def allowed(self, user):
        return bool(
            not self.closed
            and user
            and user.is_active
            and (user.is_admin or user.id in self.entry.options.get("users", []))
        )

    def interval(self):
        opts = self.entry.options
        if self.failures:
            return min(300, 10 * 2 ** min(self.failures - 1, 5))
        if self.connected:
            return (
                opts.get("reconcile_active", 30)
                if self.data
                else opts.get("reconcile_idle", 120)
            )
        return opts.get("active", 10) if self.data else opts.get("idle", 30)

    async def _async_update_data(self):
        async with self.lock:
            self.last_attempt = monotonic()
            self.refreshes += 1
            try:
                rows = await self.api.sessions()
            except AuthError:
                self.failures += 1
                raise ConfigEntryAuthFailed("Plex credentials rejected") from None
            except (ClientError, TimeoutError, ValueError, KeyError, TypeError):
                self.failures += 1
                raise UpdateFailed("Cannot read Plex sessions") from None
            if self.closed:
                raise UpdateFailed("Server unloaded")
            self.failures = 0
            self.last_success = time()
            identities = {}
            paths = {}
            result = []
            previous = {path: ref for ref, path in self.paths.items()}
            for key, path, row in rows:
                sid = self.identities.get(key) or token_hex(12)
                identities[key] = sid
                if path:
                    ref = previous.setdefault(path, token_hex(16))
                    paths[ref] = path
                    row["art"] = ref
                result.append(dict(row, id=sid, observed=self.last_success))
            self.identities = identities
            self.paths = paths
            for ref in list(self.cache):
                if ref not in paths:
                    self.cache.pop(ref)
            return result

    async def image(self, ref):
        async with self.art_limit:
            if self.closed or not self.last_update_success or ref not in self.paths:
                raise KeyError
            if ref not in self.cache:
                image = await self.api.artwork(self.paths[ref])
                if self.closed or ref not in self.paths or not self.last_update_success:
                    raise KeyError
                self.cache[ref] = image
                while sum(len(x[0]) for x in self.cache.values()) > 12 * 1024**2:
                    self.cache.popitem(last=False)
            self.cache.move_to_end(ref)
            return self.cache[ref]

    def _connected(self):
        self.connected = True
        self.connections += 1
        self.changed.set()

    def _notification(self, payload):
        if not isinstance(payload, dict) or payload.get("type") not in (
            "playing",
            "transcodeSession.update",
            "transcodeSession.end",
        ):
            return
        self.events += 1
        if payload["type"] != "playing":
            # Transcoder progress may arrive many times a second.
            if monotonic() - self.last_attempt >= 10:
                self.changed.set()
            return
        notifications = items(
            payload.get("PlaySessionStateNotification", payload.get("_children"))
        )
        if not notifications:
            self.changed.set()
        for message in notifications:
            key = str(message.get("sessionKey", ""))
            match = next(
                ((k, sid) for k, sid in self.identities.items() if k[0] == key), None
            )
            state = message.get("state")
            if (
                not match
                or state not in ("paused", "playing", "buffering")
                or str(message.get("ratingKey", match[0][1])) != match[0][1]
                or not self.last_update_success
            ):
                self.changed.set()
                continue
            offset = number(message.get("viewOffset"))
            for row in self.data:
                if row["id"] == match[1]:
                    if offset is None:
                        self.changed.set()
                        break
                    # Replace the snapshot so older consumers retain their original values.
                    changed = dict(
                        row, state=state, position=offset / 1000, observed=time()
                    )
                    self.async_set_updated_data(
                        [changed if old is row else old for old in self.data]
                    )
                    break

    async def _listen(self):
        delay = 5
        while not self.closed:
            try:
                await self.api.listen(self._connected, self._notification)
            except (TimeoutError, ClientError, ValueError, OSError):
                pass
            finally:
                if self.connected:
                    delay = 5
                    self.connected = False
                    self.changed.set()
            await asyncio.sleep(delay)
            delay = min(delay * 2, 300)

    async def _poll(self):
        while not self.closed:
            deadline = self.last_attempt + self.interval()
            try:
                await asyncio.wait_for(
                    self.changed.wait(), max(0, deadline - monotonic())
                )
            except TimeoutError:
                pass
            # Combine bursts and respect error backoff even while notifications arrive.
            earliest = self.last_attempt + (self.interval() if self.failures else 2)
            await asyncio.sleep(max(0.25, earliest - monotonic()))
            self.changed.clear()
            await self.async_refresh()

    def start(self):
        workers = [self._poll]
        if self.entry.options.get("notifications", False):
            workers.append(self._listen)
        for worker in workers:
            self.tasks.append(
                self.entry.async_create_background_task(
                    self.hass, worker(), f"{DOMAIN} {worker.__name__}"
                )
            )

    async def stop(self):
        self.closed = True
        for task in self.tasks:
            task.cancel()
        await asyncio.gather(*self.tasks, return_exceptions=True)
        await self.async_shutdown()
        self.paths.clear()
        self.cache.clear()
        self.identities.clear()
        self.data = []
