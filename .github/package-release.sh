#!/usr/bin/env bash
set -euo pipefail

installer=io.github.tedchamb.date.streamDeckPlugin
previous=$(gh release list --exclude-drafts --exclude-pre-releases --limit 1 \
  --json tagName --jq '.[0].tagName // empty')

if [[ -z "$previous" ]]; then
  version=$(jq -er '.version' package.json)
elif [[ "$previous" =~ ^v([0-9]+\.[0-9]+)\.([0-9]+)$ ]]; then
  version="${BASH_REMATCH[1]}.$((BASH_REMATCH[2] + 1))"

  # A rerun of an older push must not publish a rollback.
  if git merge-base --is-ancestor HEAD "refs/tags/$previous"; then
    echo "$previous already includes this commit."
    unset GH_TOKEN
    exec npm run package
  fi
  if ! git merge-base --is-ancestor "refs/tags/$previous" HEAD; then
    echo "Release $previous is not in this branch's history." >&2
    exit 1
  fi
  gh release download "$previous" --pattern "$installer" --output "$RUNNER_TEMP/previous.zip"
else
  echo "Expected a vMAJOR.MINOR.PATCH release tag, got $previous" >&2
  exit 1
fi

unset GH_TOKEN
npm run package -- --version "$version.0"

# Ignore ZIP timestamps and the release version, but compare every shipped file.
unpack() {
  local manifest="$2/io.github.tedchamb.date.sdPlugin/manifest.json"
  unzip -q "$1" -d "$2"
  jq -Se 'del(.Version)' "$manifest" > "$2/normalized.json"
  mv "$2/normalized.json" "$manifest"
}

if [[ -n "$previous" ]]; then
  unpack "$RUNNER_TEMP/previous.zip" "$RUNNER_TEMP/previous"
  unpack "dist/$installer" "$RUNNER_TEMP/current"
  if diff -qr "$RUNNER_TEMP/previous" "$RUNNER_TEMP/current"; then
    echo "Plugin contents match $previous. No release needed."
    exit 0
  elif [[ $? -ne 1 ]]; then
    exit 1
  fi
fi

if git show-ref --verify --quiet "refs/tags/v$version"; then
  echo "Refusing to publish an installer under existing tag v$version." >&2
  exit 1
fi
echo "tag=v$version" >> "$GITHUB_OUTPUT"
