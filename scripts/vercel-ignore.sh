#!/usr/bin/env bash
# Vercel: exit 0 skips the build, exit 1 runs it. Arguments are the paths to watch.
cd "$(git rev-parse --show-toplevel)" || exit 1
base="${VERCEL_GIT_PREVIOUS_SHA:-}"

if [ -z "$base" ] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  [ "$VERCEL_GIT_COMMIT_REF" = master ] && exit 1
  git fetch -q --depth=1 https://github.com/abok-cymk/green-impact-org.git master || exit 1
  base=FETCH_HEAD
fi

git diff --quiet "$base" HEAD -- "$@" && exit 0
exit 1