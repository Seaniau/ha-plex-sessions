import { LitElement, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type {
  Config,
  Hass,
  Payload,
  Session,
  Server,
  Connection,
} from "./types";
import { styles } from "./styles";
import "./editor";

const decision: Record<string, string> = {
  direct_play: "Direct Play",
  direct_stream: "Direct Stream",
  transcode: "Transcode",
  unknown: "Unknown",
};
const hardware: Record<string, string> = {
  hardware: "HW",
  hw_decode: "HW decode",
  hw_encode: "HW encode",
  software: "SW",
};
const network: Record<string, string> = {
  lan: "Local",
  wan: "Remote",
  relay: "Relay",
};
const join = (...values: unknown[]) =>
  values.filter((v) => v !== undefined && v !== null && v !== "").join(" · ");
const pad = (value: number) => String(value).padStart(2, "0");
const mins = (value: number) => {
  const t = Math.max(0, Math.floor(value));
  return (
    (t >= 3600 ? Math.floor(t / 3600) + ":" : "") +
    pad(Math.floor(t / 60) % 60) +
    ":" +
    pad(t % 60)
  );
};
const icon = (name: string) => html`<ha-icon icon=${"mdi:" + name}></ha-icon>`;
const rate = (kbps?: number) =>
  kbps === undefined ? "" : (kbps / 1000).toFixed(1) + " Mbps";
const convert = (a: string, b: string) =>
  b && b !== a ? [a, b].filter(Boolean).join(" → ") : a;
const res = (v?: string) =>
  v === "4k" || v === "2160" ? "4K" : v && /^\d+$/.test(v) ? v + "p" : v;
const channels = (v?: number) =>
  v === 2 ? "Stereo" : v === 6 ? "5.1" : v === 8 ? "7.1" : v ? v + " ch" : "";
const words = (...values: unknown[]) => values.filter(Boolean).join(" ");
const upper = (value?: string) => value?.toUpperCase();
const track = (s: Session) =>
  s.series
    ? join(
        s.season != null && s.episode != null
          ? "S" + pad(s.season) + "E" + pad(s.episode)
          : "",
        s.title,
      )
    : s.artist
      ? join(s.artist, s.album)
      : join(
          s.year,
          s.live ? "Live TV" : s.type === "movie" ? "Movie" : s.type,
        );
const playback = (s: Session) =>
  s.decision === "transcode"
    ? words(
        hardware[s.hardware || ""],
        s.video_decision !== "transcode" && s.audio_decision === "transcode"
          ? "Audio transcode"
          : "Transcode",
      )
    : decision[s.decision];
const eventType = "plex_sessions/subscribe";

class PlexSessions extends LitElement {
  static styles = styles;
  private config: Config = { type: "custom:plex-sessions-card" };
  private ha?: Hass;
  private connection?: Connection;
  private snapshot?: Payload;
  private error = "";
  private unsubscribe?: () => void;
  private generation = 0;
  private timer?: number;
  private anchor = 0;
  private pendingExit?: number;
  private connectionWarning?: number;
  private accept(p: Payload) {
    window.clearTimeout(this.connectionWarning);
    window.clearTimeout(this.pendingExit);
    const apply = () => {
      this.error =
        p.version !== 1 ? "Card update required. Refresh Home Assistant." : "";
      this.snapshot = this.error ? undefined : p;
      this.anchor = performance.now();
      this.sync();
    };
    // Delay only ordinary stream departures. Access changes clear artwork immediately.
    const visible = this.servers();
    const canAnimate =
      p.version === 1 &&
      !document.hidden &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      visible.every((old) =>
        p.servers.some((s) => s.id === old.id && s.available),
      );
    const current = new Set(
      p.servers.flatMap((server) =>
        server.sessions.map((s) => server.id + "/" + s.id),
      ),
    );
    let leaving = false;
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      "article",
    )) {
      const ended = canAnimate && !current.has(node.dataset.key || "");
      node.classList.toggle("leaving", ended);
      leaving ||= ended;
    }
    if (leaving) this.pendingExit = window.setTimeout(apply, 160);
    else apply();
  }
  private opened = new Set<string>();
  private art = new Map<string, { src?: string; cancel: AbortController }>();
  private order = new Map<string, number>();
  private next = 0;
  static getConfigElement() {
    return document.createElement("plex-sessions-editor");
  }
  static getStubConfig() {
    return { layout: "expandable" };
  }
  getCardSize() {
    return Math.max(
      1,
      this.rows().length * (this.config.layout === "compact" ? 2 : 4),
    );
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  setConfig(value: Config) {
    if (
      value.layout &&
      !["expandable", "detailed", "compact"].includes(value.layout)
    )
      throw Error("Unsupported layout");
    this.config = { ...value };
    this.sync();
  }
  set hass(value: Hass) {
    this.ha = value;
    this.connect();
  }
  connectedCallback() {
    super.connectedCallback();
    this.connect();
    document.addEventListener("visibilitychange", this.visibility);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.visibility);
    this.reset();
  }
  private offline = () => {
    window.clearTimeout(this.pendingExit);
    this.snapshot = undefined;
    this.awaitSnapshot();
    this.sync();
  };
  private awaitSnapshot() {
    this.error = "";
    window.clearTimeout(this.connectionWarning);
    // Keep short connection gaps quiet while still surfacing a stalled subscription.
    this.connectionWarning = window.setTimeout(() => {
      this.error =
        "Waiting for Plex Sessions. Check the Home Assistant connection.";
      this.requestUpdate();
    }, 5000);
  }
  private reset() {
    window.clearTimeout(this.connectionWarning);
    this.error = "";
    window.clearTimeout(this.pendingExit);
    this.generation++;
    this.connection?.removeEventListener?.("disconnected", this.offline);
    this.connection = undefined;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.snapshot = undefined;
    this.sync();
  }
  private connect() {
    if (!this.ha || !this.isConnected || this.connection === this.ha.connection)
      return;
    this.reset();
    this.awaitSnapshot();
    const gen = this.generation;
    const conn = (this.connection = this.ha.connection);
    conn.addEventListener?.("disconnected", this.offline);
    conn
      .subscribeMessage(
        (p) => {
          if (gen !== this.generation) return;
          this.accept(p);
        },
        { type: eventType },
      )
      .then((unsub) => {
        if (gen !== this.generation) unsub();
        else this.unsubscribe = unsub;
      })
      .catch(() => {
        if (gen === this.generation) {
          window.clearTimeout(this.connectionWarning);
          this.error =
            "Plex Sessions is unavailable. Check the integration and refresh.";
          this.sync();
        }
      });
  }
  private servers() {
    return (
      this.snapshot?.servers.filter(
        (server) => !this.config.server || server.id === this.config.server,
      ) || []
    );
  }
  private rows() {
    return this.servers().flatMap((server) =>
      server.sessions
        .filter(
          (s) =>
            (!this.config.user || this.config.user === s.user) &&
            (!this.config.media_type || this.config.media_type === s.type),
        )
        .map((s) => ({ s, server, key: server.id + "/" + s.id })),
    );
  }
  private visibility = () => {
    this.sync();
  };
  private sync() {
    const rows = this.rows();
    const ids = new Set(rows.map((row) => row.key));
    for (const key of this.order.keys())
      if (!ids.has(key)) {
        this.opened.delete(key);
        this.order.delete(key);
      }
    const refs = new Set<string>();
    for (const { s, key, server } of rows) {
      if (!this.order.has(key)) this.order.set(key, this.next++);
      if (
        !this.isConnected ||
        !this.ha ||
        !s.art ||
        this.config.show_art === false
      )
        continue;
      const ref = server.id + "/" + s.art;
      refs.add(ref);
      if (this.art.has(ref)) continue;
      const cancel = new AbortController();
      this.art.set(ref, { cancel });
      this.ha
        .fetchWithAuth(
          "/api/plex_sessions/art/" +
            encodeURIComponent(server.id) +
            "/" +
            encodeURIComponent(s.art),
          { signal: cancel.signal, redirect: "error", cache: "no-store" },
        )
        .then(async (response) => {
          if (!response.ok) throw Error("Unavailable");
          const blob = await response.blob();
          if (
            !cancel.signal.aborted &&
            ["image/jpeg", "image/png", "image/webp"].includes(blob.type)
          ) {
            this.art.set(ref, { src: URL.createObjectURL(blob), cancel });
            this.requestUpdate();
          }
        })
        .catch(() => {
          if (!cancel.signal.aborted) this.art.delete(ref);
        });
    }
    for (const [key, entry] of this.art)
      if (!refs.has(key)) {
        entry.cancel.abort();
        if (entry.src) URL.revokeObjectURL(entry.src);
        this.art.delete(key);
      }
    const tick =
      this.isConnected &&
      !document.hidden &&
      rows.some(({ s }) => s.state === "playing" && s.duration);
    if (!tick) {
      window.clearInterval(this.timer);
      this.timer = undefined;
    }
    if (tick && this.timer === undefined)
      this.timer = window.setInterval(() => this.requestUpdate(), 1000);
    this.requestUpdate();
  }
  private details(s: Session) {
    const fields = [
      [
        "Client",
        join(
          s.app,
          s.platform,
          s.secure === undefined ? "" : s.secure ? "Secure" : "Insecure",
        ),
      ],
      [
        "Video",
        join(
          convert(
            words(res(s.resolution), upper(s.video)),
            words(res(s.height_out?.toString()), upper(s.video_out)),
          ),
          s.video_decision,
          s.hdr,
        ),
      ],
      [
        "Audio",
        join(
          convert(
            words(upper(s.audio), channels(s.channels)),
            words(upper(s.audio_out), channels(s.channels_out)),
          ),
          s.language,
          s.audio_decision,
        ),
      ],
      [
        "Subtitles",
        join(s.subtitle, upper(s.subtitle_codec), s.subtitle_decision),
      ],
      [
        "Processing",
        join(
          s.decoder ? "Decode " + s.decoder : "",
          s.encoder ? "Encode " + s.encoder : "",
          s.hardware === "unknown"
            ? "Acceleration unknown"
            : s.hardware === "software"
              ? "Software"
              : "",
        ),
      ],
      [
        "Transcoder",
        join(
          s.speed !== undefined ? s.speed.toFixed(1) + "×" : "",
          s.throttled ? "Throttled" : "",
        ),
      ],
      ["Bitrate", rate(s.bitrate)],
    ];
    return html`<dl>
        ${fields.map(([k, v]) =>
          v
            ? html`<dt>${k}</dt>
                <dd>${v}</dd>`
            : nothing,
        )}
      </dl>
      ${
        s.progress != null && this.config.show_transcode_progress !== false
          ? html`<div class="time">
                Transcoded <span>${Math.round(s.progress)}%</span>
              </div>
              <progress
                aria-label="Transcoded"
                max="100"
                value=${s.progress}
              ></progress>`
          : nothing
      }`;
  }
  private timeline(s: Session) {
    if (s.live || !s.duration || s.position == null) return nothing;
    const elapsed = Math.max(
      0,
      (this.snapshot?.now || 0) -
        s.observed +
        (performance.now() - this.anchor) / 1000,
    );
    const pos = Math.min(
      s.duration,
      s.position + (s.state === "playing" ? elapsed : 0),
    );
    const percent = (pos / s.duration) * 100;
    return html`<div
        class="bar"
        role="progressbar"
        aria-label="Playback"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${Math.floor(percent)}
      >
        <i style=${"transform:scaleX(" + percent / 100 + ")"}></i>
      </div>
      <div class="time">
        <span>${mins(pos)} / ${mins(s.duration)}</span
        ><span>−${mins(s.duration - pos)}</span>
      </div>`;
  }
  private session(s: Session, server: Server, key: string) {
    const cfg = this.config;
    const expandable = !cfg.layout || cfg.layout === "expandable";
    const open =
      cfg.layout === "detailed" || (expandable && this.opened.has(key));
    const src = this.art.get(server.id + "/" + s.art)?.src;
    const thumb = src
      ? html`<img src=${src} alt="" />`
      : icon(s.type === "track" ? "music-note" : "movie-open-outline");
    return html`<article data-key=${key} class=${cfg.layout || "expandable"}>
      ${cfg.backdrop && src ? html`<img class="backdrop" src=${src} alt="" />` : nothing}
      <div class="main">
        ${cfg.show_art !== false ? html`<div class=${s.type === "track" ? "poster square" : "poster"}>${thumb}</div>` : nothing}
        <div class="copy">
          <div class="status">
            <span class=${s.state}
              >${icon(s.state === "paused" ? "pause" : s.state === "playing" ? "play" : "loading")}
              ${s.live ? "Live · " : ""}${s.state}</span
            >${this.servers().length > 1 ? server.name : ""}
          </div>
          <h3>${s.series || s.title}</h3>
          <div class="subtitle">${track(s)}</div>
          <div class="client">
            ${join(cfg.show_user !== false ? s.user : "", s.player || s.app)}
          </div>
          <div class="badges">
            <b class=${s.hardware || s.decision}>${playback(s)}</b
            >${join(res(s.resolution), network[s.location || ""], rate(s.bandwidth))}
          </div>
        </div>
      </div>
      ${this.timeline(s)}
      ${
        expandable
          ? html`<button
              aria-expanded=${String(open)}
              @click=${() => {
                if (open) this.opened.delete(key);
                else this.opened.add(key);
                this.requestUpdate();
              }}
            >
              Stream details ${icon(open ? "chevron-up" : "chevron-down")}
            </button>`
          : nothing
      }
      ${open ? this.details(s) : nothing}
    </article>`;
  }
  render() {
    const rows = this.rows().sort(
      (a, b) => this.order.get(a.key)! - this.order.get(b.key)!,
    );
    const cfg = this.config;
    const missing = this.servers().filter((s) => !s.available);
    const message =
      this.error ||
      (!this.snapshot
        ? "Connecting…"
        : !this.servers().length
          ? "No accessible server. Check Plex Sessions access."
          : missing.length
            ? missing.map((s) => s.name).join(", ") + " unavailable"
            : "");
    // A new subscription has no snapshot yet, including after HA remounts a card.
    // Leave the subscription running so the first matching session can wake it.
    const pending = !this.snapshot && !this.error;
    this.hidden = !!(cfg.hide_idle && !rows.length && (pending || !message));
    if (this.hidden) return nothing;
    this.style.setProperty(
      "--ps-accent",
      cfg.accent && CSS.supports("color", cfg.accent) ? cfg.accent : "#eba920",
    );
    this.style.setProperty(
      "--ps-poster",
      Math.min(160, Math.max(54, Number(cfg.poster_width) || 106)) + "px",
    );
    const total = rows.every(({ s }) => s.bandwidth != null)
      ? rate(rows.reduce((n, { s }) => n + s.bandwidth!, 0))
      : "";
    return html`<ha-card>
      <header>
        <div class="heading">
          <h2>${cfg.title || "Now Playing"}</h2>
          <span class="count">${rows.length}</span>
        </div>
        ${cfg.show_summary !== false && rows.length ? html`<div class="summary">${join(rows.filter(({ s }) => s.state === "playing").length + " playing", rows.filter(({ s }) => s.state === "paused").length + " paused", rows.filter(({ s }) => s.decision === "transcode").length + " transcoding", total)}</div>` : nothing}
      </header>
      ${message || !rows.length ? html`<div role="status">${message || cfg.empty_text || "Nothing playing"}</div>` : nothing}
      <section>
        ${repeat(
          rows,
          (r) => r.key,
          (r) => this.session(r.s, r.server, r.key),
        )}
      </section>
    </ha-card>`;
  }
}
if (!customElements.get("plex-sessions-card")) {
  customElements.define("plex-sessions-card", PlexSessions);
  const w = window as Window & { customCards?: unknown[] };
  (w.customCards ??= []).push({
    type: "plex-sessions-card",
    name: "Plex Sessions",
    description: "Live playback on your Plex servers",
    preview: true,
  });
}
