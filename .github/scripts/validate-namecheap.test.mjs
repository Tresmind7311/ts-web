import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const yaml = require('yaml');
const bash = process.platform === 'win32' ? 'C:/Program Files/Git/bin/bash.exe' : 'bash';
const scripts = ['build-namecheap.sh', 'package-namecheap.sh', 'deploy-namecheap.sh', 'remote-namecheap.sh'];
const read = file => fs.readFileSync(file, 'utf8');
const shellPath = file => process.platform === 'win32'
    ? file.replace(/^([a-z]):/i, (_match, drive) => `/${drive.toLowerCase()}`).replaceAll('\\', '/')
    : file;

test('workflow YAML has staging-only triggers, permissions, serialization and an explicit enable gate', () => {
    const document = yaml.parseDocument(read('.github/workflows/deploy-namecheap.yml'), { uniqueKeys: true });
    assert.deepEqual(document.errors, []);
    const workflow = document.toJSON();
    assert.deepEqual(workflow.on.push.branches, ['main']);
    assert.ok(workflow.on.workflow_dispatch);
    assert.deepEqual(workflow.permissions, { contents: 'read' });
    assert.equal(workflow.concurrency['cancel-in-progress'], false);
    assert.equal(workflow.concurrency.queue, 'max');
    assert.match(workflow.jobs.deploy.if, /NAMECHEAP_STAGING_DEPLOY_ENABLED == 'true'/);
    assert.equal(workflow.jobs.deploy.environment.url, 'https://ts-preview.peekalo.com/');
    for (const job of Object.values(workflow.jobs)) {
        for (const step of job.steps) if (step.uses) assert.match(step.uses, /^actions\/[a-z-]+@[0-9a-f]{40}$/);
    }
});

test('all deployment shell scripts pass Bash syntax validation', () => {
    for (const script of scripts) {
        const result = spawnSync(bash, ['-n', `.github/scripts/${script}`], { encoding: 'utf8' });
        assert.equal(result.status, 0, result.stderr || result.error?.message || script);
    }
});

test('EL8 preflight leaves SWC selection to Next and retains the webpack build', () => {
    const script = read('.github/scripts/build-namecheap.sh');
    const preflight = script.match(/node - <<'NODE'\n([\s\S]*?)\nNODE/)[1];
    const loaded = [];
    new Function('require', 'console', preflight)(dependency => {
        if (dependency.startsWith('@next/swc')) throw new Error('GLIBC_2.29 not found');
        loaded.push(dependency);
    }, { log() {} });
    assert.deepEqual(loaded, ['@tailwindcss/oxide-linux-x64-gnu', 'lightningcss-linux-x64-gnu', 'sharp']);
    assert.match(script, /npm run build -- --webpack/);
    assert.doesNotMatch(script, /NEXT_DISABLE_SWC_WASM|NEXT_TEST_WASM/);
});

function fixture() {
    fs.mkdirSync('tmp', { recursive: true });
    const root = fs.mkdtempSync(path.resolve('tmp/namecheap-package-'));
    const runtime = path.join(root, 'runtime'), output = path.join(root, 'bundle');
    fs.mkdirSync(output);
    for (const [file, contents] of Object.entries({
        'server.js': 'console.log("fixture");', 'package.json': '{"private":true}',
        '.next/BUILD_ID': 'fixture-build\n', '.next/static/chunk.js': 'fixture static',
        'public/asset with spaces.txt': 'fixture public', 'node_modules/runtime-dependency/index.js': 'module.exports = {};',
    })) {
        fs.mkdirSync(path.dirname(path.join(runtime, file)), { recursive: true });
        fs.writeFileSync(path.join(runtime, file), contents);
    }
    const run = () => spawnSync(bash, ['.github/scripts/package-namecheap.sh', shellPath(runtime), shellPath(output)], { encoding: 'utf8' });
    const cleanup = () => {
        assert.ok(root.startsWith(path.resolve('tmp') + path.sep));
        fs.rmSync(root, { recursive: true, force: true });
    };
    return { root, runtime, output, run, cleanup };
}

