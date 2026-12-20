# Plex Sessions

A read-only Home Assistant integration and Now Playing card for Plex Media Server. See what's playing, where it is playing, and which streams need transcoding. Each server gets a single device with aggregate sensors. The card works alongside the official Plex integration, with independent authentication and no client entities.

**Public beta.** Community testing is welcome. Please share reproducible [bug reports](https://github.com/Seaniau/ha-plex-sessions/issues/new?template=bug_report.md) and [feature requests](https://github.com/Seaniau/ha-plex-sessions/issues/new?template=feature_request.md), especially for different Plex clients, multiple servers and remote access.

<img src="docs/now-playing.png" width="392" alt="Two simulated streams with poster art, playback progress, Direct Play and hardware transcode details">

*Browser test with fictional sessions and artwork. Colours and icons follow your Home Assistant theme.*

## Install

Use Home Assistant Core 2026.10.4 or later and a Plex server reachable over HTTPS with a trusted certificate. Sign in with the server owner's account. The card and integration ship together.

### Manual installation

1. Download the beta ZIP from [GitHub Releases](https://github.com/Seaniau/ha-plex-sessions/releases) and extract it.
2. Copy the entire `custom_components/plex_sessions` directory, including `frontend`, into your Home Assistant configuration directory under `custom_components`. The result should contain `/config/custom_components/plex_sessions/manifest.json` on HA OS. Keep any other integrations in place.
3. Restart Home Assistant at a convenient time. Open **Settings → Devices & services → Add integration → Plex Sessions**.
4. Choose **Sign in with Plex**. Allow Plex Sessions in the Plex window. Home Assistant continues automatically. If you own several servers, choose one by name. Setup tries a local HTTPS connection and checks the server identity and access to sessions. If needed, select an address to retry or use a remote connection. For a trusted reverse proxy or a custom host, choose manual setup and enter the HTTPS origin, port and Plex token in Home Assistant.
5. Reload the Home Assistant page. Choose **Add card → Plex Sessions**. The card uses all permitted servers by default. Repeat integration setup for another server.

For an upgrade, save a copy of the previous component folder outside `custom_components`, replace the folder, restart Home Assistant and reload the page. Restore the previous folder and restart to roll back. Keep a backup of your HA configuration before testing development builds.

### Marketplace or HACS

On Home Assistant 2026.11 or later, open **Settings → Marketplace → Add from link**, connect GitHub when prompted, and add `https://github.com/Seaniau/ha-plex-sessions` as an **Integration**. Enable the repository's **Pre-release** switch and select the beta version. On Home Assistant 2026.10.4 with HACS, add the same URL under **Custom repositories → Integration** and enable beta versions. After installation, restart Home Assistant, add the integration under **Devices & services**, then add the **Plex Sessions** card from the dashboard editor. [Marketplace installation requirements](https://www.home-assistant.io/integrations/marketplace/)

## Compatibility and beta limitations

- Tested with Home Assistant 2026.10.4 and 2026.12.2. Core 2026.10.4 is the minimum supported version.
- Automatic discovery lists owned servers with secure `plex.direct` addresses. Use manual setup for other trusted HTTPS origins. A valid certificate and permission to read Plex sessions are required.
- Plex WebSocket notifications are optional. Polling is the default and also reconciles session state when notifications are enabled.
- Playback details depend on the Plex server and client. Missing artwork or unsupported stream metadata may leave some fields blank.
- Remote access and Companion app coverage is limited. Browser or app settings may affect Plex sign-in popup behaviour.

## Card settings

[Preview the Home Assistant card editor](docs/editor.png) with a simulated stream.

Select **Edit card** to change the heading and layout. Open **Appearance** to adjust artwork, accent colour, viewer names and the summary. Use **Filters** to choose a server, media type or Plex user. **Advanced** controls idle behaviour and transcoding progress. Hidden options keep their values when you switch layouts or disable artwork.

The colour picker saves hex colours. Existing CSS colour expressions stay editable as text. Clear the expression to restore the picker. The artwork slider sets a preferred width in expandable and detailed layouts. The card scales artwork down to fit narrow columns.

For YAML setup, paste the following into a manual card.

```yaml
type: custom:plex-sessions-card
title: Now Playing
layout: expandable
backdrop: true
show_transcode_progress: true
hide_idle: false
```

| Option | Default | Behaviour |
| --- | --- | --- |
| `layout` | `expandable` | Tap Stream details to expand. Use `compact` for a smaller list or `detailed` to keep details visible. |
| `server` | All permitted | Select a server using the editor. YAML accepts an HA config entry ID. |
| `user`, `media_type` | All | Exact Plex display name or type such as `movie`, `episode` or `track`. Display filters have no effect on access. |
| `title`, `empty_text` | Now Playing, Nothing playing | Heading and idle message |
| `show_summary`, `show_user`, `show_art` | True | Control individual presentation elements |
| `backdrop`, `hide_idle` | False | Blur artwork behind each stream or hide a healthy idle card |
| `poster_width`, `accent` | 106, gold | Preferred width in pixels (54–160) and CSS colour |
| `show_transcode_progress` | True | Show transcoder completion separately from playback in expanded details |

With **Hide when idle** enabled, the card stays hidden during startup and brief reconnects. It appears when a matching session starts. Access errors remain visible, and a connection warning appears after five seconds without an initial session update.

Playback advances locally while playing and stops on pause or buffering. A seek or fresh snapshot corrects it. Live sessions and items without a usable duration or offset omit the timeline. A transcoder can finish processing well before playback ends.

**HW** indicates a reported hardware pipeline. **HW encode** and **HW decode** identify specific stages. **SW** requires explicit software evidence. The card leaves acceleration unspecified when Plex reports too little. A request for acceleration alone cannot confirm its use. Some clients omit stream fields. Treat bandwidth as a Plex estimate in Mbit/s.

## Sensors and privacy

| Enabled by default | Disabled by default |
| --- | --- |
| Active sessions, Playing, Paused, Transcoding | Direct Play, Direct Stream, Estimated bandwidth |

Enable additional aggregate entities on the server's device page. A failed connection marks sensors unavailable. An empty, successful response gives zero active sessions.

**Only administrators have detailed access initially.** In the integration options, each selected HA account gets access to every viewer, title and artwork on that server. Anyone able to read aggregate sensors can still infer activity. Do not display private information on a shared screen.

The optional **Structured sensor** starts off. Anonymised mode exposes technical fields and state. Full mode adds titles, users, clients and position in seconds and requires acknowledgement. Anyone who can read this sensor can see its attributes, even without permission to use the card. The `sessions` attribute is excluded from Recorder. Count changes, automation traces, third-party consumers and backups may still retain information. Disable the option to remove the sensor.

Example for an anonymised sensor, substituting the actual entity ID from your device page.

```jinja
{{ (state_attr('sensor.plex_sessions_demo_session_details', 'sessions') or [])
   | selectattr('decision', 'eq', 'transcode') | list | count }}
```

The `plex_sessions.get_sessions` action takes `config_entry_id` and returns the current snapshot for an authorised calling user. It rejects calls without a user context. Use aggregate sensors or the opt-in sensor for unattended automations. See [data and security](docs/design.md).

## Monitoring and recovery

Polling defaults to 10 seconds during playback and 30 seconds when idle. Try 30 and 60 seconds on a low-power server. For faster updates, enable **Use Plex notifications** in options. This experimental mode reconciles every 30 seconds while active and 120 seconds at idle, with automatic polling fallback. Each interval is adjustable from 5 to 600 seconds.

- **Sign-in window** — If your browser blocks the popup, use the link in the Home Assistant dialog. If the window stays open after approval, switch back to Home Assistant. An expired sign-in offers a fresh attempt. To sign in again for an existing server, choose **Reconfigure** on its integration entry.
- **Cannot connect** — Check that Home Assistant can resolve the chosen hostname and trust its certificate. Review local DNS rebinding rules for your own `plex.direct` addresses. Keep TLS verification enabled.
- **Plex rejected access** — Use the HA reauthentication prompt or Reconfigure to sign in as the owner again. Never submit tokens or raw Plex responses in an issue.
- **No accessible server** — Confirm that the integration is loaded and that your HA account has been granted access to the selected server.
- **Missing art** — Some items lack a supported Plex metadata thumbnail. Check diagnostics for cached image count and test local access before comparing remote access.
- **Card missing after an upgrade** — Refresh the browser or reset the Companion app frontend cache. Avoid adding duplicate resource URLs.
- **Removal** — Remove the card from user dashboards, remove each Plex Sessions entry and uninstall the component. For a manual installation, remove only its directory and restart. The last unload unregisters the card module. Open tabs may need a refresh.

## Development

See the [test plan and local commands](docs/testing.md). The integration uses the [Plex Media Server API](https://developer.plex.tv/pms/). This community project is independent of Plex and Home Assistant.

[MIT licence](LICENSE) · [Bundled library notices](custom_components/plex_sessions/frontend/THIRD_PARTY.txt)

## Acknowledgements

Plex Sessions was developed collaboratively with OpenAI Codex and ChatGPT.
