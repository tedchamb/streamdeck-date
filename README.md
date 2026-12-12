# Stream Deck Date

<img src="io.github.tedchamb.date.sdPlugin/imgs/plugin.png" width="96" alt="A calendar key showing DEC above 12">

**Date > Today** shows the three-letter English month and day number using your computer's local clock. It updates at midnight, when the key appears, and when the computer wakes. No button press or configuration is needed.

## Install

1. Double-click `io.github.tedchamb.date.streamDeckPlugin` and confirm installation in Stream Deck 7.1 or later.
2. Drag **Today** from the **Date** category onto a key. Keep the default image so the plugin can update it.

## Build from source

With Node.js 24 or later and npm:

```sh
npm ci
npm test
npm run package
```

The package command type-checks, bundles, and validates the plugin, then writes the installer to `dist/`. To build without packaging, use `npm run build`.

The [build workflow](.github/workflows/build.yml) runs these commands on pull requests and pushes to `main`. [Dependabot](.github/dependabot.yml) checks for npm and GitHub Actions updates weekly.
