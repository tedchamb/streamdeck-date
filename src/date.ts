const font = { fontFamily: "Arial", bold: true, italic: false, underline: false };
const defaults = {
  month: { ...font, fontSize: 36, color: "#FFFFFF", background: "#D6223E" },
  day: { ...font, fontSize: 96, color: "#151B26", background: "#FAFAFC" },
};

type TextStyle = typeof defaults.month;
export type DatePart = keyof typeof defaults;
const calendars = ["none", "desktop", "google", "outlook"] as const;
export type Calendar = typeof calendars[number];
export type DateSettings = Partial<Record<DatePart, Partial<TextStyle>>> & { calendar?: Calendar };
export const minFontSize = 8;
export const maxFontSize = { month: 48, day: 108 };

export function resolveCalendar(value: unknown, warn: (message: string) => void = console.warn): Calendar {
  if (value === undefined) {
    return "none";
  }
  const calendar = calendars.find((option) => option === value);
  if (!calendar) {
    warn("Invalid calendar selection. Using Do nothing.");
    return "none";
  }
  return calendar;
}

export function calendarUrl(calendar: "google" | "outlook", date: Date): string {
  const base = calendar === "google"
    ? "https://calendar.google.com/calendar/r/day"
    : "https://outlook.office.com/calendar/view/day";
  return `${base}/${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

export function resolveStyles(settings: DateSettings = {}, warn: (message: string) => void = console.warn) {
  function resolve(part: DatePart): TextStyle {
    const base = defaults[part];
    const style = { ...base, ...settings[part] };

    function check<K extends keyof TextStyle>(key: K, valid: boolean) {
      if (!valid) {
        warn(`Invalid ${part} ${key}. Using the default value.`);
        style[key] = base[key];
      }
    }

    for (const key of ["color", "background"] as const) {
      check(key, typeof style[key] === "string" && /^#[0-9a-f]{6}$/i.test(style[key]));
    }
    for (const key of ["bold", "italic", "underline"] as const) {
      check(key, typeof style[key] === "boolean");
    }
    check("fontFamily", typeof style.fontFamily === "string" && style.fontFamily.trim() !== ""
      && !/[\x00-\x1F\uD800-\uDFFF\uFFFE\uFFFF]/u.test(style.fontFamily));
    check("fontSize", Number.isInteger(style.fontSize)
      && style.fontSize >= minFontSize && style.fontSize <= maxFontSize[part]);
    return style;
  }

  return { month: resolve("month"), day: resolve("day") };
}

function label(part: DatePart, text: string, style: TextStyle): string {
  const family = style.fontFamily.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const center = part === "month" ? 27 : 95;
  const thickness = style.underline ? Math.max(1, Math.round(style.fontSize / 20)) : 0;
  // SVG positions text by baseline; keep the capitals and digits centered as their size changes.
  const y = Math.round(center + style.fontSize * 0.35 - thickness / 2);
  const element = `<text x="72" y="${y}" fill="${style.color}" font-family="${family}" font-size="${style.fontSize}"
    font-weight="${style.bold ? "bold" : "normal"}" font-style="${style.italic ? "italic" : "normal"}">${text}</text>`;
  if (!style.underline) {
    return element;
  }

  // Qt SVG ignores text-decoration. Approximate the width in ems for capitals and digits.
  const width = Math.round(style.fontSize * text.length * (part === "month" ? 0.7 : 0.56));
  return `${element}<path d="M${72 - width / 2} ${y + thickness}h${width}" stroke="${style.color}" stroke-width="${thickness}"/>`;
}

export function dateImage(date: Date, styles = resolveStyles()): string {
  const month = date.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">
    <rect x="3" y="3" width="138" height="138" rx="18" fill="${styles.day.background}"/>
    <path d="M3 21A18 18 0 0 1 21 3H123A18 18 0 0 1 141 21V50H3Z" fill="${styles.month.background}"/>
    <g text-anchor="middle">
      ${label("month", month, styles.month)}
      ${label("day", String(date.getDate()), styles.day)}
    </g>
  </svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function millisecondsUntilMidnight(now: Date): number {
  const tomorrow = new Date(now);
  return tomorrow.setHours(24, 0, 0, 0) - now.getTime();
}
