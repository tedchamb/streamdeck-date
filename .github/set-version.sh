#!/usr/bin/env bash
# Sets the version in package.json, package-lock.json and the plugin manifest.
set -euo pipefail

version=${1:?usage: set-version.sh MAJOR.MINOR.PATCH}
if [[ ! "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "Expected MAJOR.MINOR.PATCH, got $version" >&2
  exit 1
fi

npm version "$version" --no-git-tag-version --allow-same-version --ignore-scripts > /dev/null
manifest=io.github.tedchamb.date.sdPlugin/manifest.json
# The manifest has no trailing newline, which printf preserves.
printf '%s' "$(jq --arg version "$version.0" '.Version = $version' "$manifest")" > "$manifest.tmp"
mv "$manifest.tmp" "$manifest"
bash "$(dirname "$0")/check-version.sh" > /dev/null
