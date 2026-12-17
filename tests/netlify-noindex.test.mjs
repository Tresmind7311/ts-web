import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../next.config.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const configModule = { exports: {} };
new Function('module', 'exports', 'require', compiled)(configModule, configModule.exports, () => {
  throw new Error('Unexpected runtime import in next.config.ts');
});

test('noindex header matches only the Netlify hostname across all paths', async () => {
  const [rule] = await configModule.exports.default.headers();
  assert.equal(rule.source, '/:path*');
  assert.deepEqual(rule.headers, [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]);
  assert.deepEqual(rule.has, [{ type: 'host', value: 'tresmind\\.netlify\\.app' }]);
  const hostPattern = new RegExp(`^(?:${rule.has[0].value})$`);
  assert.equal(hostPattern.test('tresmind.netlify.app'), true);
  for (const host of ['tresmind.com', 'ts-preview.peekalo.com', 'other.netlify.app', 'evil-tresmind.netlify.app']) {
    assert.equal(hostPattern.test(host), false, host);
  }
});
