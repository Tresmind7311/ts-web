import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createRequire } from 'node:module';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const read = file => fs.readFileSync(file, 'utf8');
const token = new Proxy(() => {}, { get: (_target, key) => key === Symbol.toPrimitive ? () => '#071463' : token });
const css = new Proxy({}, { get: (_target, key) => String(key) });
const styles = { styled: tag => () => tag, alpha: () => '#071463', keyframes: () => '' };

function load(file, dependencies = {}, globals = {}) {
    const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
    // CommonJS fixtures must preserve ES module import hoisting, including late imports.
    const statements = [...source.statements.filter(ts.isImportDeclaration), ...source.statements.filter(statement => !ts.isImportDeclaration(statement))];
    const code = ts.transpileModule(statements.map(statement => statement.getFullText(source)).join('\n'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    }).outputText;
    const exports = {};
    const resolve = name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name);
    new Function('exports', 'require', ...Object.keys(globals), code)(exports, resolve, ...Object.values(globals));
    return exports;
}

const common = {
    '@mui/material/styles': styles,
    '@/theme/theme': { __esModule: true, default: token, tokens: token },
    '@/components/common/Button': { PrimaryButton: 'button', SecondaryButton: 'button' },
    '@/lib/frameUtils': { generateFrameUrls: () => [] },
    '@/data/home-sections': load('data/home-sections.ts'),
};
const nodes = node => !node || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];

test('Hero exit makes overlay inert; reverse scroll restores focusability; listeners clean up', () => {
    const effects = [], listeners = new Map();
    let top = 0, refIndex = 0;
    const container = { offsetHeight: 3000, getBoundingClientRect: () => ({ top, bottom: top + 3000 }) };
    const frame = { style: {} }, overlay = { style: {} }, indicator = { style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1, height: 1 }) };
    const refs = [container, frame, overlay, indicator, false];
    const componentModule = load('components/sections/home/HeroSection.tsx', {
        ...common, react: { useRef: () => ({ current: refs[refIndex++] }), useEffect: callback => effects.push(callback) },
        '@/components/canvas/ImageSequenceCanvas': { default: 'canvas' },
        '@/lib/gsap': { ScrollTrigger: { addEventListener() {}, removeEventListener() {} } },
    }, {
        document: { getElementById: () => null, elementFromPoint: () => null },
        window: { innerHeight: 1000, addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name), dispatchEvent() {} },
        CustomEvent: class {},
    });
    componentModule.default();
    const cleanup = effects[0]();
    assert.equal(overlay.inert, false);
    top = -800; listeners.get('scroll')();
    assert.equal(overlay.inert, true);
    assert.equal(overlay.style.pointerEvents, 'none');
    top = 0; listeners.get('scroll')();
    assert.equal(overlay.inert, false);
    cleanup(); assert.equal(listeners.size, 0);
});

test('footer stays visible without motion, finishes on focus, reverts listeners, and recovers from setup failure', () => {
    for (const mode of ['normal', 'reduced', 'failure']) {
        const effects = [], listeners = new Map(), tweens = [];
        const slots = Array.from({ length: 8 }, () => ({ style: {} }));
        const section = { addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name) };
        let refIndex = 0, reverted = 0, finished = 0;
        const mediaCleanups = [];
        const media = {
            add(_query, callback) { if (mode !== 'reduced') { const cleanup = callback(); if (cleanup) mediaCleanups.push(cleanup); } },
            revert() { reverted++; mediaCleanups.splice(0).forEach(fn => fn()); },
        };
        const componentModule = load('components/layout/FooterVideoSection.tsx', {
            ...common, '../common/Button': { PrimaryButton: 'button' },
            '@/app/contact/actions': { submitFooterForm() {} },
            react: { useRef: () => ({ current: refIndex++ === 0 ? section : slots }), useEffect: callback => effects.push(callback), useActionState: () => [{ status: 'idle' }, () => {}, false] },
            '@/lib/gsap': { gsap: {
                matchMedia: () => media,
                timeline: () => ({ fromTo(_slots, from, to) {
                    if (mode === 'failure') { slots[0].style.opacity = '0'; throw new Error('mock animation failure'); }
                    tweens.push({ from, to }); return { progress: value => { finished = value; } };
                } }),
            } },
        });
        componentModule.default(); const cleanup = effects[0]();
        if (mode === 'normal') {
            assert.equal(tweens[0].from.y, 40);
            assert.equal(tweens[0].to.stagger, 0.3);
            listeners.get('focusin')(); assert.equal(finished, 1);
        } else assert.equal(tweens.length, 0);
        if (mode === 'failure') assert.equal(slots[0].style.opacity, '');
        cleanup(); assert.ok(reverted); assert.equal(listeners.size, 0);
    }
    const source = read('components/layout/FooterVideoSection.tsx');
    const slotStyle = source.slice(source.indexOf("const AnimSlot ="), source.indexOf("const Eyebrow ="));
    assert.doesNotMatch(slotStyle, /opacity: 0|translateY/);
});

