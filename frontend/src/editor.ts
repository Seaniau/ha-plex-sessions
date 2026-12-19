import { LitElement, html, css } from "lit";
import type { Config, Hass, Server } from "./types";
class Editor extends LitElement {
  static styles = css`
    :host {
      display: grid;
      gap: 14px;
      padding: 8px 0;
    }
    label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    input,
    select {
      font: inherit;
      color: inherit;
      background: var(--card-background-color);
      border: 1px solid var(--divider-color, #888);
      padding: 8px;
      border-radius: 6px;
      max-width: 60%;
    }
    input[type="checkbox"] {
      width: 18px;
      height: 18px;
    }
  `;
  private config!: Config;
  private servers: Server[] = [];
  private ha?: Hass;
  private generation = 0;
  private unsub?: () => void;
  setConfig(v: Config) {
    this.config = v;
    this.requestUpdate();
  }
  set hass(h: Hass) {
    if (this.ha?.connection === h.connection) return;
    this.ha = h;
    if (this.isConnected) this.load();
  }
  connectedCallback() {
    super.connectedCallback();
    this.load();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.generation++;
    this.unsub?.();
  }
  private load() {
    const gen = ++this.generation;
    this.unsub?.();
    this.ha?.connection
      .subscribeMessage(
        (p) => {
          if (gen === this.generation) {
            this.servers = p.servers;
            this.requestUpdate();
          }
        },
        { type: "plex_sessions/subscribe" },
      )
      .then((unsub) => {
        if (gen === this.generation) this.unsub = unsub;
        else unsub();
      })
      .catch(() => {});
  }
  private change(e: Event) {
    const t = e.target as HTMLInputElement;
    const cfg = { ...this.config } as Record<string, unknown>;
    if (!t.value) delete cfg[t.name];
    else
      cfg[t.name] =
        t.type === "checkbox"
          ? t.checked
          : t.type === "number"
            ? Number(t.value)
            : t.value;
    this.setConfig(cfg as Config);
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: cfg },
        bubbles: true,
        composed: true,
      }),
    );
  }
  render() {
    if (!this.config) return;
    const field = (name: keyof Config, label: string, type = "text") =>
      html`<label
        >${label}<input
          name=${name}
          type=${type}
          .value=${String(this.config[name] ?? "")}
          @change=${this.change}
      /></label>`;
    const check = (name: keyof Config, label: string, d = false) =>
      html`<label
        >${label}<input
          type="checkbox"
          name=${name}
          .checked=${this.config[name] ?? d}
          @change=${this.change}
      /></label>`;
    const select = (name: keyof Config, label: string, options: string[][]) =>
      html`<label
        >${label}<select name=${name} @change=${this.change}>
          ${options.map(([value, text]) => html`<option value=${value} ?selected=${this.config[name] === value}>${text}</option>`)}
        </select></label
      >`;
    return html`${field("title", "Heading")}${select("server", "Server", [["", "All permitted servers"], ...this.servers.map((s) => [s.id, s.name])])}
    ${select("layout", "Layout", [
      ["expandable", "Expandable"],
      ["compact", "Compact"],
      ["detailed", "Detailed"],
    ])}
    ${select("media_type", "Media", [
      ["", "All media"],
      ["movie", "Movies"],
      ["episode", "Episodes"],
      ["track", "Music"],
    ])}
    ${field("user", "Plex user filter")}${field("accent", "Accent colour")}${field("poster_width", "Poster width (54–160 px)", "number")}
    ${check("show_summary", "Summary", true)}${check("show_art", "Artwork", true)}${check("backdrop", "Blurred backdrop")}
    ${check("show_user", "Viewer name", true)}${check("show_transcode_progress", "Transcode progress", true)}
    ${check("hide_idle", "Hide when idle")}${field("empty_text", "Idle message")}`;
  }
}
if (!customElements.get("plex-sessions-editor"))
  customElements.define("plex-sessions-editor", Editor);
