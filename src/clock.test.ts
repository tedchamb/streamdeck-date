import assert from "node:assert/strict";
import { test } from "node:test";
import { createClock } from "./clock.ts";

test("UTC midnight rolls both the clock and date into the new year in any host zone", (t) => {
  const original = process.env.TZ;
  t.after(() => {
    if (original === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = original;
    }
  });

  for (const zone of ["America/New_York", "Pacific/Kiritimati", "Asia/Kathmandu"]) {
    process.env.TZ = zone;
    const clock = createClock();
    assert.deepEqual(clock.read(new Date("2027-01-01T00:00:00Z")), {
      time: "00:00:00", zone: "UTC", period: "", date: "FRI 01 JAN",
    });
    assert.equal(clock.read(new Date("2026-12-31T23:59:59Z")).date, "THU 31 DEC");
  }
});

test("UTC ticks through both New York DST changes while a city clock follows them", () => {
  const utc = createClock({ timeZone: "UTC" });
  const city = createClock({ timeZone: "America/New_York" });
  for (const [instant, utcTime, cityTime] of [
    ["2026-03-08T06:59:59Z", "06:59:59", "01:59:59"],
    ["2026-03-08T07:00:00Z", "07:00:00", "03:00:00"],
    ["2026-11-01T05:59:59Z", "05:59:59", "01:59:59"],
    ["2026-11-01T06:00:00Z", "06:00:00", "01:00:00"],
  ] as const) {
    assert.equal(utc.read(new Date(instant)).time, utcTime);
    assert.equal(city.read(new Date(instant)).time, cityTime);
  }
});

test("a key can hide seconds and date, use 12-hour time, and distinguish midnight from noon", () => {
  const clock = createClock({ hourFormat: "12", showSeconds: false, showDate: false });
  assert.deepEqual(clock.read(new Date("2026-07-10T00:03:15Z")), {
    time: "12:03", zone: "UTC", period: "AM", date: "",
  });
  assert.deepEqual(clock.read(new Date("2026-07-10T12:03:15Z")), {
    time: "12:03", zone: "UTC", period: "PM", date: "",
  });
});

test("a clock can omit just the hour's leading zero in either format", () => {
  const clock = createClock({ showLeadingZero: false });
  assert.equal(clock.read(new Date("2026-07-10T00:05:07Z")).time, "0:05:07");
  assert.equal(clock.read(new Date("2026-07-10T09:05:07Z")).time, "9:05:07");
  assert.equal(clock.read(new Date("2026-07-10T10:05:07Z")).time, "10:05:07");

  const twelveHour = createClock({ hourFormat: "12", showLeadingZero: false, showSeconds: false });
  const evening = twelveHour.read(new Date("2026-07-10T21:05:07Z"));
  assert.equal(evening.time, "9:05");
  assert.equal(evening.period, "PM");
});

test("a city's time and date use the same zone, including fractional offsets", () => {
  const reading = createClock({ timeZone: "Asia/Kathmandu" }).read(new Date("2026-07-10T18:30:00Z"));
  assert.equal(reading.time, "00:15:00");
  assert.equal(reading.date, "SAT 11 JUL");
});

test("an unrecognized saved zone falls back to UTC", () => {
  const now = new Date("2026-07-10T00:01:02Z");
  assert.deepEqual(createClock({ timeZone: "Unknown/Place" }).read(now), createClock().read(now));
});
