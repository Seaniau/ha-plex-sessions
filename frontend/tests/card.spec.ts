import { test, expect, type Page } from "@playwright/test";
import { resolve } from "node:path";
const cardPath = resolve(
  "../custom_components/plex_sessions/frontend/plex-sessions-card.js",
);
async function render(page: Page, width = 420, layout = "expandable") {
  await page.setViewportSize({ width, height: 1040 });
  await page.setContent(
    `<style>body{background:#101318;font:14px Arial;color:#f5f6f9;margin:14px;--primary-text-color:#f6f7f9;--secondary-text-color:#aab3c0;--card-background-color:#1d2128;--success-color:#60d5aa}ha-card{background:#1d2128;border-radius:17px} </style>`,
  );
  await page.evaluate(() => {
    customElements.define(
      "ha-card",
      class extends HTMLElement {
        connectedCallback() {
          this.style.borderRadius = "18px";
          this.style.background = "#1d2128";
        }
      },
    );
    customElements.define(
      "ha-icon",
      class extends HTMLElement {
        connectedCallback() {
          this.textContent =
            this.getAttribute("icon") === "mdi:play"
              ? "▶︎"
              : this.getAttribute("icon") === "mdi:pause"
                ? "II"
                : "⌄";
        }
      },
    );
  });
  await page.addScriptTag({ path: cardPath, type: "module" });
  await page.evaluate(async (layout) => {
    await customElements.whenDefined("plex-sessions-card");
    const w = window as any;
    const card: any = (w.card = document.createElement("plex-sessions-card"));
    card.setConfig({
      type: "custom:plex-sessions-card",
      layout,
      backdrop: true,
    });
    const sessions = [
      {
        id: "a",
        type: "movie",
        title: "Solar Crossing",
        user: "Alex",
        player: "Living Room TV",
        app: "Plex",
        platform: "Apple TV",
        location: "lan",
        year: 2025,
        state: "playing",
        video: "HEVC",
        audio: "TrueHD",
        channels: 8,
        decision: "direct_play",
        resolution: "4k",
        art: "sun",
        bandwidth: 18400,
        duration: 7940,
        position: 3322,
        observed: 1000,
      },
      {
        id: "b",
        type: "episode",
        series: "Still Water",
        episode: 3,
        season: 2,
        title: "The Inlet",
        user: "Sam",
        player: "iPad",
        location: "wan",
        state: "paused",
        video: "HEVC",
        video_out: "h264",
        resolution: "4k",
        height_out: 1080,
        video_decision: "transcode",
        audio: "EAC3",
        audio_out: "AAC",
        decision: "transcode",
        hardware: "hardware",
        progress: 76,
        speed: 3.2,
        throttled: true,
        art: "blue",
        bandwidth: 8000,
        duration: 2973,
        position: 1987,
        observed: 1000,
      },
    ];
    w.data = {
      version: 1,
      now: 1000,
      servers: [{ id: "1", name: "Server", available: true, sessions }],
    };
    w.requests = [];
    card.hass = {
      connection: {
        subscribeMessage: async (cb: any) => {
          w.update = cb;
          cb(w.data);
          return () => {
            w.removed = true;
          };
        },
      },
      fetchWithAuth: async (path: string) => {
        w.requests.push(path);
        const sun = path.endsWith("sun");
        const canvas = document.createElement("canvas");
        canvas.width = 300;
        canvas.height = 450;
        const ctx = canvas.getContext("2d")!;
        const gradient = ctx.createLinearGradient(0, 0, 0, 450);
        gradient.addColorStop(0, sun ? "#361732" : "#18496b");
        gradient.addColorStop(0.62, sun ? "#f67738" : "#8eddd5");
        gradient.addColorStop(1, "#111322");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 300, 450);
        ctx.fillStyle = sun ? "#ffde92" : "#d0fffe";
        ctx.beginPath();
        ctx.arc(145, 200, sun ? 88 : 53, 0, Math.PI * 2);
        ctx.fill();
        for (let n = 0; n < 4; n++) {
          ctx.fillStyle = ["#23253d66", "#13253d88", "#141929", "#0c0f1c"][n];
          ctx.beginPath();
          ctx.moveTo(0, 450);
          for (let i = 0; i < 310; i += 5)
            ctx.lineTo(
              i,
              230 +
                48 * n +
                Math.sin(i / 84 + n * 1.8) * 37 +
                Math.sin(i / 15) * 4,
            );
          ctx.lineTo(300, 450);
          ctx.fill();
        }
        ctx.font = "bold 23px Arial";
        ctx.textAlign = "center";
        ctx.fillStyle = "white";
        ctx.fillText(sun ? "S O L A R" : "S T I L L", 150, 63);
        ctx.fillText(sun ? "CROSSING" : "WATER", 150, 91);
        return new Response(
          await new Promise<Blob>((resolve) =>
            canvas.toBlob((b) => resolve(b!)),
          ),
        );
      },
    };
    document.body.append(card);
  }, layout);
  await expect(page.locator("article")).toHaveCount(2);
  await expect(page.locator("img:not(.backdrop)")).toHaveCount(2);
}

