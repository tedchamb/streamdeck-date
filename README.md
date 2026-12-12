# Stream Deck Date

<img src="io.github.tedchamb.date.sdPlugin/imgs/plugin.png" width="96" alt="A calendar key showing DEC above 12">

**Date > Today** shows the three-letter English month and day number using your computer's local clock. It updates at midnight, when the key appears, and when the computer wakes. No button press or configuration is needed.

## Install

1. Download [io.github.tedchamb.date.streamDeckPlugin](https://github.com/tedchamb/streamdeck-date/releases/latest/download/io.github.tedchamb.date.streamDeckPlugin), double-click it, and confirm installation in Stream Deck 7.1 or later.
2. Drag **Today** from the **Date** category onto a key. Keep the default image so the plugin can update it.

## Customize a key

Select the key in Stream Deck and choose **Month** or **Day**. Changes appear in the preview and on the key immediately. Each key saves its own settings.

- Pick a text or background color, or type a six-digit hex value such as `#214C82`.
- Choose a suggested font or type the name of a font installed on your computer. Fonts are not bundled with the profile.
- Adjust the size (8-48 px for the month, 8-108 px for the day) and toggle bold, italic, or underline. Wide fonts may need a smaller size.

**Reset both** restores the original colors and fonts for both parts of the selected key.

## Build from source

With Node.js 24 or later and npm:

```sh
npm ci
npm test
npm run package
```

The package command type-checks, bundles, and validates the plugin, then writes the installer to `dist/`. To build without packaging, use `npm run build`.

The [build workflow](.github/workflows/build.yml) tests and packages the plugin on pull requests and pushes to `main`. Only pushes to `main` can publish a [GitHub release](https://github.com/tedchamb/streamdeck-date/releases).

The first release uses the version in `package.json` (`v1.1.0`). After that, CI increments the patch version only when the files inside the installer change. It ignores ZIP timestamps and the generated version number. For example, `v1.1.1` ships with manifest version `1.1.1.0` without committing a version bump.

[Dependabot](.github/dependabot.yml) checks for npm and GitHub Actions updates weekly. It waits at least three days after a release before proposing a version update. The cooldown does not apply to security updates.

## License

Stream Deck Date is licensed under the [MIT License](LICENSE).