test('packaging fixture includes hidden standalone output, public assets and validated checksums', () => {
    const files = fixture();
    try {
        const result = files.run();
        assert.equal(result.status, 0, result.stderr || result.error?.message);
        assert.equal(read(path.join(files.output, 'build-id')), 'fixture-build\n');
        const manifest = read(path.join(files.output, 'runtime.sha256'));
        for (const file of ['./server.js', './.next/static/chunk.js', './public/asset with spaces.txt']) assert.ok(manifest.includes(file));
        const verification = spawnSync(bash, ['-c', 'cd "$1" && sha256sum --check --strict SHA256SUMS && tar -tzf runtime.tar.gz', 'validate', shellPath(files.output)], { encoding: 'utf8' });
        assert.equal(verification.status, 0, verification.stderr);
        assert.match(verification.stdout, /runtime\/\.next\/BUILD_ID/);
        assert.match(verification.stdout, /runtime\/public\/asset with spaces.txt/);
    } finally { files.cleanup(); }
});

test('packaging refuses secret environment files', () => {
    const files = fixture();
    try {
        fs.writeFileSync(path.join(files.runtime, '.env.local'), 'NOT_A_REAL_SECRET=fixture');
        assert.notEqual(files.run().status, 0);
        assert.equal(fs.existsSync(path.join(files.output, 'runtime.tar.gz')), false);
    } finally { files.cleanup(); }
});

test('packaging refuses symlinks escaping the runtime', context => {
    const files = fixture();
    try {
        const outside = path.join(files.root, 'outside.txt');
        fs.writeFileSync(outside, 'fixture');
        try { fs.symlinkSync(outside, path.join(files.runtime, 'escape.txt')); }
        catch (error) {
            if (process.platform === 'win32' && error.code === 'EPERM') { context.skip('Windows native symlink privilege unavailable; Linux CI exercises this case.'); return; }
            throw error;
        }
        assert.notEqual(files.run().status, 0);
    } finally { files.cleanup(); }
});

test('remote code never deletes the active runtime or the existing deployment archive', () => {
    const remote = read('.github/scripts/remote-namecheap.sh');
    assert.doesNotMatch(remote, /rm[^\n]*"\$runtime"/);
    assert.doesNotMatch(remote, /tresmind-deploy\.tar\.gz/);
    assert.match(remote, /mv -T -- "\$runtime" "\$previous"/);
    assert.match(remote, /sha256sum --check --quiet/);
    assert.match(remote, /touch "\$app\/tmp\/restart\.txt"/);
    assert.match(remote, /trap failure ERR EXIT HUP INT TERM/);
});

test('recovery restores both interrupted cutover states and retains the journal on rename failure', () => {
    fs.mkdirSync('tmp', { recursive: true });
    const result = spawnSync(bash, ['-c', `
set -euo pipefail
parent=$(realpath "$1")
test "$parent" = "$(pwd)/tmp"
test_app=$(mktemp -d "$parent/namecheap-recovery.XXXXXXXX")
[[ "$(readlink -f "$test_app")" == "$parent/namecheap-recovery."* ]]
trap 'test "$(readlink -f "$test_app")" = "$test_app" && rm -rf -- "$test_app"' EXIT
source .github/scripts/remote-namecheap.sh recover 101-1
app=$test_app
runtime=$app/runtime
incoming=$app/tmp/ci-$run
candidate=$incoming/candidate
previous=$incoming/previous-runtime
lock=$app/tmp/ci-deploy.lock
transaction=$app/tmp/ci-transaction
cd "$test_app"
mkdir runtime tmp
mkdir tmp/ci-101-1 tmp/ci-deploy.lock
mkdir tmp/ci-101-1/previous-runtime
printf new > "$runtime/server.js"
printf old > "$previous/server.js"
printf '%s\\n' "$run" > "$lock/owner"
printf '%s\\n' "$run" > "$transaction"
mv() { return 1; }
if recover; then exit 1; fi
test -f "$transaction"
test "$(cat "$runtime/server.js")" = new
test "$(cat "$previous/server.js")" = old
unset -f mv
recover
test "$(cat "$runtime/server.js")" = old
test "$(cat "$candidate/server.js")" = new
test ! -e "$transaction"
test -f "$app/tmp/restart.txt"
mv -T "$runtime" "$previous"
printf '%s\\n' "$run" > "$transaction"
recover
test "$(cat "$runtime/server.js")" = old
test ! -e "$transaction"
`, 'validate', shellPath(path.resolve('tmp'))], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout || result.error?.message);
});