for (const width of [320, 420, 820]) {
  test("responsive " + width, async ({ page }) => {
    await render(page, width);
    await expect(page.locator("article").last()).toContainText("HW Transcode");
    await page.getByRole("button").last().click();
    await expect(
      page.getByRole("progressbar", { name: "Transcoded" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.evaluate(async () => {
      await Promise.all(
        document
          .getAnimations()
          .filter((a) => a instanceof CSSAnimation)
          .map((a) => a.finished),
      );
    });
    if (width === 420)
      await page
        .locator("plex-sessions-card")
        .screenshot({ path: "test-results/card.png", animations: "disabled" });
    expect(await page.evaluate(() => (window as any).requests)).toEqual([
      "/api/plex_sessions/art/1/sun",
      "/api/plex_sessions/art/1/blue",
    ]);
  });
}
test("updates and privacy", async ({ page }) => {
  await render(page);
  await page.evaluate(() => {
    const w = window as any;
    w.data.servers[0].sessions[1].hardware = "software";
    w.data.servers[0].sessions[0].title = "<img src=x>";
    w.update(w.data);
  });
  await expect(page.locator("article").last()).toContainText("SW Transcode");
  await expect(page.locator("h3").first()).toHaveText("<img src=x>");
  await page.evaluate(() => {
    const w = window as any;
    w.update({ ...w.data, servers: [] });
  });
  await expect(page.locator("article")).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("No accessible server");
  await page.evaluate(() => {
    const w = window as any;
    w.card.remove();
  });
  expect(await page.evaluate(() => (window as any).removed)).toBeTruthy();
});
test("compact and detailed, filters, pause, idle and errors", async ({
  page,
}) => {
  await render(page, 380, "compact");
  await expect(page.getByRole("button")).toHaveCount(0);
  await page.evaluate(() => {
    const w = window as any;
    w.card.setConfig({
      layout: "detailed",
      user: "Sam",
      show_user: false,
      hide_idle: true,
    });
    w.data.now += 90;
    w.update(w.data);
  });
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("article")).not.toContainText("Sam");
  await expect(page.locator("article")).toContainText("33:07");
  await expect(page.locator("dl")).toBeVisible();
  await page.evaluate(() => {
    const w = window as any;
    w.data.servers[0].sessions = [];
    w.update(w.data);
  });
  await expect(page.locator("plex-sessions-card")).toBeHidden();
  await page.evaluate(() => {
    const w = window as any;
    w.data.servers[0].available = false;
    w.update(w.data);
  });
  await expect(page.getByRole("status")).toContainText("unavailable");
});

test("editor updates and lifecycle cleanup", async ({ page }) => {
  await render(page);
  await page.evaluate(() => {
    const w = window as any;
    const editor = w.card.constructor.getConfigElement();
    editor.setConfig({ type: "custom:plex-sessions-card", layout: "compact" });
    editor.addEventListener("config-changed", (event: any) => {
      w.card.setConfig(event.detail.config);
    });
    document.body.append(editor);
  });
  await page.locator("select[name=layout]").selectOption("detailed");
  await expect(page.locator("dl")).toHaveCount(2);
  await page.locator("input[name=show_art]").uncheck();
  await expect(page.locator("img")).toHaveCount(0);
  await page.evaluate(() => {
    const w = window as any;
    w.update({ version: 2, servers: [] });
  });
  await expect(page.getByRole("status")).toContainText("Card update required");
});
test("playback interpolation advances playing sessions only", async ({
  page,
}) => {
  await page.clock.install();
  await render(page);
  const playback = page.getByRole("progressbar", { name: "Playback" });
  const old = Number(await playback.first().getAttribute("aria-valuenow"));
  const paused = Number(await playback.last().getAttribute("aria-valuenow"));
  await page.clock.fastForward(120000);
  expect(
    Number(await playback.first().getAttribute("aria-valuenow")),
  ).toBeGreaterThan(old);
  expect(Number(await playback.last().getAttribute("aria-valuenow"))).toEqual(
    paused,
  );
  await page.evaluate(() => {
    const w = window as any;
    w.data.servers[0].sessions[0].position = 10;
    w.update(w.data);
  });
  await expect(playback.first()).toHaveAttribute("aria-valuenow", "0");
});

test("hide_idle stays collapsed between mounting and the first snapshot", async ({
  page,
}) => {
  await page.addScriptTag({ path: cardPath, type: "module" });
  await page.evaluate(async () => {
    await customElements.whenDefined("plex-sessions-card");
    const w = window as any;
    w.card = document.createElement("plex-sessions-card");
    w.card.setConfig({ hide_idle: true });
    w.offline = () => {};
    w.deliveries = [];
    w.card.hass = {
      connection: {
        subscribeMessage: async (cb: unknown) => {
          w.deliveries.push(cb);
          return () => {};
        },
        addEventListener: (_: string, cb: unknown) => {
          w.offline = cb;
        },
      },
    };
    document.body.append(w.card);
    w.idle = {
      version: 1,
      now: 0,
      servers: [{ id: "demo", name: "Demo", available: true, sessions: [] }],
    };
  });
  const card = page.locator("plex-sessions-card");
  const collapsed = async () => {
    // Check before sending the snapshot. An eventual assertion could miss a flash.
    expect(await card.isVisible()).toBe(false);
    expect(await page.locator("ha-card").count()).toBe(0);
  };
  await collapsed();
  await page.evaluate(() => {
    const w = window as any;
    w.deliveries[0](w.idle);
  });
  await collapsed();
  await page.evaluate(() => {
    const w = window as any;
    w.card.remove();
    document.body.append(w.card);
  });
  await collapsed();
  await page.evaluate(() => {
    const w = window as any;
    w.deliveries[1](w.idle);
    w.offline();
  });
  await collapsed();
  await page.evaluate(() => {
    const w = window as any;
    const data = structuredClone(w.idle);
    data.servers[0].sessions.push({
      id: "abc",
      title: "Morning",
      type: "movie",
      state: "playing",
      decision: "direct_play",
    });
    w.deliveries[1](data);
  });
  await expect(page.locator("article")).toContainText("Morning");
  await page.evaluate(() => {
    const w = window as any;
    w.deliveries[1](w.idle);
  });
  await expect(card).toBeHidden();
  await page.evaluate(() => {
    const w = window as any;
    w.deliveries[1]({ ...w.idle, servers: [] });
  });
  await expect(page.getByRole("status")).toContainText("No accessible server");
});

test("hide_idle reports persistent connection loss and recovers", async ({
  page,
}) => {
  await page.clock.install();
  await render(page);
  await page.evaluate(() => {
    const w = window as any;
    w.card.setConfig({ hide_idle: true });
    w.card.hass = {
      connection: {
        addEventListener: (_: string, cb: unknown) => {
          w.offline = cb;
        },
        subscribeMessage: async (cb: any) => {
          w.receive = cb;
          w.idle = {
            ...w.data,
            servers: [{ ...w.data.servers[0], sessions: [] }],
          };
          cb(w.idle);
          return () => {};
        },
      },
    };
    w.offline();
  });
  await page.clock.fastForward(1000);
  await expect(page.locator("plex-sessions-card")).toBeHidden();
  await page.clock.fastForward(4500);
  await expect(page.getByRole("status")).toContainText(
    "Check the Home Assistant connection",
  );
  await page.evaluate(() => {
    const w = window as any;
    w.receive(w.idle);
  });
  await expect(page.locator("plex-sessions-card")).toBeHidden();
  await page.evaluate(() => {
    const w = window as any;
    w.offline();
    w.receive(w.idle);
  });
  await page.clock.fastForward(6000);
  await expect(page.locator("plex-sessions-card")).toBeHidden();
});
