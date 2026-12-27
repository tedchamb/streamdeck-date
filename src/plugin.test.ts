import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { build } from "esbuild";
import type { DateSettings } from "./date.ts";

async function loadPlugin() {
  const { outputFiles } = await build({
    entryPoints: ["src/plugin.ts"],
    platform: "node",
    target: "node24",
    external: ["@elgato/streamdeck", "./face.ts"],
    bundle: true,
    write: false,
  });
  type Action = {
    manifestId: string;
    onWillAppear(event: object): void;
    onWillDisappear(event: object): void;
    onDidReceiveSettings(event: object): void;
  };
  type Connected = (event: { device: { id: string } }) => void;
  const actions = new Map<string, Action>();
  const wake: (() => void)[] = [];
  let connect: Connected;
  let disconnect: (() => void) | undefined;
  const sdk = {
    action: ({ UUID }: { UUID: string }) => (type: { prototype: Action }) => {
      type.prototype.manifestId = UUID;
    },
    SingletonAction: class { actions = { toArray: () => [] }; },
    actions: { registerAction: (action: Action) => actions.set(action.manifestId, action) },
    system: { onSystemDidWakeUp: (listener: () => void) => wake.push(listener) },
    devices: {
      onDeviceDidConnect: (listener: Connected) => { connect = listener; },
      onDeviceDidDisconnect: (listener: () => void) => { disconnect = listener; },
    },
    connect() {},
  };
  const require = createRequire(import.meta.url);
  runInNewContext(outputFiles[0]!.text, {
    Date, setTimeout, clearTimeout, Buffer,
    require: (name: string) => {
      if (name === "@elgato/streamdeck") return sdk;
      if (name === "./face.ts") return { renderFace: ({ time }: { time: string }) => `<svg>${time}</svg>` };
      return require(name);
    },
  });

  return { actions, connect: connect!, disconnect, wake };
}

test("the app shows a live clock before the deck connects and stops updating hidden keys", async (t) => {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: 0 });
  const { actions } = await loadPlugin();
  const clock = actions.get("io.github.tedchamb.date.clock")!;
  const images: string[] = [];
  const action = {
    id: "preview", device: { id: "deck", isConnected: false },
    isKey: () => true,
    setImage: async (image: string) => {
      images.push(Buffer.from(image.split(",")[1]!, "base64").toString());
    },
  };
  clock.onWillAppear({ action, payload: { settings: {} } });
  assert.deepEqual(images.splice(0), ["<svg>00:00:00</svg>"]);
  t.mock.timers.tick(1000);
  assert.deepEqual(images.splice(0), ["<svg>00:00:01</svg>"]);
  clock.onDidReceiveSettings({ action, payload: { settings: { showSeconds: false } } });
  assert.deepEqual(images.splice(0), ["<svg>00:00</svg>"]);
  t.mock.timers.tick(59000);
  assert.deepEqual(images.splice(0), ["<svg>00:01</svg>"]);
  clock.onWillDisappear({ action });
  t.mock.timers.tick(60000);
  assert.deepEqual(images, []);
});

test("reconnecting a device repaints only its clocks and keeps other ticks scheduled", async (t) => {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: 0 });
  const { actions, connect, disconnect, wake } = await loadPlugin();
  const images: string[] = [];
  function key(id: string, showSeconds: boolean) {
    return {
      action: {
        id, device: { id, isConnected: true },
        isKey: () => true,
        setImage: async () => { images.push(id); },
      },
      payload: { settings: { showSeconds } },
    };
  }
  const clock = actions.get("io.github.tedchamb.date.clock")!;
  const minute = key("minute", false);
  const second = key("second", true);
  clock.onWillAppear(minute);
  clock.onWillAppear(second);
  assert.deepEqual(images.splice(0), ["minute", "second"]);

  connect({ device: { id: "unrelated" } });
  assert.deepEqual(images.splice(0), []);
  minute.action.device.isConnected = false;
  disconnect?.();
  t.mock.timers.tick(1000);
  assert.deepEqual(images.splice(0), ["second"]);
  t.mock.timers.tick(59000);
  assert.deepEqual(images.splice(0), ["minute", "second"]);
  minute.action.device.isConnected = true;
  connect({ device: minute.action.device });
  assert.deepEqual(images.splice(0), ["minute"]);
  t.mock.timers.tick(1000);
  assert.deepEqual(images.splice(0), ["second"]);
  for (const listener of wake) listener();
  assert.deepEqual(images, ["minute", "second"]);
});

test("Today skips calendar-only repaints but sends style changes and reappearance", async (t) => {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"] });
  const { actions } = await loadPlugin();
  const today = actions.get("io.github.tedchamb.date.today")!;
  const images: string[] = [];
  const settings: DateSettings = {};
  const action = {
    isKey: () => true,
    getSettings: async () => settings,
    setImage: async (image: string) => { images.push(decodeURIComponent(image)); },
  };
  const event = { action, payload: { settings } };
  today.onWillAppear(event);
  await Promise.resolve();
  settings.calendar = "google";
  today.onDidReceiveSettings(event);
  await Promise.resolve();
  assert.equal(images.length, 1);
  settings.month = { color: "#FF0077" };
  today.onDidReceiveSettings(event);
  await Promise.resolve();
  assert.match(images[1]!, /#FF0077/);
  today.onWillAppear(event);
  await Promise.resolve();
  assert.equal(images[2], images[1]);
});
