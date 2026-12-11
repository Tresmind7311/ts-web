#!/usr/bin/env bash
set -euo pipefail
umask 077

operation=${1:?operation required}
run=${2:?run ID required}
[[ "$run" =~ ^[0-9]+-[0-9]+$ ]]
app=/home/mavehitv/tresmind-next
runtime=$app/runtime
incoming=$app/tmp/ci-$run
candidate=$incoming/candidate
previous=$incoming/previous-runtime
lock=$app/tmp/ci-deploy.lock
transaction=$app/tmp/ci-transaction
staging=https://ts-preview.peekalo.com

die() { printf '%s\n' "$*" >&2; exit 1; }
owner() {
  test -d "$lock" && test ! -L "$lock" || return 1
  test ! -L "$lock/owner" || return 1
  test "$(cat "$lock/owner")" = "$run"
}
paths() {
  test "$(id -un)" = mavehitv || return 1
  test "$(readlink -f "$app")" = "$app" || return 1
  test "$(readlink -f "$app/tmp")" = "$app/tmp" || return 1
  test ! -L "$incoming" || return 1
  if test -e "$incoming"; then test "$(readlink -f "$incoming")" = "$incoming" || return 1; fi
  test ! -L "$runtime" || return 1
  test ! -L "$transaction" || return 1
  test ! -L "$app/tmp/restart.txt" || return 1
}
recover() {
  owner || return 1
  test -f "$transaction" && test ! -L "$transaction" || return 1
  test "$(cat "$transaction")" = "$run" || return 1
  test ! -L "$previous" || return 1
  if test -d "$previous" && test ! -L "$previous"; then
    if test -e "$runtime"; then
      test ! -e "$candidate" && test ! -L "$candidate" || return 1
      mv -T -- "$runtime" "$candidate" || return 1
    fi
    mv -T -- "$previous" "$runtime" || return 1
    test -f "$runtime/server.js" || return 1
    touch "$app/tmp/restart.txt" || return 1
    echo 'Previous runtime restored; Passenger restart requested.'
  else
    test -f "$runtime/server.js" || return 1
  fi
  rm -- "$transaction"
}
cleanup() {
  owner || return 1
  if test -e "$transaction"; then recover || return 1; fi
  # Never remove a retained recovery tree when its transaction state is uncertain.
  test ! -e "$previous" || die 'Retained runtime requires operator inspection; no cleanup performed.'
  paths || return 1
  if test -d "$incoming"; then rm -rf -- "$incoming" || return 1; fi
  rm -- "$lock/owner" || return 1
  rmdir -- "$lock"
}
# Tests source the recovery functions without executing hosting operations.
if [[ -n "${BASH_SOURCE[0]:-}" && "${BASH_SOURCE[0]}" != "$0" ]]; then return 0; fi
paths
command -v flock >/dev/null || die 'Required hosting tool unavailable: flock'
test ! -L "$app/tmp/ci-deploy.execution.lock"
exec 9> "$app/tmp/ci-deploy.execution.lock"
flock -w 15 9 || die 'A remote operation is still running; retain its state and retry inspection later.'

