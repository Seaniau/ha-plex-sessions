"""Read-only, local parser check. No files, telemetry, tokens in URLs or raw output."""

import getpass
import http.client
import json
import ssl
from urllib.parse import urlsplit

from models import aggregate, snapshot


def main():
    url = urlsplit(input("Trusted Plex HTTPS server URL (include port): ").strip())
    if (
        url.scheme != "https"
        or not url.hostname
        or url.username
        or url.password
        or url.query
        or url.fragment
        or url.path not in ("", "/")
    ):
        raise ValueError
    conn = http.client.HTTPSConnection(
        url.hostname, url.port or 443, timeout=10, context=ssl.create_default_context()
    )
    token = getpass.getpass("Plex token (hidden, used once): ")
    conn.request(
        "GET",
        "/status/sessions",
        headers={
            "Accept": "application/json",
            "X-Plex-Token": token,
            "X-Plex-Client-Identifier": "plex-sessions-local-check",
        },
    )
    response = conn.getresponse()
    if response.status != 200:
        print("HTTP status", response.status)
        return
    parsed = snapshot(json.loads(response.read(8 * 1024**2)))
    print("Counts and estimated Mbps", aggregate([row for _, _, row in parsed]))
    print("Recognised artwork paths", sum(bool(path) for _, path, _ in parsed))
    print("Fields present", sorted({key for _, _, row in parsed for key in row}))


if __name__ == "__main__":
    try:
        main()
    except Exception as err:
        print("Check failed", type(err).__name__)
        raise SystemExit(1)
