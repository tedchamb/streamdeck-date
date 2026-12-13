export type ClockSettings = {
  timeZone: string;
  hourFormat: "12" | "24";
  showSeconds: boolean;
  showDate: boolean;
  showColons: boolean;
  showLeadingZero: boolean;
  color: string;
};

export const clockToggles = ["showSeconds", "showDate", "showColons", "showLeadingZero"] as const;

export const defaults: ClockSettings = Object.freeze({
  timeZone: "UTC",
  hourFormat: "24",
  showSeconds: true,
  showDate: true,
  showColons: true,
  showLeadingZero: true,
  color: "#579aff",
});

export type ClockReading = {
  time: string;
  zone: string;
  period: string;
  date: string;
};

export function clockSettings(saved: Partial<ClockSettings> = {}): ClockSettings {
  const settings: ClockSettings = { ...defaults };

  if (saved.timeZone === "local") {
    settings.timeZone = "local";
  } else if (typeof saved.timeZone === "string" && saved.timeZone !== "UTC") {
    try {
      settings.timeZone = new Intl.DateTimeFormat("en", {
        timeZone: saved.timeZone,
      }).resolvedOptions().timeZone;
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
    }
  }

  if (saved.hourFormat === "12") {
    settings.hourFormat = "12";
  }
  if (typeof saved.color === "string" && /^#[0-9a-f]{6}$/i.test(saved.color)) {
    settings.color = saved.color;
  }
  for (const key of clockToggles) {
    const value = saved[key];
    if (typeof value === "boolean") {
      settings[key] = value;
    }
  }

  return settings;
}

export function createClock(saved?: Partial<ClockSettings>) {
  const settings = clockSettings(saved);
  const isLocal = settings.timeZone === "local";
  const options: Intl.DateTimeFormatOptions = {
    ...(isLocal ? {} : { timeZone: settings.timeZone }),
    timeZoneName: "short",
    hourCycle: settings.hourFormat === "24" ? "h23" : "h12",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    month: "short",
    day: "2-digit",
  };
  let formatter = new Intl.DateTimeFormat("en-US", options);
  let localOffset = new Date().getTimezoneOffset();

  return {
    settings,
    read(now: Date): ClockReading {
      if (isLocal && localOffset !== now.getTimezoneOffset()) {
        localOffset = now.getTimezoneOffset();
        formatter = new Intl.DateTimeFormat("en-US", options);
      }

      const parts = new Map(formatter.formatToParts(now).map(({ type, value }) => [type, value]));
      const part = (type: Intl.DateTimeFormatPartTypes) => parts.get(type) ?? "";
      // Intl can still pad a "numeric" hour in 24-hour mode.
      const hour = part("hour");
      const time = [settings.showLeadingZero ? hour : hour.replace(/^0/, ""), part("minute")];
      if (settings.showSeconds) {
        time.push(part("second"));
      }

      return {
        time: time.join(":"),
        zone: isLocal ? "LOCAL" : settings.timeZone === "UTC" ? "UTC" : part("timeZoneName"),
        period: part("dayPeriod"),
        date: settings.showDate ? `${part("weekday")} ${part("day")} ${part("month")}`.toUpperCase() : "",
      };
    },
  };
}