test('deferred content renders supplied fallback before observers or chunks run', () => {
    const effects = [];
    let requests = 0;
    const componentModule = load('components/sections/home/DeferredHomeSections.tsx', {
        react: { useRef: value => ({ current: value === null ? {} : value }), useState: initial => [initial, () => {}], useEffect: fn => effects.push(fn), useLayoutEffect() {} },
        '@/lib/gsap': {}, './ClientLogosSection': { default: 'logos' }, './DeferredHomeSections.module.css': { __esModule: true, default: css },
    }, { window: { clearTimeout() {} } });
    const tree = componentModule.DeferredSection({ loader: async () => { requests++; throw new Error('chunk unavailable'); }, reserveClassName: 'reserve', anchorId: 'lab', fallback: 'Essential content' });
    assert.equal(tree.props.children, 'Essential content');
    assert.equal(tree.props.id, 'lab');
    effects[0]()(); assert.equal(requests, 0);
    const all = nodes(componentModule.default({ fallbacks: ['stats', 'lab', 'animation', 'services', 'testimonials', 'globe'] }));
    assert.deepEqual(all.filter(node => node.type === componentModule.DeferredSection).map(node => node.props.fallback), ['stats', 'lab', 'animation', 'services', 'testimonials', 'globe']);
});

test('server fallbacks render essential copy and approved links without animation modules', () => {
    const componentModule = load('components/sections/home/HomeSectionFallback.tsx', {
        'server-only': {}, './DeferredHomeSections.module.css': { __esModule: true, default: css },
        '@/data/projects': { approvedProjects: [{ slug: 'approved-project', title: 'Approved project' }] },
        '@/data/services': { serviceList: [{ slug: 'web-development', hero: { title: 'Web development' } }] },
        '@/data/testimonials/home': { homeTestimonials: [{ id: 1, name: 'Exact Name', quote: 'Exact quote' }] },
        '@/data/home-sections': common['@/data/home-sections'],
    });
    const html = section => renderToStaticMarkup(componentModule.default({ section }));
    assert.match(html('lab'), /href="\/projects\/approved-project"/);
    assert.match(html('services'), /href="\/services\/web-development"/);
    assert.match(html('stats'), /1500\+ Projects Delivered/);
    assert.match(html('testimonials'), /Exact quote<cite>Exact Name/);
    assert.match(html('globe'), /href="#contact"/);
    assert.match(html('animation'), /UI\/UX Design/);
    assert.match(html('testimonials'), /data-lenis-prevent/);
});

test('frame loader reserves demand capacity, pauses offscreen prefetch, retries failures, and cleans up', () => {
    const effects = [], refs = [], images = [], observers = [], timers = [];
    const Image = class { constructor() { images.push(this); } set src(value) { this.url = value; } };
    const Observer = class {
        constructor(callback) { this.callback = callback; observers.push(this); }
        observe() {} disconnect() { this.disconnected = true; }
    };
    const frames = Array.from({ length: 20 }, (_, index) => `frame-${index}`);
    const componentModule = load('components/canvas/ImageSequenceCanvas.tsx', {
        react: { useRef: initial => { const ref = { current: initial }; refs.push(ref); return ref; }, useState: () => [false, () => {}], useEffect: callback => effects.push(callback) },
        '@/lib/gsap': {},
    }, { Image, IntersectionObserver: Observer, window: { innerHeight: 1000, innerWidth: 1200, setTimeout: fn => { timers.push(fn); return timers.length; }, clearTimeout() {} } });
    componentModule.default({ desktopFrames: frames, containerRef: { current: {} } });
    const cleanup = effects.find(callback => callback.toString().includes('priorityQueue'))();
    assert.equal(images.length, 3);
    images.slice().forEach(img => img.onload());
    observers[0].callback([{ isIntersecting: true }]);
    assert.equal(images.filter(img => img.onload).length, 6);
    const request = refs.find(ref => typeof ref.current === 'function').current;
    request(15);
    assert.equal(images.filter(img => img.onload).length, 8);
    assert.ok(images.some(img => img.url === 'frame-15'));
    observers[0].callback([{ isIntersecting: false }]);
    images.filter(img => img.onload).forEach(img => img.onload());
    // Demand may finish its third neighbour; drain it before checking speculative work.
    images.filter(img => img.onload).forEach(img => img.onload());
    const pausedCount = images.length;
    assert.equal(images.filter(img => img.onload).length, 0);
    observers[0].callback([{ isIntersecting: true }]);
    assert.ok(images.length > pausedCount);
    const failed = images.find(img => img.onload); failed.onerror();
    assert.ok(!refs.find(ref => Array.isArray(ref.current)).current.includes(failed));
    assert.ok(timers.length);
    timers[0]();
    images.find(img => img.onload).onload();
    assert.ok(images.filter(img => img.url === failed.url).length >= 2);
    cleanup();
    assert.ok(observers[0].disconnected);
    assert.ok(images.every(img => !img.onload && !img.onerror));
});

