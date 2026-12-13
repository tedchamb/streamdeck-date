<h1 align="center">Stream Deck Date &amp; Time</h1>

<p align="center">Today's date or a clock for your chosen time zone on an Elgato Stream Deck key.</p>

<p align="center">
  <img src="docs/key-styles.png" width="720" alt="DEC above 12 in five styles: the default red and white, mint on dark teal, gold and cream, violet, and black and white">
</p>

<p align="center">
  <a href="https://github.com/tedchamb/streamdeck-date/releases/latest/download/io.github.tedchamb.date.streamDeckPlugin"><strong>Download the plugin</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/tedchamb/streamdeck-date/releases">Release notes</a>
  <br>
  Stream Deck app 7.1+ &nbsp;&middot;&nbsp; macOS 12+ or Windows 10+
</p>

## At a glance

- **Automatic refresh:** The date follows your computer's local clock. The clock can show UTC, local time, or a named time zone. Both update automatically and when your computer wakes.
- **Fixed format:** January 7 appears as `JAN` above `7`. The month is always three letters in English. There's no leading zero, weekday, year, or time.
- **Optional shortcut:** Press the key to jump to today in your chosen calendar, or leave it display-only. The date display works offline and doesn't read your events.

## Install

1. Double-click the downloaded `.streamDeckPlugin` file and confirm installation in the Stream Deck app.
2. In the actions list, find **Date & Time** and drag **Today** or **UTC Clock** onto a key. The display appears immediately. Keep the default key image so the plugin can update it.

If you already use the separate UTC Clock plugin, add **UTC Clock** from **Date & Time** and copy your settings over before removing the old plugin. Stream Deck treats it as a new action, so existing keys do not transfer automatically.

**Today** works on a regular key, not a dial or a Multi Action.

## Customize a key

Select a **Today** key in Stream Deck. Each key saves its own calendar choice and style.

<p align="center">
  <img src="docs/settings.png" width="420" alt="Today settings with the On press menu, live mint preview, and separate month and day styling controls">
</p>

### Open a calendar

**On press** defaults to **Do nothing**, including on existing keys. Choose a calendar to jump to your computer's current local date each time you press the key.

- **Apple Calendar** (macOS): Allow Stream Deck to control Calendar if macOS prompts for Automation permission.
- **Outlook (classic)** (Windows): Requires the classic Outlook desktop app. For the new Outlook, use the web option.
- **Google Calendar (web)** or **Outlook (web)** (both platforms): Opens the day in your default browser. You may need to sign in there.

### Style the date

Choose **Month** to edit the top band or **Day** to edit the number below it. Changes appear immediately in the preview and on your deck.

- **Colors:** Pick text and background colors or enter six-digit hex values such as `#6CE5CA`.
- **Font:** Choose a suggestion or type a font name. Toggle bold, italic, and underline independently. Install custom fonts on each computer that uses the profile.
- **Size:** Set the month to 8-48 px and the day to 8-108 px. If a wide font clips, reduce its size.

**Reset both** restores the original red-and-white design on the selected key without changing **On press**.

### Configure the clock

Select a **UTC Clock** key to choose UTC, your computer's local time, or a named time zone. Each clock key saves its own time zone, 12- or 24-hour format, digit color, and whether to show seconds, the date, and colons. The date on the clock uses the selected time zone.

<details>
<summary><strong>Recreate the five looks above</strong></summary>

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

The first release uses the version in `package.json` (`v1.1.0`). After that, CI increments the patch version only when the files inside the installer change. It ignores ZIP timestamps and the generated version number. For example, `v1.1.1` ships with manifest version `1.1.1.0` without committing a version bump.

[Dependabot](.github/dependabot.yml) checks for npm and GitHub Actions updates weekly. It waits at least three days after a release before proposing a version update. The cooldown does not apply to security updates.

</details>

[Report an issue](https://github.com/tedchamb/streamdeck-date/issues) &middot; [MIT License](LICENSE)