case "$operation" in
  prepare)
    for tool in bash rsync tar gzip find sort wc awk sha256sum realpath readlink stat du curl cmp grep ln mv rm mkdir rmdir touch sleep id uname getconf cat; do
      command -v "$tool" >/dev/null || die "Required hosting tool unavailable: $tool"
    done
    test "$(uname -m)" = x86_64
    test "$(getconf GNU_LIBC_VERSION)" = 'glibc 2.28'
    test -f "$runtime/server.js"
    test -s "$runtime/.next/BUILD_ID"
    test -d "$runtime/public"
    test -w "$runtime" && test -w "$app/tmp"
    test "$(stat -c %d "$runtime")" = "$(stat -c %d "$app/tmp")"
    test ! -e "$transaction" || die 'Interrupted cutover found. Recover it before deploying.'
    test ! -e "$incoming"
    test -z "$(find "$runtime" -name '.env*' -print -quit)" || die 'Runtime environment files need an explicit preservation plan.'
    while IFS= read -r -d '' link; do
      target=$(readlink "$link")
      [[ "$target" != /* && "$(realpath -m "${link%/*}/$target")" == "$runtime/"* ]] || die 'Existing runtime has an external symlink; its recovery archive would be incomplete.'
    done < <(find "$runtime" -type l -print0)
    for archive in "$app/tmp/ci-rollback.tar.gz" "$app/tmp/ci-rollback.sha256" "$app/tmp/ci-rollback.sha256.new"; do test ! -L "$archive"; done
    mkdir -- "$lock" || die 'Another deployment or recovery lock exists. Do not remove it blindly.'
    printf '%s\n' "$run" > "$lock/owner"
    mkdir -- "$incoming" "$candidate"
    ln -- "$runtime/server.js" "$incoming/link-probe"
    test "$(stat -c %i "$runtime/server.js")" = "$(stat -c %i "$incoming/link-probe")"
    rm -- "$incoming/link-probe"
    ;;
  preflight)
    owner
    needed=${3:?new inode estimate required}
    bytes=${4:?new byte estimate required}
    [[ "$needed" =~ ^[0-9]+$ && "$bytes" =~ ^[0-9]+$ ]]
    # Unique device/inode pairs account for the hard links used by the candidate.
    used=$(find /home/mavehitv -xdev -printf '%D:%i\n' | LC_ALL=C sort -S 16M -u | wc -l)
    (( used + needed + 1032 < 300000 )) || die 'Insufficient inode headroom; active runtime unchanged.'
    backup_bytes=$(du -sb --exclude=.next/cache "$runtime" | awk '{print $1}')
    read -r available_blocks block_size < <(stat -f -c '%a %S' "$app")
    (( available_blocks * block_size > backup_bytes + bytes + 52428800 )) || die 'Insufficient filesystem space for candidate and compressed recovery archive.'
    printf 'Inode preflight: used=%s, planned new=%s, reserve=1032, account limit=300000\n' "$used" "$needed"
    ;;
  activate)
    owner
    failure() {
      status=$?
      trap - ERR EXIT HUP INT TERM
      if test "$status" -eq 0; then status=1; fi
      if test -e "$transaction"; then recover || echo 'Automatic recovery failed; retain all CI files and inspect the transaction.' >&2; fi
      exit "$status"
    }
    trap failure ERR EXIT HUP INT TERM
    test -f "$candidate/server.js"
    test -s "$candidate/.next/BUILD_ID"
    cmp -- "$candidate/.next/BUILD_ID" "$incoming/build-id"
    (cd "$candidate"; sha256sum --check --quiet "$incoming/runtime.sha256")
    find "$candidate" -type l -printf './%P\t%l\n' | LC_ALL=C sort > "$incoming/actual.links"
    cmp -- "$incoming/runtime.links" "$incoming/actual.links"
    # No files are removed from the live runtime. Only the candidate receives rsync writes.
    tar --exclude=runtime/.next/cache -czf "$incoming/previous.tar.gz" -C "$app" runtime
    gzip -t "$incoming/previous.tar.gz"
    tar -tzf "$incoming/previous.tar.gz" > "$incoming/previous.contents"
    grep -Fxq 'runtime/server.js' "$incoming/previous.contents"
    printf '%s\n' "$run" > "$transaction"
    mv -T -- "$runtime" "$previous"
    mv -T -- "$candidate" "$runtime"
    touch "$app/tmp/restart.txt"

    healthy=false
    for attempt in {1..20}; do
      if curl --fail --silent --show-error --connect-timeout 5 --max-time 10 \
           "$staging/__ci_release.txt?ci=$run" -o "$incoming/release.http" 2>/dev/null &&
         cmp -s "$runtime/public/__ci_release.txt" "$incoming/release.http" &&
         curl --fail --silent --show-error --connect-timeout 5 --max-time 10 \
           "$staging/?ci=$run" -o "$incoming/page.http" 2>/dev/null &&
         grep -Fq -- "$(cat "$incoming/build-id")" "$incoming/page.http"; then
        healthy=true
        break
      fi
      sleep 3
    done
    test "$healthy" = true || die 'Staging health checks failed; restoring previous runtime.'

    mv -f -- "$incoming/previous.tar.gz" "$app/tmp/ci-rollback.tar.gz"
    (cd "$app/tmp"; sha256sum ci-rollback.tar.gz > ci-rollback.sha256.new)
    mv -f -- "$app/tmp/ci-rollback.sha256.new" "$app/tmp/ci-rollback.sha256"
    rm -- "$transaction"
    # This is the retired tree, never the active runtime. Shared hard links remain valid.
    paths
    test "$(readlink -f "$previous")" = "$previous"
    rm -rf -- "$previous"
    trap - ERR EXIT HUP INT TERM
    cleanup
    echo 'Staging deployment accepted; one compressed CI recovery archive retained.'
    ;;
  abort)
    if test -d "$lock" && test "$(cat "$lock/owner")" = "$run"; then cleanup; fi
    ;;
  recover)
    recover
    cleanup
    ;;
  *) die 'Unsupported deployment operation.' ;;
esac
