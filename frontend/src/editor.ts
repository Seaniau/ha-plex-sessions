import { LitElement, html, css, nothing } from "lit";
import type { Config, Hass } from "./types";

const ALL = "*";
const defaults = {
  layout: "expandable",
  show_art: true,
  show_user: true,
  show_summary: true,
  show_transcode_progress: true,
  hide_idle: false,
  backdrop: false,
  poster_width: 106,
  server: ALL,
  media_type: ALL,
};
type Option = { value: string; label: string };
type Field = {
  name: keyof Config;
  label: string;
  selector: object;
  required?: boolean;
  default?: string;
  helper?: string;
};
const toggle = (name: keyof Config, label: string): Field => ({
  name,
  label,
  selector: { boolean: {} },
});
const select = (
  name: keyof Config,
  label: string,
  options: Option[],
): Field => ({
  name,
  label,
  required: true,
  selector: { select: { mode: "dropdown", options } },
});
const group = (name: string, title: string, icon: string, schema: Field[]) => ({
  type: "expandable",
  name,
  title,
  icon,
  flatten: true,
  schema,
});

function formData(config: Config): Record<string, unknown> {
  // HA's colour picker uses RGB arrays. Keep existing CSS expressions editable as text.
  const hex = config.accent || "#eba920";
  const accent = /^#([a-f\d]{3}|[a-f\d]{6})$/i.test(hex)
    ? hex
        .slice(1)
        .match(hex.length === 4 ? /./g : /../g)!
        .map((x) => parseInt(x.length === 1 ? x + x : x, 16))
    : hex;
  return { ...defaults, ...config, accent };
}

class Editor extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: 4px 0;
    }
    ha-form {
      display: block;
    }
  `;
  private config?: Config;
  private servers: Option[] = [];
  private ha?: Hass;
  private generation = 0;
  private unsub?: () => void;

  setConfig(v: Config) {
    this.config = v;
    this.requestUpdate();
  }
  set hass(h: Hass) {
    const changed = this.ha?.connection !== h.connection;
    this.ha = h;
    if (changed && this.isConnected) this.load();
  }
  connectedCallback() {
    super.connectedCallback();
    this.load();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.reset();
  }
  private reset() {
    ++this.generation;
    this.unsub?.();
    this.unsub = undefined;
    this.servers = [];
  }
  private load() {
    this.reset();
    this.requestUpdate();
    const gen = this.generation;
    this.ha?.connection
      .subscribeMessage(
        ({ servers }) => {
          if (gen !== this.generation) return;
          if (
            servers.length === this.servers.length &&
            servers.every(
              ({ id, name }, i) =>
                this.servers[i].value === id && this.servers[i].label === name,
            )
          )
            return;
          // The editor only needs the permitted server names and IDs.
          this.servers = servers.map(({ id, name }) => ({
            value: id,
            label: name,
          }));
          this.requestUpdate();
        },
        { type: "plex_sessions/subscribe" },
      )
      .then((unsub) => {
        if (gen === this.generation) this.unsub = unsub;
        else unsub();
      })
      .catch(() => {});
  }

  private change(e: CustomEvent<{ value: Record<string, unknown> }>) {
    e.stopPropagation();
    const before = formData(this.config!);
    const cfg: Record<string, unknown> = { ...this.config };
    // Do not materialise defaults or discard inactive fields and dashboard metadata.
    for (const [name, value] of Object.entries(e.detail.value)) {
      if (value === before[name]) continue;
      if (name === "accent" && Array.isArray(value)) {
        if (String(value) === String(before.accent)) continue;
        cfg.accent =
          "#" + value.map((n) => n.toString(16).padStart(2, "0")).join("");
      } else if (
        value == null ||
        value === "" ||
        (value === ALL && (name === "server" || name === "media_type"))
      ) {
        delete cfg[name];
      } else {
        cfg[name] = value;
      }
    }
    this.setConfig(cfg as Config);
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: cfg },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private schema(cfg: Config, data: Record<string, unknown>) {
    const servers = [
      { value: ALL, label: "All permitted servers" },
      ...this.servers,
    ];
    // Keep the selected scope even during a reload or loss of permission.
    if (cfg.server && !servers.some((s) => s.value === cfg.server)) {
      servers.push({
        value: cfg.server,
        label: "Configured server (unavailable)",
      });
    }
    const media = [
      { value: ALL, label: "All media" },
      { value: "movie", label: "Movies" },
      { value: "episode", label: "Episodes" },
      { value: "track", label: "Music" },
    ];
    if (cfg.media_type && !media.some((m) => m.value === cfg.media_type)) {
      media.push({ value: cfg.media_type, label: cfg.media_type });
    }
    const appearance: Field[] = [
      toggle("show_summary", "Show summary"),
      toggle("show_user", "Show viewer name"),
      toggle("show_art", "Show artwork"),
    ];
    if (cfg.show_art !== false) {
      appearance.push(toggle("backdrop", "Blur artwork in the background"));
      if (cfg.layout !== "compact")
        appearance.push({
          name: "poster_width",
          label: "Artwork width",
          selector: {
            number: {
              min: 54,
              max: 160,
              step: 1,
              mode: "slider",
              unit_of_measurement: "px",
            },
          },
        });
    }
    appearance.push({
      name: "accent",
      label: "Accent colour",
      selector: Array.isArray(data.accent) ? { color_rgb: {} } : { text: {} },
      helper: Array.isArray(data.accent)
        ? undefined
        : "Clear the CSS colour to use the colour picker.",
    });

    const advanced = [toggle("hide_idle", "Hide when idle")];
    if (!cfg.hide_idle)
      advanced.push({
        name: "empty_text",
        label: "Idle message",
        default: "Nothing playing",
        selector: { text: {} },
      });
    if (cfg.layout !== "compact")
      advanced.push(
        toggle("show_transcode_progress", "Show transcoding progress"),
      );
    return [
      {
        name: "title",
        label: "Heading",
        default: "Now Playing",
        selector: { text: {} },
      },
      select("layout", "Layout", [
        { value: "expandable", label: "Expandable" },
        { value: "compact", label: "Compact" },
        { value: "detailed", label: "Detailed" },
      ]),
      group("appearance", "Appearance", "mdi:palette-outline", appearance),
      group("filters", "Filters", "mdi:filter-variant", [
        select("server", "Plex server", servers),
        select("media_type", "Media type", media),
        {
          name: "user",
          label: "Plex user",
          helper: "Enter the exact display name. Leave blank for all viewers.",
          selector: { text: {} },
        },
      ]),
      group("advanced", "Advanced", "mdi:tune", advanced),
    ];
  }

  render() {
    if (!this.config || !this.ha) return nothing;
    const data = formData(this.config);
    return html`<ha-form
      .hass=${this.ha}
      .data=${data}
      .schema=${this.schema(this.config, data)}
      .computeLabel=${(field: Field) => field.label}
      .computeHelper=${(field: Field) => field.helper}
      @value-changed=${this.change}
    ></ha-form>`;
  }
}
if (!customElements.get("plex-sessions-editor"))
  customElements.define("plex-sessions-editor", Editor);
