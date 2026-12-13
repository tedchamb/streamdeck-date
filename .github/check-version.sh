#!/usr/bin/env bash
# Prints the committed version after checking that every version file agrees.
set -euo pipefail

version=$(jq -er '.version' package.json)
if [[ ! "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "package.json version must be MAJOR.MINOR.PATCH, got $version" >&2
  exit 1
fi

lock=$(jq -er '.version' package-lock.json)
lock_root=$(jq -er '.packages[""].version' package-lock.json)
manifest=$(jq -er '.Version' io.github.tedchamb.date.sdPlugin/manifest.json)
if [[ "$lock" != "$version" || "$lock_root" != "$version" || "$manifest" != "$version.0" ]]; then
  echo "Version files disagree: package.json $version, package-lock.json $lock/$lock_root, manifest.json $manifest." >&2
  echo "Run: bash .github/set-version.sh $version" >&2
  exit 1
fi
echo "$version"
