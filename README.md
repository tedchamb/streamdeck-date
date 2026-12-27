<h1 align="center">Stream Deck Date &amp; Time</h1>

<p align="center">See today's date, open your calendar, or compare time zones side by side on your Elgato Stream Deck.</p>

<p align="center">
  <img src="docs/date-and-time.png" width="720" alt="Two Today keys show DEC 12. Three clocks show 01:23:45 UTC on December 13, 8:23 PM local time on December 12, and 17:23 Pacific time without a colon.">
</p>

<p align="center">
  <a href="https://github.com/tedchamb/streamdeck-date/releases/latest/download/io.github.tedchamb.date.streamDeckPlugin"><strong>Download the plugin</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/tedchamb/streamdeck-date/releases">Release notes</a>
  <br>
  Stream Deck app 7.1+ &nbsp;&middot;&nbsp; macOS 12+ or Windows 10+
</p>

## Choose an action

| Feature | [Today](#today) | [UTC Clock](#utc-clock) |
| --- | --- | --- |
| **Display** | Month above the day | Time, zone, and optional date |
| **Time zone** | Local only | UTC (default), local, or a named zone |
| **Options** | Separate fonts, sizes, and colors | 12/24-hour time, color, seconds, colons, and leading zero |
| **On press** | Open a calendar (off by default) | Display only |

**Want the date and time on one key?** Use **UTC Clock** and leave **Show date** on. The date follows that clock's time zone. In the example above, it's still Saturday, December 12 in New York, but it's already Sunday, December 13 in UTC.

Both displays use your computer's clock and work offline without an account. They refresh when a key comes into view and when your computer wakes.

## Install

Both actions work on regular keys, not dials, Multi Actions, or Key Logic actions.

1. Double-click the downloaded `.streamDeckPlugin` file and confirm installation in the Stream Deck app.
2. In the actions list, find **Date & Time** and drag **Today** or **UTC Clock** onto a key. Keep the default key image so the plugin can update it.
3. Select the key to customize it. Each key saves its own settings, so you can add a clock for each time zone or a date key for each calendar.

To check which plugin version you have, look for **Installed version** at the bottom of either action's settings.

**Upgrading?** Existing **Today** keys keep their settings. Keys from the standalone **UTC Clock** plugin don't transfer automatically. Add **UTC Clock** from **Date & Time** and copy your settings over before removing the old plugin.

## Today

January 7 appears as `JAN` above `7`. The month is always three letters in English, and the day has no leading zero. The key changes at local midnight. There's no weekday, year, or time on this key.

<p align="center">
  <img src="docs/settings.png" width="420" alt="Today settings with the On press menu, live mint preview, and separate month and day styling controls">
</p>

### Open a calendar

Leave **On press** set to **Do nothing** for a display-only key, or choose a calendar to open at today's local date. The plugin doesn't read or display your events.

- **Apple Calendar** (macOS): Allow Stream Deck to control Calendar if macOS prompts for Automation permission.
- **Outlook (classic)** (Windows): Requires the classic Outlook desktop app. For the new Outlook, use the web option.
- **Google Calendar (web)** or **Outlook (web)** (both platforms): Opens the day in your default browser. You'll need an internet connection and may need to sign in.

### Style the date

Choose **Month** to edit the top band or **Day** to edit the number below it. The preview updates immediately, and your deck follows as you edit.

- **Colors:** Pick text and background colors or enter six-digit hex values such as `#6CE5CA`.
- **Font:** Choose a suggestion or type a font name. Toggle bold, italic, and underline independently. Install custom fonts on each computer that uses the profile.
- **Size:** Set the month to 8-48 px and the day to 8-108 px. If a wide font clips, reduce its size.

**Reset both** restores the original red-and-white design on the selected key without changing **On press**.

<p align="center">
  <img src="docs/key-styles.png" width="720" alt="DEC above 12 in five styles: the default red and white, mint on dark teal, gold and cream, violet, and black and white">
</p>

<details>
<summary><strong>Recreate these five date styles</strong></summary>

These are examples, not presets. Set the font on both parts, turn on **Bold**, and start with **36 px** for Month and **96 px** for Day. Each color pair lists the text color first, then the background.

| Look | Font | Month | Day |
| --- | --- | --- | --- |
| Default | Arial | `#FFFFFF` / `#D6223E` | `#151B26` / `#FAFAFC` |
| Mint | Arial | `#10272D` / `#6CE5CA` | `#6CE5CA` / `#10272D` |
| Paper | Times New Roman | `#4C2B11` / `#FFCB72` | `#4C2B11` / `#FFF1CF` |
| Violet | Trebuchet MS | `#F9F6FF` / `#7451C3` | `#E4D8FF` / `#2A2049` |
| Mono | Courier New | `#101216` / `#F3F5F8` | `#F3F5F8` / `#101216` |

For **Paper**, set the day to **98 px**. For **Violet**, turn on **Italic** for the day only.

</details>

## UTC Clock

New keys show 24-hour UTC with seconds, colons, and the date. Clocks stay live in the Stream Deck app even when your deck is disconnected. Here's how to show local time in 12-hour format without seconds:

<p align="center">
  <img src="docs/clock-settings.png" width="420" alt="UTC Clock settings: computer's local time, 12-hour format, gold digits, seconds off, date and colons on">
</p>

- **Time zone:** Choose UTC, **Computer's local time**, or a named zone such as **America/Los Angeles**. Named zones follow daylight saving changes. The key shows a short label such as `PST`, `PDT`, or a GMT offset rather than the city name.
- **Format:** Choose **24-hour** or **12-hour (AM/PM)**. In 12-hour mode, AM or PM appears beside the zone above the digits.
- **Digit color:** Pick a color for the time. The bundled digital font and black background are fixed.
- **Show seconds:** The clock updates every second. Turn this off for larger hours and minutes that update once a minute.
- **Show date:** Adds the weekday, day, and month in English, as in `SUN 13 DEC`. The date changes at midnight in the selected time zone.
- **Show colons:** Turn this off to leave spaces between the numbers, as in `17 23` on the purple clock.
- **Show leading zero:** Turn this off to show `9:05` instead of `09:05` in either time format. The time stays centered, and minutes and seconds keep both digits.

<details>
<summary><strong>Recreate the three clocks at the top</strong></summary>

Start with a new **UTC Clock** on each key. All three show the same instant.

- **UTC (blue):** Keep the defaults.
- **LOCAL (gold):** Select **Computer's local time** and **12-hour (AM/PM)**, set the digits to `#FFCB72`, and turn off **Show seconds**. The example computer is set to New York.
- **PST (purple):** Select **America/Los Angeles**, set the digits to `#BC9BFF`, and turn off **Show seconds**, **Show date**, and **Show colons**.

</details>

---

<details>
<summary><strong>For developers: build and release details</strong></summary>

## Build from source

With Node.js 24 or later and npm:

```sh
npm ci
npm test
npm run package
```

The package command type-checks, bundles, and validates the plugin, then writes the installer to `dist/`. The clock's Aldrich digit outlines and third-party licenses are included. To build without packaging, use `npm run build`.

### Releases and dependencies

The [build workflow](.github/workflows/build.yml) tests and packages the plugin on pull requests and pushes to `main`. Only pushes to `main` can publish a [GitHub release](https://github.com/tedchamb/streamdeck-date/releases).

Runs on `main` wait for each other, and each one builds the latest commit on `main`. That way, a change pushed while a release is publishing ships in the next run instead of being skipped. After the build and tests pass on a push to `main`, CI compares the files inside the new installer with the latest release, ignoring ZIP timestamps and the manifest version. It publishes only when they differ, so changes to source, dependencies, images, or UI files release, while changes to docs, tests, workflows, or the version alone don't. Pull requests never publish.

A release uses the version committed in `package.json`, `package-lock.json`, and the manifest (`1.1.3` becomes tag `v1.1.3` and manifest version `1.1.3.0`). CI tags the commit it built, attaches the tested installer, and generates release notes. It then commits the next patch version to `main`, which doesn't start another release. To release a new minor or major version, set it in all three files before the change ships:

```sh
bash .github/set-version.sh 1.2.0
```

[Dependabot](.github/dependabot.yml) checks for npm and GitHub Actions updates weekly. It waits at least three days after a release before proposing a version update. The cooldown does not apply to security updates.

</details>

[Report a security concern privately](SECURITY.md) &middot; [Report a non-security issue](https://github.com/tedchamb/streamdeck-date/issues) &middot; [MIT License](LICENSE)
