import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { build } from "esbuild";

test("clock settings save through the registered inspector ID and retain existing values", async () => {
  const { outputFiles } = await build({
    entryPoints: ["src/clock-inspector.ts"],
    bundle: true,
    write: false,
  });
  const seconds = { name: "showSeconds", type: "checkbox", checked: true };
  const zones = { value: "", options: [{ value: "UTC" }], append() {} };
  const format = { value: "" };
  const color = { value: "" };
  const fieldset = { disabled: true };
  const form = {
    querySelector: () => fieldset,
    onchange: undefined as ((event: { target: typeof seconds }) => void) | undefined,
  };
  const document = {
    querySelector: (selector: string) => ({
      form,
      "#zone": zones,
      "#format": format,
      "#color": color,
      '[name="showSeconds"]': seconds,
      '[name="showDate"]': { checked: true },
      '[name="showColons"]': { checked: true },
    } as Record<string, unknown>)[selector],
    createElement: () => ({ append() {} }),
  };
  const messages: Record<string, unknown>[] = [];
  let socket: WebSocketMock | undefined;
  class WebSocketMock {
    onopen?: () => void;
    onclose?: () => void;
    onmessage?: (event: { data: string }) => void;
    constructor() { socket = this; }
    send(message: string) { messages.push(JSON.parse(message)); }
  }
  class OptionMock {
    text: string;
    value: string;
    constructor(text: string, value: string) {
      this.text = text;
      this.value = value;
    }
  }
  const window = {};

  runInNewContext(outputFiles[0]!.text, {
    document,
    window,
    WebSocket: WebSocketMock,
    Option: OptionMock,
    Intl,
  });

  const action = "io.github.tedchamb.date.clock";
  const actionInfo = {
    action,
    context: "key-instance",
    payload: { settings: { color: "#ff0000" } },
  };
  (window as { connectElgatoStreamDeckSocket?: (...args: string[]) => void })
    .connectElgatoStreamDeckSocket!("1234", "inspector-session", "registerPropertyInspector", "{}", JSON.stringify(actionInfo));
  socket!.onopen!();
  seconds.checked = false;
  form.onchange!({ target: seconds });

  assert.deepEqual(messages, [
    { event: "registerPropertyInspector", uuid: "inspector-session" },
    {
      event: "setSettings",
      action,
      context: "inspector-session",
      payload: { color: "#ff0000", showSeconds: false },
    },
  ]);
});
