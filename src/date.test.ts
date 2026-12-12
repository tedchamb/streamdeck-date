import assert from "node:assert/strict";
import { test } from "node:test";
import { dateImage, millisecondsUntilMidnight } from "./date.ts";

process.env.TZ = "America/New_York";

function labels(date: Date) {
  const svg = decodeURIComponent(dateImage(date));
  return Array.from(svg.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g), (match) => match[1]);
}

test("shows the local month and day even when UTC is already in March", () => {
  assert.deepEqual(labels(new Date("2024-03-01T03:00:00Z")), ["FEB", "29"]);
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
