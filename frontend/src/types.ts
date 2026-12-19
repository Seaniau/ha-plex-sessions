export type Session = {
  id: string;
  state: string;
  type: string;
  title: string;
  decision: string;
  observed: number;
  live?: boolean;
  secure?: boolean;
  throttled?: boolean;
  year?: number;
  episode?: number;
  season?: number;
  duration?: number;
  position?: number;
  progress?: number;
  speed?: number;
  channels?: number;
  channels_out?: number;
  height_out?: number;
  bandwidth?: number;
  bitrate?: number;
  art?: string;
  user?: string;
  player?: string;
  platform?: string;
  app?: string;
  location?: string;
  artist?: string;
  album?: string;
  series?: string;
  hardware?: string;
  decoder?: string;
  encoder?: string;
  video?: string;
  video_out?: string;
  video_decision?: string;
  resolution?: string;
  hdr?: string;
  audio?: string;
  audio_out?: string;
  audio_decision?: string;
  language?: string;
  subtitle?: string;
  subtitle_codec?: string;
  subtitle_decision?: string;
};
export type Server = {
  id: string;
  name: string;
  available: boolean;
  sessions: Session[];
};
export type Payload = { version: number; now: number; servers: Server[] };
export type Config = {
  type: string;
  title?: string;
  server?: string;
  layout?: "compact" | "detailed" | "expandable";
  user?: string;
  media_type?: string;
  hide_idle?: boolean;
  empty_text?: string;
  show_summary?: boolean;
  show_user?: boolean;
  show_art?: boolean;
  show_transcode_progress?: boolean;
  backdrop?: boolean;
  accent?: string;
  poster_width?: number;
};
export type Connection = {
  subscribeMessage: (
    cb: (p: Payload) => void,
    msg: { type: string },
  ) => Promise<() => void>;
  addEventListener?: (name: string, cb: () => void) => void;
  removeEventListener?: (name: string, cb: () => void) => void;
};
export type Hass = {
  connection: Connection;
  fetchWithAuth: (path: string, init?: RequestInit) => Promise<Response>;
};
