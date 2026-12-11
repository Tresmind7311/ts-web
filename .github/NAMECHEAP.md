# Namecheap staging CI/CD

This workflow targets only `https://ts-preview.peekalo.com/` and the existing
`/home/mavehitv/tresmind-next/runtime` application. It does not change Passenger
configuration, the document root, DNS, SMTP variables, or the GitHub Pages setup.
The staging document root `/home/mavehitv/ts-preview.peekalo.com` is never written.
The pre-existing `tresmind-deploy.tar.gz` archive is never modified or deleted.

## Before enabling deployments

1. Review and publish the intended application changes and this CI implementation
   to `main` yourself. Local uncommitted files are not part of Actions checkouts.
2. Verify the five existing repository secrets: `NAMECHEAP_SSH_KEY`,
   `NAMECHEAP_SSH_HOST`, `NAMECHEAP_SSH_USER`, `NAMECHEAP_SSH_PORT`, and
   `NAMECHEAP_SSH_KNOWN_HOSTS`. Host/user/port must match
   `premium295.web-hosting.com`, `mavehitv`, and `21098` exactly. The known-hosts
   secret must contain an independently verified entry for
   `[premium295.web-hosting.com]:21098`; the workflow never runs `ssh-keyscan` or
   accepts an unverified key. Use an unencrypted deployment key restricted to this
   repository/account as far as the host supports, and do not reuse personal keys.
3. Create/configure the GitHub environment `namecheap-staging`, restrict deployments
   to `main`, and apply any required approval policy. Protect `main` and review CI
   changes: code on this branch can use deployment credentials.
4. Confirm these hosting prerequisites without changing existing sites:
   - GNU Bash, rsync, tar/gzip, find/sort, coreutils, curl, flock, and same-filesystem hard
     links/renames are available to the SSH user. Scripts test these before staging.
   - The application and `tmp` are real, writable directories, not symlinks. Runtime
     code/assets are immutable except disposable `.next/cache`; no `.env*` files or
     persistent user uploads live in the runtime. SMTP remains in cPanel's existing
     environment. A discovered runtime `.env*` blocks deployment rather than losing it.
     Runtime symlinks must be relative and resolve inside the runtime, so the
     recovery archive is self-contained. External links block deployment.
   - Confirm the 300,000 account inode limit and that unique inodes beneath
     `/home/mavehitv` cover this account's charged file usage. The SSH scan is not a
     cPanel/CloudLinux quota API and cannot count charged files outside that tree.
     Do not enable deployment if that accounting assumption is false or unverified.
   - Confirm account **disk quota** headroom for changed files plus a compressed
     complete previous runtime, alongside the existing archive and any earlier CI
     backup. Filesystem free-space checks do not prove account disk-quota headroom.
   - Staging HTTPS routes to this application, exposes its public files, and allows
     an unauthenticated GET of `/` and `/__ci_release.txt`. Redirects are not followed.
     The latter file contains only a source revision/recovery identifier.
5. Run the workflow with the deployment gate absent first. The EL8 build job must
   succeed. Inspect its results; this implementation has not been run on Actions.
6. Only after those prerequisites are confirmed, set repository variable
   `NAMECHEAP_STAGING_DEPLOY_ENABLED=true`. Dispatch `operation: deploy` from `main`
   and inspect the first real deployment, logs, resource usage, and staging site.
   Subsequent pushes to `main` build and deploy automatically. Remove/set the
   variable to `false` to disable future deployment jobs without disabling builds.

## Build and package

Actions builds inside an immutable-digest Rocky Linux 8 x86_64 container, verifies
glibc 2.28/SSE4.2, and installs the official checksummed Node.js 22.24.0 distribution
and npm 10.9.9. `npm ci` includes optional native dependencies; Sharp, Tailwind
Oxide, and Lightning CSS must actually load. Next.js selects SWC itself and can
download its matching WASM fallback when native SWC cannot load on glibc 2.28.
The build therefore needs npm registry access for that fallback. Native SWC is not
a prerequisite, and Turbopack is not used. TypeScript, ESLint, existing test files, `npm run build -- --webpack`,
and a standalone HTTP/build-ID check run before artifact upload. No build runs on
Namecheap, and no SMTP secrets are given to the build job.

