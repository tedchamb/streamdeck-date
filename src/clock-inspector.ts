import { clockSettings, type ClockSettings } from "./clock.ts";
import { initializeInspector } from "./inspector-common.ts";

const form = document.querySelector<HTMLFormElement>("form")!;
const fieldset = form.querySelector("fieldset")!;
const zones = document.querySelector<HTMLSelectElement>("#zone")!;
const format = document.querySelector<HTMLSelectElement>("#format")!;
const color = document.querySelector<HTMLInputElement>("#color")!;
const showSeconds = document.querySelector<HTMLInputElement>('[name="showSeconds"]')!;
const showDate = document.querySelector<HTMLInputElement>('[name="showDate"]')!;
const showColons = document.querySelector<HTMLInputElement>('[name="showColons"]')!;
const cities = document.createElement("optgroup");
cities.label = "Time zones";
for (const zone of Intl.supportedValuesOf("timeZone")) {
  if (zone !== "UTC") {
    cities.append(new Option(zone.replaceAll("_", " "), zone));
  }
}
zones.append(cities);

type SettingsMessage = {
  action: string;
  context: string;
  event: string;
  payload: { settings: Partial<ClockSettings> };
};

function connectElgatoStreamDeckSocket(
  port: string,
  inspectorId: string,
  registerEvent: string,
  info: string,
  actionInfo: string,
) {
  initializeInspector(info);
  const action: SettingsMessage = JSON.parse(actionInfo);
  const socket = new WebSocket(`ws://127.0.0.1:${port}`);
  let saved: Partial<ClockSettings> = {};

  function display(settings: Partial<ClockSettings> | undefined) {
    saved = settings ?? {};
    const values = clockSettings(saved);
    if (!Array.from(zones.options).some((option) => option.value === values.timeZone)) {
      cities.append(new Option(values.timeZone, values.timeZone));
    }
    zones.value = values.timeZone;
    format.value = values.hourFormat;
    color.value = values.color;
    showSeconds.checked = values.showSeconds;
    showDate.checked = values.showDate;
    showColons.checked = values.showColons;
  }

  display(action.payload.settings);
  socket.onopen = () => {
    socket.send(JSON.stringify({ event: registerEvent, uuid: inspectorId }));
    fieldset.disabled = false;
  };
  socket.onclose = () => {
    fieldset.disabled = true;
  };
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.event === "didReceiveSettings") {
      display(message.payload.settings);
    }
  };
  form.onchange = ({ target }) => {
    const field = target as HTMLInputElement | HTMLSelectElement | null;
    if (!field?.name) {
      return;
    }
    const value = field.type === "checkbox" ? (field as HTMLInputElement).checked : field.value;
    saved = { ...saved, [field.name]: value };
    socket.send(JSON.stringify({
      event: "setSettings",
      action: action.action,
      context: inspectorId,
      payload: saved,
    }));
  };
}

Object.assign(window, { connectElgatoStreamDeckSocket });
