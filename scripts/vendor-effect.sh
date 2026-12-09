#!/usr/bin/env bash
# Clone the Effect source at the installed version into .repos/effect, so an
# agent reads real library code instead of guessing. The folder is gitignored.
set -euo pipefail

version="$(node -p "require('./package.json').devDependencies.effect")"
target=.repos/effect

if [[ -d "$target/.git" ]] && [[ "$(git -C "$target" describe --tags --exact-match 2>/dev/null)" == "effect@$version" ]]; then
  echo "Effect $version is already in $target."
  exit 0
fi

rm -rf "$target"
mkdir -p .repos
git clone --quiet --depth 1 --branch "effect@$version" https://github.com/Effect-TS/effect "$target"
echo "Cloned Effect $version into $target."