test('reduced-motion paths and locked constants remain explicit', () => {
    const stats = read('components/sections/home/StatsSection.tsx');
    const carousel = read('components/sections/home/Animationsection.tsx');
    const lab = read('components/sections/home/Labsection.tsx');
    assert.match(stats, /const SCROLL_HEIGHT = '600vh'/);
    assert.match(stats, /const FRAME_COUNT = 238/); assert.match(stats, /MOBILE_FRAME_COUNT = 154/);
    const hero = read('components/sections/home/HeroSection.tsx');
    assert.match(hero, /const FRAME_COUNT = 197/); assert.match(hero, /MOBILE_FRAME_COUNT = 180/);
    for (const source of [stats, lab, carousel]) {
        assert.match(source, /prefers-reduced-motion: no-preference/);
        assert.match(source, /prefers-reduced-motion: reduce/);
        assert.match(source, /media\.revert\(\)/);
    }
    assert.match(stats, /staticWhenReduced/);
    assert.match(carousel, /styled\('button'\)/);
    assert.match(carousel, /type="button" aria-label=\{`Select/);
    assert.match(carousel, /SCROLL_PER_STEP = 760/);
    assert.match(lab, /scrub: 1/); assert.match(lab, /refreshPriority: 31/);
    assert.match(read('components/common/Heading.tsx'), /wordSpacing: '5px'/);
    assert.doesNotMatch(read('next.config.ts'), /ignoreBuildErrors/);
});

test('Stats reduced branch shows final counters without scroll handlers; normal branch cleans up', () => {
    for (const reduced of [false, true]) {
        const effects = [], refs = [], listeners = new Set(), cleanups = [];
        const element = () => ({ style: { removeProperty() {} }, textContent: '', offsetHeight: 6000, getBoundingClientRect: () => ({ top: 0, bottom: 6000 }) });
        let reverted = false;
        const componentModule = load('components/sections/home/StatsSection.tsx', {
            ...common, '@/components/canvas/ImageSequenceCanvas': { default: 'canvas' },
            react: { useRef: () => { const ref = { current: element() }; refs.push(ref); return ref; }, useEffect: fn => effects.push(fn) },
            '@/lib/gsap': { gsap: { matchMedia: () => ({
                add(query, fn) { if (query.includes('no-preference') !== reduced) { const cleanup = fn(); if (cleanup) cleanups.push(cleanup); } },
                revert() { reverted = true; cleanups.forEach(fn => fn()); },
            }) } },
        }, { window: { innerHeight: 1000, addEventListener: name => listeners.add(name), removeEventListener: name => listeners.delete(name) } });
        componentModule.default(); const cleanup = effects[0]();
        if (reduced) {
            assert.deepEqual(refs.slice(7).map(ref => ref.current.textContent), ['90', '1500', '15']);
            assert.equal(listeners.size, 0);
        } else assert.equal(listeners.size, 2);
        cleanup(); assert.equal(listeners.size, 0); assert.equal(reverted, true);
    }
});

test('Lab reduced branch exposes CTA without creating a pin; normal branch cleans its pin listener', () => {
    for (const reduced of [false, true]) {
        const effects = [], cleanups = [], listeners = new Set();
        let pins = 0, index = 0;
        const element = () => ({ tabIndex: -1, scrollWidth: 2000, getBoundingClientRect: () => ({ left: 0, right: 100 }), addEventListener: name => listeners.add(name), removeEventListener: name => listeners.delete(name) });
        const refs = [element(), element(), element(), element()];
        const componentModule = load('components/sections/home/Labsection.tsx', {
            ...common, '@/data/projects': { approvedProjects: [] },
            react: { useRef: () => ({ current: refs[index++] }), useEffect: fn => effects.push(fn) },
            '@/lib/gsap': { gsap: { to: () => ({ progress() {} }), matchMedia: () => ({
                add(query, fn) { if (query.includes('no-preference') !== reduced) { const cleanup = fn(); if (cleanup) cleanups.push(cleanup); } },
                revert() { cleanups.forEach(fn => fn()); },
            }) }, ScrollTrigger: { create: () => { pins++; return {}; } } },
        }, { window: { innerWidth: 1000 }, document: { activeElement: null } });
        componentModule.default(); const cleanup = effects[0]();
        assert.equal(pins, reduced ? 0 : 1); assert.equal(refs[3].tabIndex, 0);
        cleanup(); assert.equal(listeners.size, 0);
    }
});

test('carousel selection renders native buttons and retains normal pointer scroll target', () => {
    for (const reduced of [false, true]) {
        const calls = [];
        let index = 0;
        const refs = [{ getBoundingClientRect: () => ({ top: 200 }) }, {}, {}, [], null, -1];
        const componentModule = load('components/sections/home/Animationsection.tsx', {
            ...common, '@/lib/gsap': {},
            react: { useRef: () => ({ current: refs[index++] }), useEffect() {}, useCallback: fn => fn },
        }, { window: { scrollY: 100, matchMedia: () => ({ matches: reduced }), scrollTo: options => calls.push(options) } });
        const buttons = nodes(componentModule.default()).filter(node => node.type === 'button');
        assert.equal(buttons.length, common['@/data/home-sections'].REEL_CARDS.length);
        assert.equal(buttons[1].props.type, 'button');
        assert.match(buttons[1].props['aria-label'], /^Select /);
        buttons[1].props.onClick();
        assert.deepEqual(calls, reduced ? [] : [{ top: 1060, behavior: 'smooth' }]);
    }
});

test('failed chunks retain fallback; successful replacement waits for focus to leave fallback', async () => {
    for (const fails of [false, true]) {
        const effects = [], listeners = new Map(), updates = [];
        let intersect;
        const Observer = class { constructor(callback) { intersect = callback; } observe() {} disconnect() {} };
        const slot = { contains: target => Boolean(target), addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name) };
        const componentModule = load('components/sections/home/DeferredHomeSections.tsx', {
            react: { useRef: value => ({ current: value === null ? slot : value }), useState: initial => [initial, next => updates.push(next)], useEffect: fn => effects.push(fn), useLayoutEffect() {} },
            '@/lib/gsap': {}, './ClientLogosSection': { default: 'logos' }, './DeferredHomeSections.module.css': { __esModule: true, default: css },
        }, { IntersectionObserver: Observer, window: { IntersectionObserver: Observer, setTimeout: () => 1, clearTimeout() {} }, document: { activeElement: {} }, Node: class {}, console: { error() {} } });
        componentModule.DeferredSection({ loader: async () => { if (fails) throw new Error('chunk failure'); return () => null; }, fallback: 'content' });
        const cleanup = effects[0]();
        intersect([{ isIntersecting: true }]);
        await Promise.resolve(); await Promise.resolve();
        assert.equal(updates.length, 0);
        if (!fails) { listeners.get('focusout')({ relatedTarget: null }); assert.equal(updates.length, 1); }
        cleanup(); assert.equal(listeners.size, 0);
    }
});


test('Navbar marks exactly the matching route family on desktop and mobile', () => {
    for (const [pathname, expected] of [
        ['/', '/'], ['/services', '/services'], ['/services/web-development', '/services'],
        ['/services/web-development/ecommerce', '/services'], ['/portfolio', '/portfolio'],
        ['/projects/transparent', '/portfolio'], ['/about', '/about'], ['/careers', '/careers'],
        ['/contact', '/contact'], ['/services-unrelated', null], ['/privacy-policy', null],
    ]) {
        const navbar = load('components/layout/Navbar.tsx', {
            ...common,
            react: { useState: initial => [initial, () => {}], useEffect() {}, useCallback: fn => fn, useRef: value => ({ current: value }) },
            'next/navigation': { usePathname: () => pathname },
            '@/data/services/menu': load('data/services/menu.ts'),
        });
        const current = nodes(navbar.default()).filter(node => node.props?.['aria-current']);
        assert.deepEqual(current.map(node => node.props.href), expected ? [expected, expected] : [], pathname);
    }
});

test('Heading preserves iOS casing without changing surrounding uppercase styling or content', () => {
    const heading = load('components/common/Heading.tsx', common);
    const tree = heading.default({ children: 'Native iOS app development' });
    const children = tree.props.children;
    assert.equal(children[0], 'Native ');
    assert.equal(children[1].type, 'span');
    assert.equal(children[1].props.children, 'iOS');
    assert.equal(children[2], ' app development');
    assert.equal(heading.default({ children: 'Other heading' }).props.children, 'Other heading');
});
