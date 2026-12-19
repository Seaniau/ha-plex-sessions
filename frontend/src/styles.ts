import { css } from "lit";
export const styles = css`
  :host {
    display: block;
    color: var(--primary-text-color);
    --muted: var(--secondary-text-color);
    --line: color-mix(in srgb, currentColor 11%, transparent);
    font-size: 14px;
  }
  :host([hidden]) {
    display: none;
  }
  ha-card {
    display: block;
    overflow: hidden;
    container-type: inline-size;
  }
  * {
    box-sizing: border-box;
  }
  header {
    padding: 19px 20px 16px;
  }
  .heading,
  .summary,
  .time,
  .main,
  .badges,
  .status,
  .status span,
  button {
    display: flex;
    align-items: center;
  }
  .heading,
  .time,
  .status,
  button {
    justify-content: space-between;
    gap: 10px;
  }
  h2,
  h3 {
    margin: 0;
    line-height: 1.22;
    letter-spacing: -0.03em;
    overflow-wrap: anywhere;
  }
  h2 {
    font-size: 21px;
    font-weight: 620;
  }
  h3 {
    font-size: 20px;
    font-weight: 660;
  }
  .count {
    font-size: 14px;
    min-width: 28px;
    text-align: center;
    border-radius: 20px;
    padding: 4px 8px;
    background: color-mix(in srgb, var(--ps-accent) 20%, transparent);
    font-weight: 650;
  }
  .summary,
  .time,
  .subtitle,
  dt,
  .badges,
  .status {
    color: var(--muted);
    font-size: 13px;
    line-height: 1.45;
  }
  .summary {
    margin-top: 6px;
  }
  section {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr));
    gap: 1px;
    background: var(--line);
  }
  article {
    min-width: 0;
    isolation: isolate;
    position: relative;
    overflow: hidden;
    padding: 18px 20px 12px;
    background: var(--ha-card-background, var(--card-background-color, #fff));
    animation: enter 0.24s ease-out;
  }
  article.leaving {
    animation: enter 0.16s ease-in reverse forwards;
  }
  article:first-child {
    box-shadow: 0 -1px var(--line);
  }
  section:has(article) {
    border-top: 1px solid var(--line);
  }
  .backdrop {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: blur(28px);
    opacity: 0.15;
    z-index: -1;
  }
  .main {
    gap: 17px;
  }
  .poster {
    width: min(var(--ps-poster), 31%);
    aspect-ratio: 2/3;
    flex: none;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: 9px;
    background: var(--line);
    color: var(--muted);
    --mdc-icon-size: 32px;
    box-shadow: 0 3px 12px #0002;
  }
  .poster img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .square {
    aspect-ratio: 1;
  }
  .copy {
    min-width: 0;
    flex: 1;
    overflow-wrap: anywhere;
  }
  .status {
    font-size: 11px;
    letter-spacing: 0.05em;
    line-height: 1.3;
    margin-bottom: 6px;
    flex-wrap: wrap;
  }
  .status span {
    text-transform: uppercase;
    font-weight: 720;
    --mdc-icon-size: 16px;
    color: var(--warning-color, #bb7016);
    gap: 3px;
  }
  .status .playing {
    color: var(--success-color, #21946e);
  }
  .subtitle {
    margin-top: 3px;
  }
  .client {
    font-size: 14px;
    line-height: 1.35;
    font-weight: 520;
    margin-top: 13px;
  }
  .badges {
    flex-wrap: wrap;
    gap: 6px 9px;
    margin-top: 7px;
    font-size: 12px;
  }
  b {
    border-radius: 5px;
    background: color-mix(in srgb, var(--tint, #89939c) 15%, transparent);
    color: color-mix(
      in srgb,
      var(--tint, #89939c) 60%,
      var(--primary-text-color, #131a21)
    );
    padding: 3px 7px;
    font-weight: 650;
  }
  .direct_play {
    --tint: #11af77;
  }
  .direct_stream {
    --tint: #4795ec;
  }
  .hardware {
    --tint: #09b4d0;
  }
  .hw_encode,
  .hw_decode {
    --tint: #ad7fff;
  }
  .software,
  .transcode {
    --tint: #fa7929;
  }
  .bar,
  progress {
    display: block;
    background: var(--line);
    width: 100%;
    border-radius: 10px;
    overflow: hidden;
    border: 0;
    height: 5px;
    margin: 17px 0 7px;
    accent-color: var(--ps-accent);
  }
  .bar i {
    height: 100%;
    background: var(--ps-accent);
    display: block;
    transform-origin: left;
    transition: transform 1s linear;
    border-radius: inherit;
  }
  progress {
    margin: 4px 0 7px;
    height: 3px;
  }
  .time {
    font-variant-numeric: tabular-nums;
    font-size: 12px;
  }
  button {
    cursor: pointer;
    min-height: 38px;
    width: 100%;
    background: none;
    border: none;
    color: var(--muted);
    margin: 8px 0 -6px;
    border-top: 1px solid var(--line);
    padding: 5px 0 0;
    font: inherit;
    font-size: 13px;
    --mdc-icon-size: 18px;
  }
  button:hover {
    color: inherit;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px 16px;
    font-size: 13px;
    animation: enter 0.2s ease-out;
  }
  dd {
    margin: 0;
    text-align: right;
    overflow-wrap: anywhere;
  }
  .compact .poster {
    max-width: 65px;
  }
  .compact h3 {
    font-size: 17px;
  }
  .compact .client,
  .compact .badges {
    margin-top: 4px;
  }
  .compact .status {
    margin-bottom: 2px;
  }
  [role="status"] {
    padding: 15px 20px 24px;
    color: var(--muted);
    animation: enter 0.24s ease-out;
  }
  @container (max-width:350px) {
    .main {
      gap: 12px;
    }
    article,
    header {
      padding-inline: 14px;
    }
    h3 {
      font-size: 18px;
    }
    .badges,
    .summary {
      font-size: 12px;
    }
  }
  @container (max-width:220px) {
    .main {
      display: block;
    }
    .poster {
      margin-bottom: 12px;
      width: 54px;
    }
  }
  @keyframes enter {
    from {
      opacity: 0;
      transform: translateY(5px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    .bar i {
      animation: none;
      transition: none;
    }
  }
`;
