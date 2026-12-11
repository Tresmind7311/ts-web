#!/usr/bin/env bash
set -euo pipefail
umask 077

test "${GITHUB_REF:?}" = refs/heads/main
test "${NAMECHEAP_SSH_HOST:?}" = premium295.web-hosting.com
test "${NAMECHEAP_SSH_USER:?}" = mavehitv
test "${NAMECHEAP_SSH_PORT:?}" = 21098
: "${NAMECHEAP_SSH_KEY:?}" "${NAMECHEAP_SSH_KNOWN_HOSTS:?}"
operation=${DEPLOY_OPERATION:-deploy}
[[ "$operation" = deploy || "$operation" = rollback ]]
run=${GITHUB_RUN_ID:?}-${GITHUB_RUN_ATTEMPT:?}
[[ "$run" =~ ^[0-9]+-[0-9]+$ ]]
app=/home/mavehitv/tresmind-next
incoming=$app/tmp/ci-$run
work=$(mktemp -d "${RUNNER_TEMP:?}/namecheap.XXXXXXXX")
prepared=false
finish() {
  status=$?
  trap - EXIT HUP INT TERM
  if test "$prepared" = true; then
    remote abort "$run" || echo 'Remote cleanup/recovery needs operator attention. Keep the transaction and lock intact.' >&2
  fi
  [[ "$work" == "$RUNNER_TEMP/namecheap."* && ! -L "$work" ]]
  rm -rf -- "$work"
  exit "$status"
}
trap finish EXIT
trap 'exit 1' HUP INT TERM
ssh_dir=$work/ssh
mkdir -m 700 "$ssh_dir"
printf '%s\n' "$NAMECHEAP_SSH_KEY" | tr -d '\r' > "$ssh_dir/key"
printf '%s\n' "$NAMECHEAP_SSH_KNOWN_HOSTS" | tr -d '\r' > "$ssh_dir/known_hosts"
chmod 600 "$ssh_dir/key" "$ssh_dir/known_hosts"
config=$ssh_dir/config
cat > "$config" <<EOF
Host namecheap-staging
  HostName premium295.web-hosting.com
  User mavehitv
  Port 21098
  IdentityFile $ssh_dir/key
  IdentitiesOnly yes
  IdentityAgent none
  ForwardAgent no
  BatchMode yes
  StrictHostKeyChecking yes
  UserKnownHostsFile $ssh_dir/known_hosts
  GlobalKnownHostsFile /dev/null
  ConnectTimeout 15
  ServerAliveInterval 15
  ServerAliveCountMax 3
EOF
chmod 600 "$config"
unset NAMECHEAP_SSH_KEY NAMECHEAP_SSH_KNOWN_HOSTS
ssh-keygen -y -f "$ssh_dir/key" > /dev/null
ssh-keygen -F '[premium295.web-hosting.com]:21098' -f "$ssh_dir/known_hosts" > /dev/null

remote() { ssh -F "$config" namecheap-staging "bash -s -- $*" < .github/scripts/remote-namecheap.sh; }

if test "$operation" = rollback; then
  bundle=$work/bundle
  mkdir "$bundle"
  ssh -F "$config" namecheap-staging "cat '$app/tmp/ci-rollback.tar.gz'" > "$bundle/ci-rollback.tar.gz"
  ssh -F "$config" namecheap-staging "cat '$app/tmp/ci-rollback.sha256'" > "$bundle/ci-rollback.sha256"
  (cd "$bundle"; sha256sum --check --strict ci-rollback.sha256)
  tar -xzf "$bundle/ci-rollback.tar.gz" -C "$work"
  if test ! -f "$work/runtime/public/__ci_release.txt"; then
    printf 'rollback-%s\n' "$(sha256sum "$bundle/ci-rollback.tar.gz" | awk '{print $1}')" > "$work/runtime/public/__ci_release.txt"
  fi
  bash .github/scripts/package-namecheap.sh "$work/runtime" "$bundle"
else
  bundle=$GITHUB_WORKSPACE/ci-package
fi
(cd "$bundle"; sha256sum --check --strict SHA256SUMS)
if test "$operation" = deploy; then tar -xzf "$bundle/runtime.tar.gz" -C "$work"; fi
test -f "$work/runtime/server.js"
cmp -- "$work/runtime/.next/BUILD_ID" "$bundle/build-id"

# Mark ownership before prepare so a partial prepare failure can also be cleaned up.
prepared=true
remote prepare "$run"
rsync_options=(-rlpc --safe-links --link-dest="$app/runtime" -e "ssh -F $config")
rsync "${rsync_options[@]}" --dry-run --out-format='%i|%l' \
  "$work/runtime/" "namecheap-staging:$incoming/candidate/" > "$work/plan"
read -r needed bytes < <(awk -F'|' 'NF == 2 && $1 !~ /^h/ {count++; if (substr($1,2,1) == "f") bytes += $2} END {printf "%.0f %.0f\n", count, bytes}' "$work/plan")
remote preflight "$run" "$needed" "$bytes"
rsync "${rsync_options[@]}" "$work/runtime/" "namecheap-staging:$incoming/candidate/"
for file in runtime.sha256 runtime.links build-id; do
  ssh -F "$config" namecheap-staging "cat > '$incoming/$file'" < "$bundle/$file"
done
remote preflight "$run" 0 0
remote activate "$run"
prepared=false
echo 'Staging workflow completed. No production-domain or cPanel configuration changed.'
