# Testing Plex Sessions

## Automated checks

Run from a clean checkout with Python 3.14 and Node 24.

```sh
python3.14 -m venv .ha
.ha/bin/python -m pip install -r requirements-test.txt
.ha/bin/python -m pytest -q
.ha/bin/ruff check .
.ha/bin/ruff format --check .
.ha/bin/python tools/validate.py
cd frontend
npm ci
npm run build
npx playwright install chromium
npm test
```

Use a separate environment for the matching-version smoke test. It boots local Home Assistant with synthetic sessions and a temporary configuration.

```sh
python3.14 -m venv .current
.current/bin/python -m pip install homeassistant==2026.12.2 home-assistant-frontend==20261125.5
.current/bin/python -m tools.smoke
```

Commit changes to the compiled module alongside the TypeScript source. CI checks for drift. Transport tests use a temporary loopback TLS server. No real credentials are needed for any CI job.

## Private live checks

Use an owned Plex server. Never save real responses or unsanitised traces as test fixtures. To check the parser before installation, run `python tools/build_probe.py` in the checkout and run `python3 plex-check.pyz` locally in an interactive terminal. Use the trusted HTTPS origin and a token entered at the hidden prompt. The probe uses one read-only request and reports counts, artwork path coverage and field names. The optional probe does not test authentication via Plex sign-in or notification reliability.

Record each check with build SHA, client type, observed result and any discrepancy. Treat each check below as pending until verified on the actual installation.

On beta 2, live polling checks covered play, pause, resume and stop. The active count matched the official integration. Plex Web testing confirmed episode artwork, local and remote client labels, audio conversion and hardware video transcoding. The tester also reported a brief “Connecting…” flash with **Hide when idle** enabled. The tester subsequently confirmed the idle flicker was resolved.

The tester observed noticeably quicker updates after enabling Plex WebSocket notifications. Long-duration checks, event loss and reconnection still need live measurements.

On beta 4, a local Chromium run against Home Assistant 2026.12.2 used simulated Plex approval and a single synthetic server. The native setup dialog opened the popup. The return page closed it and setup reached the Home Assistant device naming screen without a manual confirmation or address choice. The tester subsequently confirmed the revised sign-in worked on the live installation.

Beta 5 adds an automated WebSocket disconnect and recovery check. It verifies that a missed stop is reconciled via polling, a fresh socket takes over and reload leaves one listener. An in-memory Home Assistant Recorder test verifies that the session count is stored without session attributes. It also checks anonymisation and disabling the structured sensor.

With synthetic sessions in Chromium, the native card editor was exercised on Home Assistant 2026.10.4 and 2026.12.2. An early bundle load originally left the card unregistered on 2026.10.4. After deferring registration, both versions loaded the card, updated the preview, saved changes, retained the selected server on disk and reopened the editor. The form fitted a 390 px viewport on both versions. Companion app checks remain separate.

Before publishing, try editing an existing card in the live dashboard. Change the accent and artwork size, toggle artwork and idle visibility, then save and reopen the card. Verify the previous server selection and all unrelated settings remain intact.

| Stage | Check | Expected result |
| --- | --- | --- |
| Setup | Compare official Plex and new active count during playback | Same stable count after one polling cycle, no new media players |
| Sessions | Play movie, episode, music and live TV if available | Correct artwork, media identity, timing and idle state |
| Decisions | Direct Play, remux, audio-only conversion, video HW and SW | Match Plex Dashboard or explicitly report unknown |
| Events | Compare polling and notifications during repeated start, pause, seek, resume, next and stop | No stale session after reconciliation. Record lag and missed events |
| Load | Observe ten idle and ten active minutes per mode | Compare API requests, CPU, memory, disconnects and reconnection counts |
| Recovery | Disable notifications, reload and reconnect during playback | Return to one listener per configured server and one card module |
| Permissions | Admin, denied user and explicitly allowed user, then revoke | Only permitted sessions and artwork. No old art after revocation |
| Network | LAN, Nabu Casa and Companion app over cellular, then app resume | Authenticated artwork and fresh progress after reconnection |
| Privacy | Test structured modes and inspect history | Session attribute absent from Recorder and removed when disabled |
| Removal | Remove a second test server, then last test entry | Other servers remain usable, no orphan devices, entities or resource entries |

Keep the repository private until the owner approves publication. CI produces a test archive only. Marketplace installation and public catalog checks require a public repository and must be tested separately after authorisation.
