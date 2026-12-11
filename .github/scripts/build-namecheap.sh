#!/usr/bin/env bash
set -euo pipefail
[[ "${BUILD_REVISION:?}" =~ ^[0-9a-f]{40}$ ]]
test "$(uname -m)" = x86_64
test "$(getconf GNU_LIBC_VERSION)" = 'glibc 2.28'
grep -qw sse4_2 /proc/cpuinfo

dnf -y install ca-certificates curl tar gzip xz findutils diffutils
node_dir=$(mktemp -d)
curl --fail --silent --show-error --location \
  https://nodejs.org/dist/v22.24.0/SHASUMS256.txt -o "$node_dir/SHASUMS256.txt"
curl --fail --silent --show-error --location \
  https://nodejs.org/dist/v22.24.0/node-v22.24.0-linux-x64.tar.xz -o "$node_dir/node-v22.24.0-linux-x64.tar.xz"
(cd "$node_dir"; grep ' node-v22.24.0-linux-x64.tar.xz$' SHASUMS256.txt | sha256sum --check --strict)
tar -xJf "$node_dir/node-v22.24.0-linux-x64.tar.xz" -C "$node_dir"
export PATH="$node_dir/node-v22.24.0-linux-x64/bin:$PATH"
test "$(node --version)" = v22.24.0
if test "$(npm --version)" != 10.9.9; then npm install --global npm@10.9.9 --no-audit --no-fund; fi
test "$(npm --version)" = 10.9.9

npm ci --include=dev --include=optional
# Let Next.js select SWC and fall back to WASM when native SWC cannot load on EL8.
node - <<'NODE'
for (const dependency of ['@tailwindcss/oxide-linux-x64-gnu', 'lightningcss-linux-x64-gnu', 'sharp']) {
  require(dependency);
  console.log(`Native dependency loaded: ${dependency}`);
}
NODE
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run lint
node --test tests/*.test.mjs
node --test .github/scripts/validate-namecheap.test.mjs
npm run build -- --webpack

work=$(mktemp -d)
mkdir "$work/runtime"
cp -a .next/standalone/. "$work/runtime/"
mkdir -p "$work/runtime/.next/static"
cp -a .next/static/. "$work/runtime/.next/static/"
cp -a public "$work/runtime/public"
test ! -e "$work/runtime/public/__ci_release.txt"
printf '%s\n' "$BUILD_REVISION" > "$work/runtime/public/__ci_release.txt"
mkdir ci-package
bash .github/scripts/package-namecheap.sh "$work/runtime" "$PWD/ci-package"

HOSTNAME=127.0.0.1 PORT=3100 node "$work/runtime/server.js" > "$work/startup.log" 2>&1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
healthy=false
for attempt in {1..30}; do
  if curl --fail --silent --show-error --max-time 5 http://127.0.0.1:3100/ -o "$work/page.html" 2>/dev/null &&
     grep -Fq -- "$(cat ci-package/build-id)" "$work/page.html"; then
    healthy=true
    break
  fi
  kill -0 "$server_pid"
  sleep 2
done
if test "$healthy" != true; then
  cat "$work/startup.log"
  exit 1
fi
echo 'EL8 webpack build and standalone HTTP smoke check passed.'
