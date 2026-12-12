import {
  dateImage, maxFontSize, millisecondsUntilMidnight, minFontSize, resolveStyles,
  type DatePart, type DateSettings,
} from "./date.ts";

const editor = document.querySelector("fieldset")!;
const preview = document.querySelector("img")!;
const notice = document.querySelector("p")!;
const reset = document.querySelector("button")!;
const input = (id: string) => document.querySelector<HTMLInputElement>(`#${id}`)!;
const font = input("font");
const size = input("size");
const colors = ["color", "background"] as const;
const toggles = ["bold", "italic", "underline"] as const;
const part = (): DatePart => input("month").checked ? "month" : "day";

let styles = resolveStyles();
let midnight: number;

function showPreview() {
  const now = new Date();
  preview.src = dateImage(now, styles);
  window.clearTimeout(midnight);
  midnight = window.setTimeout(showPreview, millisecondsUntilMidnight(now));
}

function showFields() {
  const style = styles[part()];
  font.value = style.fontFamily;
  size.min = String(minFontSize);
  size.max = String(maxFontSize[part()]);
  size.valueAsNumber = style.fontSize;
  for (const key of toggles) {
    input(key).checked = style[key];
  }
  for (const key of colors) {
    input(key).value = style[key];
    input(`${key}Hex`).value = style[key].toUpperCase();
  }
}

function load(settings: DateSettings) {
  notice.textContent = "";
  styles = resolveStyles(settings, (warning) => { notice.textContent = warning; });
  showFields();
  showPreview();
}

for (const key of colors) {
  const swatch = input(key);
  const hex = input(`${key}Hex`);
  swatch.oninput = () => { hex.value = swatch.value.toUpperCase(); };
  hex.oninput = () => {
    if (hex.validity.valid) {
      swatch.value = `#${hex.value.replace(/^#/, "")}`;
    }
  };
}

type SettingsMessage = {
  action: string;
  context: string;
  event: string;
  payload: { settings: DateSettings };
};

function connectElgatoStreamDeckSocket(port: string, uuid: string, event: string, _info: string, actionInfo: string) {
  const key: SettingsMessage = JSON.parse(actionInfo);
  load(key.payload.settings);

  const socket = new WebSocket(`ws://127.0.0.1:${port}`);
  socket.onopen = () => {
    socket.send(JSON.stringify({ event, uuid }));
    editor.disabled = false;
  };
  socket.onmessage = ({ data }) => {
    const message: SettingsMessage = JSON.parse(data);
    if (message.event === "didReceiveSettings" && message.context === key.context) {
      load(message.payload.settings);
    }
  };
  socket.onclose = socket.onerror = () => {
    editor.disabled = true;
    notice.textContent = "Disconnected from Stream Deck. Select the key again to edit it.";
  };

  function save() {
    socket.send(JSON.stringify({ event: "setSettings", action: key.action, context: uuid, payload: styles }));
  }

  editor.oninput = ({ target }) => {
    notice.textContent = "";
    if (target instanceof HTMLInputElement && target.name === "part") {
      showFields();
      return;
    }
    const invalid = editor.querySelector<HTMLInputElement>("input:invalid");
    if (invalid) {
      notice.textContent = invalid === size ? `Enter a size from ${size.min} to ${size.max} px.`
        : invalid === font ? "Enter a font name." : "Enter a six-digit hex color, like #D6223E.";
      return;
    }

    const style = styles[part()];
    style.fontFamily = font.value.trim();
    style.fontSize = size.valueAsNumber;
    for (const key of toggles) {
      style[key] = input(key).checked;
    }
    for (const key of colors) {
      style[key] = input(key).value.toUpperCase();
    }
    showPreview();
    save();
  };
  reset.onclick = () => {
    load({});
    save();
  };
}

Object.assign(window, { connectElgatoStreamDeckSocket });
