import { execFile } from "node:child_process";
import { join } from "node:path";
import { promisify } from "node:util";
import streamDeck, {
  action, SingletonAction, type Action, type Device, type DidReceiveSettingsEvent, type KeyDownEvent, type WillAppearEvent,
  type WillDisappearEvent,
} from "@elgato/streamdeck";
import { calendarUrl, dateImage, millisecondsUntilMidnight, resolveCalendar, resolveStyles, type DateSettings } from "./date.ts";
import { createClock, type ClockSettings } from "./clock.ts";
import { renderFace } from "./face.ts";

const run = promisify(execFile);

async function openDesktopCalendar() {
  if (process.platform === "darwin") {
    await run("/usr/bin/osascript", ["-e", `tell application id "com.apple.iCal"
      activate
      view calendar at current date
    end tell`]);
    return;
  }

  if (process.platform === "win32" && process.env.SystemRoot) {
    const powershell = join(process.env.SystemRoot, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
    await run(powershell, ["-NoProfile", "-NonInteractive", "-Command", `
      $ErrorActionPreference = 'Stop'
      $outlook = New-Object -ComObject Outlook.Application
      $calendar = $outlook.Session.GetDefaultFolder(9) # olFolderCalendar
      $window = $outlook.ActiveExplorer()
      if ($null -eq $window) {
        $window = $calendar.GetExplorer()
        $window.Display()
      } else {
        $window.CurrentFolder = $calendar
      }
      $window.CurrentView.GoToDate([DateTime]::Today)
      $window.Activate()
    `], { windowsHide: true });
    return;
  }

  throw new Error("The desktop calendar is unavailable on this system.");
}

@action({ UUID: "io.github.tedchamb.date.today" })
class Today extends SingletonAction<DateSettings> {
  private midnight?: NodeJS.Timeout;
  private readonly lastImage = new WeakMap<Action<DateSettings>, string>();

  override onWillAppear({ action }: WillAppearEvent<DateSettings>) {
    this.refresh([action]);
  }

  override onDidReceiveSettings({ action }: DidReceiveSettingsEvent<DateSettings>) {
    this.render(action, new Date(), true);
  }

  override async onKeyDown({ action, payload }: KeyDownEvent<DateSettings>) {
    const calendar = resolveCalendar(payload.settings.calendar, (message) => streamDeck.logger.warn(message));
    if (calendar === "none") {
      return;
    }

    try {
      if (calendar === "desktop") {
        await openDesktopCalendar();
      } else {
        await streamDeck.system.openUrl(calendarUrl(calendar, new Date()));
      }
    } catch (error) {
      streamDeck.logger.error("Failed to open today's calendar", error);
      await action.showAlert();
    }
  }

  override onWillDisappear() {
    if (this.actions.length === 0) {
      clearTimeout(this.midnight);
    }
  }

  refresh(actions = this.actions.toArray()) {
    clearTimeout(this.midnight);
    if (actions.length === 0) {
      return;
    }

    const now = new Date();
    this.midnight = setTimeout(() => this.refresh(), millisecondsUntilMidnight(now));

    for (const key of actions) {
      this.render(key, now);
    }
  }

  private render(key: Action<DateSettings>, now: Date, skipUnchanged = false) {
    if (key.isKey()) {
      key.getSettings()
        .then((settings) => {
          const styles = resolveStyles(settings, (warning) => streamDeck.logger.warn(warning));
          const image = dateImage(now, styles);
          if (skipUnchanged && this.lastImage.get(key) === image) return;
          this.lastImage.set(key, image);
          return key.setImage(image);
        })
        .catch((error) => {
          this.lastImage.delete(key);
          streamDeck.logger.error("Failed to display the date", error);
        });
    }
  }
}

type VisibleClock = {
  action: Action<ClockSettings>;
  clock: ReturnType<typeof createClock>;
  lastTick?: number;
};

@action({ UUID: "io.github.tedchamb.date.clock" })
class Clock extends SingletonAction<ClockSettings> {
  private readonly visible = new Map<string, VisibleClock>();
  private timer: NodeJS.Timeout | undefined;

  override onWillAppear({ action, payload }: WillAppearEvent<ClockSettings>) {
    if (action.isKey()) {
      this.visible.set(action.id, { action, clock: createClock(payload.settings) });
      this.refresh();
    }
  }

  override onDidReceiveSettings({ action, payload }: DidReceiveSettingsEvent<ClockSettings>) {
    if (action.isKey() && this.visible.has(action.id)) {
      this.visible.set(action.id, { action, clock: createClock(payload.settings) });
      this.refresh();
    }
  }

  override onWillDisappear({ action }: WillDisappearEvent<ClockSettings>) {
    this.visible.delete(action.id);
    this.refresh();
  }

  // Stream Deck disconnects devices while the computer sleeps but doesn't send willAppear again on
  // reconnect, so keys stay in `visible` and pause until their device is back.
  refresh(force?: "all" | Pick<Device, "id">) {
    clearTimeout(this.timer);
    const now = new Date();
    let nextUpdate = Infinity;

    for (const key of this.visible.values()) {
      if (!key.action.isKey() || !key.action.device.isConnected) {
        continue;
      }
      const interval = key.clock.settings.showSeconds ? 1000 : 60000;
      const tick = Math.floor(now.getTime() / interval);
      if (key.lastTick !== tick || force === "all" || force?.id === key.action.device.id) {
        const svg = renderFace(key.clock.read(now), key.clock.settings);
        const image = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
        key.action.setImage(image)
          .catch((error: unknown) => streamDeck.logger.error("Failed to display the clock", error));
        key.lastTick = tick;
      }
      nextUpdate = Math.min(nextUpdate, (tick + 1) * interval);
    }

    if (Number.isFinite(nextUpdate)) {
      this.timer = setTimeout(() => this.refresh(), Math.max(1, nextUpdate - Date.now()));
    }
  }
}

const today = new Today();
streamDeck.actions.registerAction(today);
const clock = new Clock();
streamDeck.actions.registerAction(clock);
streamDeck.system.onSystemDidWakeUp(() => today.refresh());
streamDeck.system.onSystemDidWakeUp(() => clock.refresh("all"));
streamDeck.devices.onDeviceDidConnect(({ device }) => clock.refresh(device));
streamDeck.devices.onDeviceDidDisconnect(() => clock.refresh());
streamDeck.connect();
