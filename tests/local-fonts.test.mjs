import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const localLoader = require('next/dist/compiled/@next/font/dist/local/loader').default;
const fontkit = require('next/dist/compiled/@next/font/dist/fontkit').default;
const parseFont = fontkit.default || fontkit;
const source = ts.createSourceFile('app/layout.tsx', fs.readFileSync('app/layout.tsx', 'utf8'), ts.ScriptTarget.Latest, true);
const fonts = [];
function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(source) === 'localFont') {
        fonts.push(new Function(`return (${node.arguments[0].getText(source)})`)());
    }
    ts.forEachChild(node, visit);
}
visit(source);

test('local font loader resolves every configured weight offline and preserves variables and styles', async () => {
    assert.equal(source.text.includes("from 'next/font/google'"), false);
    assert.deepEqual(fonts.map(font => font.variable), ['--font-inter', '--font-plus-jakarta-sans', '--font-nunito-sans', '--font-jetbrains']);
    const weights = [['100 900'], ['400', '500', '600', '700', '800'], ['400', '500', '600', '700', '800'], ['400', '500', '600']];
    for (const [index, font] of fonts.entries()) {
        const sources = typeof font.src === 'string' ? [{ path: font.src, weight: font.weight }] : font.src;
        assert.deepEqual(sources.map(item => item.weight), weights[index]);
        assert.equal(font.style, 'normal');
        for (const item of sources) {
            const metadata = parseFont(fs.readFileSync(path.resolve('app', item.path)));
            assert.equal(metadata.italicAngle, 0);
            for (const weight of item.weight.split(' ').map(Number)) {
                assert.ok(weight >= metadata.variationAxes.wght.min && weight <= metadata.variationAxes.wght.max);
            }
        }
        const result = await localLoader({
            functionName: '', variableName: `font${index}`, data: [font],
            resolve: async file => path.resolve('app', file),
            loaderContext: { fs },
            emitFontFile: () => '/_next/static/media/test.ttf',
        });
        assert.equal(result.variable, font.variable);
        assert.equal(result.adjustFontFallback, undefined);
        assert.equal((result.css.match(/font-style: normal;/g) || []).length, sources.length);
        assert.equal((result.css.match(/font-display: swap;/g) || []).length, sources.length);
        for (const weight of weights[index]) assert.ok(result.css.includes(`font-weight: ${weight};`));
    }
});

test('official font files and licenses match their recorded source hashes', () => {
    const provenance = JSON.parse(fs.readFileSync('app/fonts/SOURCES.json', 'utf8'));
    assert.equal(provenance.files.length, 8);
    for (const file of provenance.files) {
        assert.ok(file.source.startsWith(`https://raw.githubusercontent.com/google/fonts/${provenance.revision}/ofl/`));
        const data = fs.readFileSync(file.path);
        assert.equal(createHash('sha256').update(data).digest('hex'), file.sha256);
        if (file.path.endsWith('.ttf')) assert.equal(data.readUInt32BE(0), 0x00010000);
        else assert.match(data.toString(), /SIL OPEN FONT LICENSE/);
    }
});

test('optical defaults and fallback metrics remain explicit', () => {
    const css = fs.readFileSync('app/globals.css', 'utf8');
    assert.match(css, /font-optical-sizing: none/);
    for (const font of fonts) {
        const block = css.match(new RegExp(`@font-face \\{[^}]*font-family: '${font.fallback[0]}';[^}]*\\}`));
        assert.ok(block, font.fallback[0]);
        assert.match(block[0], /src: local\('Arial'\)/);
        assert.match(block[0], /ascent-override:/);
        assert.match(block[0], /descent-override:/);
        assert.match(block[0], /size-adjust:/);
    }
});
