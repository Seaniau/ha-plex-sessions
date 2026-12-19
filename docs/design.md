# Data flow and security

## Trust boundaries

Plex Sessions uses a separate Plex client ID and credentials. Plex sign-in requests a PIN from plex.tv and lists owner resources with secure plex.direct connections. The chosen server token is kept in a Home Assistant config entry. Manual mode accepts a trusted HTTPS origin and token. The integration checks the server identity at setup and reconfiguration. Protect the HA configuration and backups as secrets. Plex credentials can carry privileges beyond the read operations this integration uses.

Home Assistant opens Plex in an external setup step. When available, the Home Assistant frontend origin is sent to Plex for the return address. The public return page only closes the window or displays instructions. It accepts no credentials or flow identifiers and cannot advance setup. Home Assistant checks the strong PIN directly with plex.tv every two seconds until approval, cancellation or expiry (at most five minutes). This also works when the browser cannot reach the return page. The setup check runs independently of the session update settings.

The server list groups secure addresses by machine identifier. Automatic selection is limited to a Plex-reported local address without relay. Remote connections require explicit selection. Reauthentication and reconfiguration only accept the original server identity.

Only the server sees the token in a request header during normal monitoring. No Plex URL, token, raw session key or media file path is needed by the card. Reauthentication is required after token revocation. Diagnostics report connection and request counts only.

## Sessions

A coordinator per entry calls `GET /status/sessions` and normalises selected JSON fields. One task serialises scheduled requests and event-triggered updates. Another optional worker listens over WSS, tries the plural endpoint first and retries the documented singular spelling on a 400 or 404. Both protocols reject redirects. The listener ignores unrelated library messages. Changes in state and position for known items update memory. New, stopped or changed items trigger a fresh snapshot. REST errors back off to five minutes. Disconnection returns the coordinator to the polling interval.

Subscriptions use the existing HA WebSocket with command `plex_sessions/subscribe`. Each message contains `version`, `now` in Unix seconds, and an array of permitted servers. Each server contains `id` (HA config entry), `name`, `available` and `sessions`. Session IDs and artwork references are opaque and temporary. A session includes a playback state, item type, title, estimated position and duration in seconds when available, observation time, and optional display and stream fields. Bandwidth and bitrate are in kbit/s. Transcoding progress is a percentage. Clients must tolerate absent fields.

The response-only action and artwork endpoint use the same server-specific access rule. User IDs are local HA account IDs. A filter on Plex username in the editor is a presentation preference. The optional structured entity intentionally has separate visibility. See [HA permissions](https://developers.home-assistant.io/docs/auth_permissions/) and [attribute history](https://contributors.home-assistant.io/core/entities/state-attributes/).

## Artwork

The card uses authenticated HA fetches, including when accessing HA remotely. The HTTP view accepts an entry ID and a random reference. It can only resolve thumbnail or artwork paths from the latest successful session list. It checks authorisation before reading the cache and again before responding. Responses must pass image content type, signature and byte-limit checks. Only JPEG, PNG and WebP are supported. There is a 4 MiB limit per image and a 12 MiB memory cache per server. The browser receives a private no-store response, creates a blob URL and revokes it when unused. External user avatars are deliberately excluded.

## Lifecycle

The card and its editor share one bundle. It waits for the Home Assistant root element before initialising Lit, so an early script load does not register elements in an obsolete registry. The editor supplies Home Assistant forms with permitted server names and IDs, keeps hidden settings and writes the same flat configuration keys as the YAML editor.

The frontend bundle is served from one static route. Its content hash versions the module URL. The first loaded entry registers the module, and the last unload removes its registration. Domain-wide HTTP routes and WebSocket commands persist until Core restarts. They resolve current entries at request time and have no session data after the last unload. HA owns entity and device registry cleanup. Unload cancels per-entry workers, empties caches and informs card subscribers. Users retain their dashboard configurations.
