import assert from "node:assert/strict";
import { test } from "node:test";
import { calendarUrl, dateImage, millisecondsUntilMidnight, resolveCalendar, resolveStyles } from "./date.ts";

process.env.TZ = "America/New_York";

function labels(date: Date) {
  const svg = decodeURIComponent(dateImage(date));
  return Array.from(svg.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g), (match) => match[1]);
}

test("shows the local month and day even when UTC is already in March", () => {
  assert.deepEqual(labels(new Date("2024-03-01T03:00:00Z")), ["FEB", "29"]);
});

test("keys without a valid calendar stay display-only", () => {
  const warnings: string[] = [];
  const warn = (message: string) => warnings.push(message);
  assert.equal(resolveCalendar(undefined, warn), "none");
  assert.equal(resolveCalendar("none", warn), "none");
  assert.equal(warnings.length, 0);
  assert.equal(resolveCalendar("https://example.com", warn), "none");
  assert.equal(warnings.length, 1);
});

test("calendar links follow the displayed local day across midnight, not the UTC date", () => {
  const before = new Date("2027-01-01T04:59:59Z");
  const after = new Date("2027-01-01T05:00:00Z");
  assert.equal(calendarUrl("google", before), "https://calendar.google.com/calendar/r/day/2026/12/31");
  assert.equal(calendarUrl("outlook", before), "https://outlook.office.com/calendar/view/day/2026/12/31");
  assert.equal(calendarUrl("google", after), "https://calendar.google.com/calendar/r/day/2027/1/1");
  assert.equal(calendarUrl("outlook", after), "https://outlook.office.com/calendar/view/day/2027/1/1");
});

test("switches to the new month and an unpadded day at local midnight", () => {
  const now = new Date(2026, 11, 31, 23, 59, 59, 950);
  const delay = millisecondsUntilMidnight(now);
  assert.equal(delay, 50);
  assert.deepEqual(labels(now), ["DEC", "31"]);
  assert.deepEqual(labels(new Date(now.getTime() + delay)), ["JAN", "1"]);
});

test("schedules the next local midnight across both daylight saving changes", () => {
  const hour = 60 * 60 * 1000;
  assert.equal(millisecondsUntilMidnight(new Date(2026, 2, 8)), 23 * hour);
  assert.equal(millisecondsUntilMidnight(new Date(2026, 10, 1)), 25 * hour);
});

test("renders independent colors and typography for the month and day", () => {
  const styles = resolveStyles({
    month: { background: "#112233", color: "#ABCDEF", fontFamily: "Georgia", fontSize: 24, bold: false, italic: true },
    day: { background: "#445566", color: "#FEDCBA", fontFamily: "Courier New", fontSize: 72, underline: true },
  });
  const svg = decodeURIComponent(dateImage(new Date(2026, 4, 3), styles));
  assert.match(svg, /<path[^>]*fill="#112233"/);
  assert.match(svg, /<rect[^>]*fill="#445566"/);
  const [month, day] = svg.match(/<text\b[^>]*>[^<]+<\/text>/g) ?? [];
  assert.ok(month && day);
  assert.match(month, /fill="#ABCDEF"[^>]*font-family="Georgia"[^>]*font-size="24"/);
  assert.match(month, /font-weight="normal"[^>]*font-style="italic">MAY/);
  assert.match(day, /fill="#FEDCBA"[^>]*font-family="Courier New"[^>]*font-size="72"/);
  assert.match(day, /font-weight="bold"[^>]*font-style="normal">3/);
  assert.match(svg, /3<\/text><path [^>]*stroke="#FEDCBA"/);
  assert.doesNotMatch(svg, /MAY<\/text><path/);
});

test("keeps special characters in a typed font name inside the SVG attribute", () => {
  const styles = resolveStyles({ day: { fontFamily: 'A&B "Display" <Regular>' } });
  const svg = decodeURIComponent(dateImage(new Date(), styles));
  assert.ok(svg.includes('font-family="A&amp;B &quot;Display&quot; &lt;Regular&gt;"'));
});

test("reports invalid saved fields and restores only those fields to defaults", () => {
  const warnings: string[] = [];
  const styles = resolveStyles({
    month: { color: "not a color", fontSize: 500, bold: false },
    day: { fontFamily: "  ", italic: true },
  }, (warning) => warnings.push(warning));
  assert.equal(warnings.length, 3);
  assert.deepEqual(styles, resolveStyles({ month: { bold: false }, day: { italic: true } }));
});
