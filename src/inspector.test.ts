import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { build } from "esbuild";
import type { DateSettings } from "./date.ts";

test("Today previews every edit, bounds writes and flushes or supersedes pending changes", async (t) => {
  const { outputFiles } = await build({ entryPoints: ["src/inspector.ts"], bundle: true, write: false });
  t.mock.timers.enable({ apis: ["Date", "setTimeout"] });
  class Input {
    value = "";
    checked = false;
    oninput?: () => void;
  }
  const fields = new Map([["#month", Object.assign(new Input(), { checked: true })]]);
  const preview = { src: "" };
  const reset = { onclick: () => assert.fail("missing reset handler") };
  const editor = {
    oninput: (_event: { target: Input }) => assert.fail("missing input handler"),
    onchange: () => assert.fail("missing change handler"),
    querySelector: () => null,
  };
  const document = {
    querySelector(selector: string) {
      if (selector === "fieldset") return editor;
      if (selector === "img") return preview;
      if (selector === "button") return reset;
      if (selector === "#calendar") return { querySelector: () => ({}) };
      if (!fields.has(selector)) fields.set(selector, new Input());
      return fields.get(selector)!;
    },
  };
  const saves: { context: string; payload: DateSettings }[] = [];
  let socket: Socket;
  class Socket {
    constructor() { socket = this; }
    onopen?: () => void;
    onmessage?: (event: { data: string }) => void;
    send(text: string) {
      const message = JSON.parse(text);
      if (message.event === "setSettings") saves.push(message);
    }
    close() {}
  }
  const window = {
    setTimeout, clearTimeout,
    connectElgatoStreamDeckSocket: (..._args: string[]) => assert.fail("missing registration"),
    onpagehide: () => assert.fail("missing pagehide handler"),
  };
  runInNewContext(outputFiles[0]!.text, { document, window, HTMLInputElement: Input, WebSocket: Socket, Date });
  const key = { action: "io.github.tedchamb.date.today", context: "key", payload: { settings: {} } };
  function select(context: string) {
    window.connectElgatoStreamDeckSocket("1234", `inspector-${context}`, "registerPropertyInspector",
      JSON.stringify({ application: { platform: "mac" }, plugin: { version: "1.0.0.0" } }),
      JSON.stringify({ ...key, context }));
    socket.onopen!();
  }
  select("key");

  function edit(color: string) {
    const target = fields.get("#color")!;
    target.value = color;
    target.oninput!();
    editor.oninput({ target });
    assert.ok(decodeURIComponent(preview.src).includes(color.toUpperCase()));
  }
  for (let i = 0; i < 120; i++) {
    edit(`#ff00${i.toString(16).padStart(2, "0")}`);
    t.mock.timers.tick(8);
  }
  assert.ok(saves.length > 0 && saves.length <= 20);
  editor.onchange();
  assert.equal(saves.at(-1)?.payload.month?.color, "#FF0077");

  edit("#abcdef");
  window.onpagehide();
  assert.equal(saves.at(-1)?.payload.month?.color, "#ABCDEF");
  edit("#123456");
  reset.onclick();
  const count = saves.length;
  assert.equal(saves.at(-1)?.payload.month?.color, "#FFFFFF");
  edit("#456789");
  socket!.onmessage!({ data: JSON.stringify({ ...key, event: "didReceiveSettings" }) });
  t.mock.timers.tick(100);
  assert.equal(saves.length, count);

  edit("#234567");
  select("other");
  t.mock.timers.tick(100);
  assert.equal(saves.length, count + 1);
  assert.equal(saves.at(-1)?.context, "inspector-key");
  assert.equal(saves.at(-1)?.payload.month?.color, "#234567");
});
