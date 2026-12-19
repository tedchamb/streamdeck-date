import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { build } from "esbuild";

test("reconnecting a device repaints only its clocks and keeps other ticks scheduled", async (t) => {
  const { outputFiles } = await build({
    entryPoints: ["src/plugin.ts"],
    platform: "node",
    target: "node24",
    external: ["@elgato/streamdeck", "./face.ts"],
    bundle: true,
    write: false,
  });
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
  type ClockAction = { manifestId: string; onWillAppear(event: ReturnType<typeof key>): void };
  type Connected = (event: { device: { id: string } }) => void;
  const actions = new Map<string, ClockAction>();
  const wake: (() => void)[] = [];
  let connect: Connected;
  let disconnect: () => void;
  const sdk = {
    action: ({ UUID }: { UUID: string }) => (type: { prototype: ClockAction }) => {
      type.prototype.manifestId = UUID;
    },
    SingletonAction: class { actions = { toArray: () => [] }; },
    actions: { registerAction: (action: ClockAction) => actions.set(action.manifestId, action) },
    system: { onSystemDidWakeUp: (listener: () => void) => wake.push(listener) },
    devices: {
      onDeviceDidConnect: (listener: Connected) => { connect = listener; },
      onDeviceDidDisconnect: (listener: () => void) => { disconnect = listener; },
    },
    connect() {},
  };
  const require = createRequire(import.meta.url);
  t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: 0 });
  runInNewContext(outputFiles[0]!.text, {
    Date, setTimeout, clearTimeout, Buffer,
    require: (name: string) => {
      if (name === "@elgato/streamdeck") return sdk;
      if (name === "./face.ts") return { renderFace: () => "<svg/>" };
      return require(name);
    },
  });

  const clock = actions.get("io.github.tedchamb.date.clock")!;
  const minute = key("minute", false);
  const second = key("second", true);
  clock.onWillAppear(minute);
  clock.onWillAppear(second);
  assert.deepEqual(images.splice(0), ["minute", "second"]);

  connect!({ device: { id: "unrelated" } });
  assert.deepEqual(images.splice(0), []);
  minute.action.device.isConnected = false;
  disconnect!();
  t.mock.timers.tick(1000);
  assert.deepEqual(images.splice(0), ["second"]);
  minute.action.device.isConnected = true;
  connect!({ device: minute.action.device });
  assert.deepEqual(images.splice(0), ["minute"]);
  t.mock.timers.tick(1000);
  assert.deepEqual(images.splice(0), ["second"]);
  for (const listener of wake) listener();
  assert.deepEqual(images, ["minute", "second"]);
});
