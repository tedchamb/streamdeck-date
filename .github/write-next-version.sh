#!/usr/bin/env bash
# After a release, commits the next patch version to the checked-out branch.
set -euo pipefail

released=${1:?usage: write-next-version.sh vMAJOR.MINOR.PATCH}
released=${released#v}
branch=${2:-main}

current=$(bash .github/check-version.sh)
if [[ "$current" != "$released" ]]; then
  echo "$branch already has version $current. Leaving it unchanged."
  exit 0
fi

next="${released%.*}.$(( ${released##*.} + 1 ))"
bash .github/set-version.sh "$next"
git add package.json package-lock.json io.github.tedchamb.date.sdPlugin/manifest.json
git -c user.name="github-actions[bot]" \
  -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
  commit --quiet -m "Set version to $next for the next release" \
  -m "v$released was published from this branch."

# Another push may land while this runs, so replay the commit on top of it.
for attempt in 1 2 3; do
  if git push --quiet origin "HEAD:$branch"; then
    echo "Committed version $next to $branch."
    exit 0
  fi
  git pull --quiet --rebase origin "$branch"
done
echo "Could not push version $next to $branch." >&2
exit 1
