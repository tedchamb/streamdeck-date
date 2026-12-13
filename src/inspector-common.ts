import type { RegistrationInfo } from "@elgato/streamdeck";

export function initializeInspector(info: string) {
  const registration: RegistrationInfo = JSON.parse(info);
  const version = registration.plugin?.version;
  const footer = document.querySelector("footer")!;
  if (version) {
    footer.textContent = `Installed version: ${version}`;
  } else {
    footer.textContent = "";
    console.warn("Stream Deck did not provide a plugin version.");
  }
  return registration;
}
