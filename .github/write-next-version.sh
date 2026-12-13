#!/usr/bin/env bash
# After a release, commits the next patch version to the branch.
set -euo pipefail

released=${1:?usage: write-next-version.sh vMAJOR.MINOR.PATCH [branch]}
released=${released#v}
branch=${2:-main}
next="${released%.*}.$(( ${released##*.} + 1 ))"

# Other pushes may land while this runs, so each attempt starts from the
# branch's latest commit and checks its version again.
for attempt in 1 2 3 4 5; do
  git fetch --quiet origin "$branch"
  git checkout --quiet --force -B "$branch" FETCH_HEAD
  current=$(bash .github/check-version.sh)
  if [[ "$current" != "$released" ]]; then
    echo "$branch already has version $current. Leaving it unchanged."
    exit 0
  fi
  bash .github/set-version.sh "$next"
  git add package.json package-lock.json io.github.tedchamb.date.sdPlugin/manifest.json
  git -c user.name="github-actions[bot]" \
    -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
    commit --quiet -m "Set version to $next for the next release" \
    -m "v$released was published from this branch."
  if git push --quiet origin "HEAD:refs/heads/$branch"; then
    echo "Committed version $next to $branch."
    exit 0
  fi
  sleep $(( attempt * 2 ))
done
echo "Could not push version $next to $branch." >&2
exit 1