The one-day Actions artifact contains `runtime.tar.gz`, regular-file SHA-256
inventory, symlink inventory, build ID, and their SHA-256 checksums. Its runtime is:

```text
runtime/
  server.js
  package.json
  node_modules/         # traced Linux runtime dependencies, not full development tree
  .next/               # complete standalone server output
    BUILD_ID
    server/
    static/            # explicitly copied from the same build
  public/              # explicitly copied, plus __ci_release.txt
```

Environment files, build caches, development dependencies not traced by Next, and
the source checkout are not deployment inputs. SSH uses strict pinned host keys;
checksums validate the artifact again after download and every regular candidate
file before cutover. Symlinks must match the build inventory and remain inside the
runtime. The application startup path remains `runtime/server.js`.

## Low-inode cutover and recovery

One workflow runs at a time without canceling an active deployment. `queue: max`
retains up to 100 pending workflow runs under GitHub's documented queue rules;
ordering beyond GitHub's queue guarantees is not promised. A remote owned lock
also blocks overlapping runs. Never bypass it during a manual deployment.
An execution `flock` serializes remote phases and recovery, so cleanup cannot race
a still-running activation after an SSH connection drops. Its small lock file is
retained; an unavailable/busy lock fails closed.

`rsync --link-dest` builds an empty temporary candidate beneath the application
`tmp` directory. It shares unchanged regular-file inodes with the active runtime;
only changed files, directories, and unlinked symlinks need new inodes. Checksum
comparison ignores timestamps so a fresh checkout does not force full duplication.
No rsync writes or deletes target the active runtime. Dry-run estimates and a fresh
unique-inode scan must leave at least 1,032 inodes below the fixed 300,000 limit.
If a large change does not fit, deployment stops. It never frees unrelated files
or removes the existing deployment archive to make space. Other sites can still
consume account resources concurrently; the reserve is not a quota reservation.

Before cutover, the previous runtime is archived (excluding disposable cache),
gzip-checked, and kept available. A transaction marker precedes two same-filesystem
renames. After the complete candidate becomes `runtime`, Passenger is restarted
only by touching the existing `tmp/restart.txt`. HTTPS checks require the new
release marker and the expected Next.js build ID in the root response. This is a
smoke check, not browser, mail-delivery, or full application acceptance.

Failed health checks, ordinary command failures, or catchable disconnect signals
restore the previous directory and request another Passenger restart. There can
be a brief outage during the rename/restart window; this is not a zero-downtime
deployment. On success, the retired hard-linked tree is removed and exactly one
CI-owned compressed backup remains as `tmp/ci-rollback.tar.gz` plus its checksum.
Only that CI-owned backup is rotated. Cleanup failure after acceptance does not
roll back to a partially removed tree and requires inspection.

For a later regression, dispatch `operation: rollback` on `main` while the gate is
enabled. It downloads and verifies the CI backup, reconstructs it on the Actions
runner, and uses the same hard-link candidate, headroom checks, cutover, restart,
and health checks. It does not extract a second full runtime on hosting. The runtime
being replaced becomes the next recovery archive. No prior CI backup exists before
the first successful CI deployment; missing/invalid backup stops rollback safely.

If a runner is force-killed or hosting becomes unreachable, a lock or
`tmp/ci-transaction` may remain. Do not remove it or start another deployment.
Inspect the recorded `RUN_ID-RUN_ATTEMPT`, then run the reviewed recovery script
from a trusted checkout using the same verified SSH identity/host-key configuration:

```bash
ssh -F /path/to/verified-ssh-config namecheap-staging \
  'bash -s -- recover RUN_ID-RUN_ATTEMPT' < .github/scripts/remote-namecheap.sh
```

`recover` restores an interrupted cutover and cleans only that run's temporary
files. If prepare/upload failed without a transaction, use `abort` instead.
Uncertain directory state is retained for operator inspection; do not blindly
delete `runtime`, the retained runtime, the lock, or either deployment archive.
No rollback can run while SSH is unavailable. Verify staging after recovery.

References: [rsync hard-link destinations](https://download.samba.org/pub/rsync/rsync.1),
[GitHub workflow concurrency and queues](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency).
Actions artifact storage must accommodate these image-heavy archives and their
one-day retention across multiple pushes; no build/dependency cache is uploaded.
