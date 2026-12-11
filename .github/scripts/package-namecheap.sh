#!/usr/bin/env bash
set -euo pipefail

# Runs only on the Linux Actions runner. Never installs packages or touches hosting.
runtime=$(realpath "${1:?runtime directory required}")
output=$(realpath "${2:?output directory required}")
test -f "$runtime/server.js"
test -s "$runtime/.next/BUILD_ID"
test -d "$runtime/.next/static"
test -d "$runtime/public"
test -d "$runtime/node_modules"
test ! -e "$runtime/.next/cache"

cd "$runtime"
while IFS= read -r -d '' entry; do
  [[ "$entry" != *$'\n'* && "$entry" != *$'\t'* && "$entry" != *'\'* ]]
  [[ "${entry##*/}" != .env* ]]
  if test -L "$entry"; then
    target=$(readlink "$entry")
    [[ "$target" != /* && "$target" != *$'\n'* && "$target" != *$'\t'* ]]
    [[ "$(realpath -m "${entry%/*}/$target")" == "$runtime/"* ]]
  else
    test -f "$entry" || test -d "$entry"
  fi
done < <(find . -mindepth 1 -print0)

find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > "$output/runtime.sha256"
find . -type l -printf '%p\t%l\n' | LC_ALL=C sort > "$output/runtime.links"
cp .next/BUILD_ID "$output/build-id"
tar -czf "$output/runtime.tar.gz" -C "$runtime/.." "${runtime##*/}"
cd "$output"
sha256sum runtime.tar.gz runtime.sha256 runtime.links build-id > SHA256SUMS
