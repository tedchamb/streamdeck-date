#!/usr/bin/env bash
# Packages the committed version and, if the installer's contents changed since
# the last release, writes tag=vVERSION to $GITHUB_OUTPUT.
set -euo pipefail

installer=io.github.tedchamb.date.streamDeckPlugin
version=$(bash .github/check-version.sh)
previous=$(gh release list --exclude-drafts --exclude-pre-releases --limit 1 \
  --json tagName --jq '.[0].tagName // empty')

if [[ -n "$previous" ]]; then
  if [[ ! "$previous" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "Expected a vMAJOR.MINOR.PATCH release tag, got $previous" >&2
    exit 1
  fi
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
fi

unset GH_TOKEN
npm run package

packaged=$(unzip -p "dist/$installer" io.github.tedchamb.date.sdPlugin/manifest.json | jq -er '.Version')
if [[ "$packaged" != "$version.0" ]]; then
  echo "The installer has version $packaged, expected $version.0." >&2
  exit 1
fi

# Ignore ZIP timestamps and the version, but compare every shipped file.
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

  newest=$(printf '%s\n' "${previous#v}" "$version" | sort -V | tail -1)
  if [[ "$version" == "${previous#v}" || "$newest" != "$version" ]]; then
    echo "The plugin changed since $previous, but the committed version is $version." >&2
    echo "Commit a version above ${previous#v} with: bash .github/set-version.sh X.Y.Z" >&2
    exit 1
  fi
fi

if git show-ref --verify --quiet "refs/tags/v$version"; then
  echo "Refusing to publish an installer under existing tag v$version." >&2
  exit 1
fi
echo "Releasing v$version."
{
  echo "tag=v$version"
  echo "sha=$(git rev-parse HEAD)"
} >> "$GITHUB_OUTPUT"
