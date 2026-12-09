import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const root = process.cwd();

function compile(file, dependencies = {}, globals = {}) {
    const code = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    }).outputText;
    const exports = {};
    const resolve = name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name);
    new Function('exports', 'require', ...Object.keys(globals), code)(exports, resolve, ...Object.values(globals));
    return exports;
}

const validation = compile('lib/careers/application.ts');
const valid = { fullName: 'Ada Lovelace', email: 'ada@example.test', phone: '+1 555 0100', location: 'London', currentSalary: '', expectedSalary: '' };
const resume = () => new File(['%PDF-1.7 example'], 'resume.pdf', { type: 'application/pdf' });

test('four steps preserve exact order; required fields, email, position and consent reject omissions', () => {
    assert.deepEqual(validation.applicationSteps, ['Personal Information', 'Career Information', 'Application Documents', 'Review & Submit']);
    assert.equal(Object.keys(validation.validateApplicationStep(0, validation.initialApplication, '', null, false)).length, 4);
    assert.ok(validation.validateApplicationStep(0, { ...valid, email: 'invalid' }, '', null, false).email);
    assert.ok(validation.validateApplicationStep(0, { ...valid, fullName: '   ' }, '', null, false).fullName);
    assert.ok(validation.validateApplicationStep(1, valid, '', null, false).position);
    assert.ok(validation.validateApplicationStep(2, valid, 'general', null, false).resume);
    assert.ok(validation.validateApplicationStep(3, valid, 'general', resume(), false).consent);
    assert.deepEqual(validation.validateApplicationStep(3, valid, 'general', resume(), true), {});
});

test('file metadata rejects wrong extension/MIME, empty and oversized resumes; accepts boundary and supported types', () => {
    for (const [extension, type] of Object.entries(validation.resumeTypes)) {
        assert.equal(validation.resumeTypeError({ name: `resume.${extension.toUpperCase()}`, type, size: 1 }), '');
    }
    for (const file of [
        { name: 'resume.exe', type: '', size: 1 }, { name: 'resume.pdf.exe', type: 'application/pdf', size: 1 },
        { name: 'constructor', type: '', size: 1 }, { name: 'resume.docx', type: 'application/pdf', size: 1 },
        { name: 'resume.pdf', type: 'application/pdf', size: 0 }, { name: 'resume.pdf', type: '', size: validation.MAX_RESUME_BYTES + 1 },
    ]) assert.ok(validation.resumeTypeError(file));
    assert.equal(validation.resumeTypeError({ name: 'resume.pdf', type: '', size: validation.MAX_RESUME_BYTES }), '');
});

// Source-level React fixture: retains hook state and invokes rendered handlers without a browser or DOM renderer.
function formHarness({ reduced = false, effects = false } = {}) {
    const states = [], refs = [], effectSlots = [], pending = [], calls = [], observers = [];
    let stateIndex = 0, refIndex = 0, effectIndex = 0, positionId = '', tree;
    const fakeNode = { focus: () => calls.push('focus'), click: () => calls.push('browse'), value: '' };
    const shell = { querySelector: () => ({ ...fakeNode, querySelector: () => fakeNode }) };
    const react = {
        useState(initial) {
            const index = stateIndex++;
            if (!(index in states)) states[index] = initial;
            return [states[index], next => { states[index] = typeof next === 'function' ? next(states[index]) : next; }];
        },
        useRef(initial) {
            const index = refIndex++;
            return refs[index] ??= { current: index === 0 ? shell : index === 1 ? fakeNode : initial };
        },
        useSyncExternalStore: () => true,
        useEffect(callback, dependencies) {
            const index = effectIndex++, previous = effectSlots[index];
            if (!previous || dependencies.some((value, i) => value !== previous.dependencies[i])) {
                pending.push(() => { previous?.cleanup?.(); effectSlots[index] = { dependencies, cleanup: callback() }; });
            }
        },
    };
    const gsap = {
        matchMedia: () => {
            const cleanups = [];
            return {
                add(query, callback) {
                    if (typeof query === 'string' && reduced) return;
                    const cleanup = callback({ conditions: { reduced, motion: !reduced } });
                    if (cleanup) cleanups.push(cleanup);
                },
                revert() { calls.push('revert'); cleanups.forEach(cleanup => cleanup()); },
            };
        },
        to: (_target, options) => { calls.push(['to', options]); return { play() {}, pause() {} }; },
        fromTo: (_target, _from, options) => calls.push(['fromTo', options]),
    };
    class Observer {
        constructor(callback) { this.callback = callback; observers.push(this); }
        observe() {}
        disconnect() { calls.push('disconnect'); }
    }
    const token = new Proxy(() => {}, { get: (_target, key) => key === Symbol.toPrimitive ? () => '#071463' : token });
    const formModule = compile('components/sections/careers/ApplicationForm.tsx', {
        react, '@/lib/gsap': { gsap, ScrollTrigger: { refresh: () => calls.push('refresh') } },
        '@/lib/careers/application': validation, '@/theme/theme': { tokens: token },
        '@/components/common/Button': { PrimaryButton: 'button', SecondaryButton: 'button' },
        '@mui/material/styles': { styled: tag => () => tag, alpha: () => '#071463' },
    }, { IntersectionObserver: Observer, ResizeObserver: Observer, requestAnimationFrame: callback => { callback(); return 1; }, cancelAnimationFrame: () => calls.push('cancel') });
    function render() {
        stateIndex = 0; refIndex = 0; effectIndex = 0;
        tree = formModule.default({ positions: [], positionId, onPositionChange: id => { positionId = id; } });
        if (effects) pending.splice(0).forEach(callback => callback()); else pending.length = 0;
        return tree;
    }
    function nodes(node) {
        if (!node || typeof node !== 'object') return [];
        if (Array.isArray(node)) return node.flatMap(nodes);
        return [node, ...nodes(node.props?.children)];
    }
    const find = predicate => { const node = nodes(tree).find(predicate); assert.ok(node, 'rendered node exists'); return node; };
    const input = id => find(node => node.props?.id === `career-${id}`);
    const enter = (key, value) => { input(key).props.onChange({ target: { value } }); render(); };
    const next = () => { find(node => node.type === 'form').props.onSubmit({ preventDefault() {} }); render(); };
    const step = () => Number(find(node => node.props?.['data-application-panel'] !== undefined && !node.props.hidden).props['data-application-panel']);
    render();
    return { render, find, input, enter, next, step, calls, observers, unmount: () => effectSlots.forEach(slot => slot.cleanup?.()) };
}

test('step gates reject missing fields; navigation and review edits retain values and resume', () => {
    const form = formHarness();
    form.next(); assert.equal(form.step(), 0); assert.equal(form.input('fullName').props['aria-invalid'], true);
    for (const [key, value] of Object.entries(valid)) form.enter(key, value);
    form.next(); assert.equal(form.step(), 1);
    form.next(); assert.equal(form.step(), 1);
    form.enter('position', 'general'); form.enter('currentSalary', '100'); form.next(); assert.equal(form.step(), 2);
    const file = resume(); form.input('resume').props.onChange({ currentTarget: { files: [file] } }); form.render(); form.next(); assert.equal(form.step(), 3);
    form.find(node => node.props?.['aria-label'] === 'Edit Full Name').props.onClick(); form.render(); assert.equal(form.step(), 0);
    assert.equal(form.input('fullName').props.value, valid.fullName);
    form.next(); assert.equal(form.input('currentSalary').props.value, '100'); form.next(); form.next(); assert.equal(form.step(), 3);
    assert.ok(form.find(node => node.type === 'span' && node.props.children === file.name));
    assert.equal(form.find(node => node.type === 'button' && node.props.children === 'Submit Application').props.disabled, true);
});

test('uploader supports drop, replace, remove and multiple-file rejection', () => {
    const form = formHarness();
    const drop = files => { form.find(node => Boolean(node.props?.onDrop)).props.onDrop({ preventDefault() {}, dataTransfer: { files } }); form.render(); };
    drop([resume(), resume()]); assert.ok(form.find(node => node.props?.id === 'career-resume-error').props.children);
    drop([resume()]);
    form.find(node => node.type === 'button' && node.props.children === 'Replace file').props.onClick(); assert.ok(form.calls.includes('browse'));
    form.find(node => node.type === 'button' && node.props.children === 'Remove file').props.onClick(); form.render();
    assert.ok(!form.find(node => node.props?.id === 'career-resume-error').props.children);
});

test('motion uses scoped cleanup; reduced motion skips entrance/decorative tweens; resize refreshes only after height changes', () => {
    const motion = formHarness({ effects: true });
    assert.ok(motion.calls.some(call => Array.isArray(call) && call[0] === 'fromTo'));
    motion.observers[1].callback([{ contentRect: { height: 500 } }]);
    assert.ok(!motion.calls.includes('refresh'));
    motion.observers[1].callback([{ contentRect: { height: 520 } }]); assert.ok(motion.calls.includes('refresh'));
    motion.unmount(); assert.equal(motion.calls.filter(call => call === 'revert').length, 2); assert.equal(motion.calls.filter(call => call === 'disconnect').length, 2);
    const reduced = formHarness({ effects: true, reduced: true });
    assert.ok(!reduced.calls.some(call => Array.isArray(call) && call[0] === 'fromTo'));
    assert.ok(reduced.calls.filter(Array.isArray).every(call => call[1].duration === 0)); reduced.unmount();
});

test('live submission remains blocked; no endpoint, persistent candidate storage or client SMTP configuration', () => {
    const source = fs.readFileSync(path.join(root, 'components/sections/careers/ApplicationForm.tsx'), 'utf8');
    assert.doesNotMatch(source, /fetch\(|localStorage|sessionStorage|process\.env|\bsx=|\bstyle=/);
    assert.match(source, /Application submission is currently unavailable/);
});

test('unchanged normal forms resolve configured recipient and handle provider acceptance/failure with mocks', async () => {
    const to = 'hello@tresmind.com';
    for (const outcome of ['accepted', 'rejected', 'throw']) {
        const sent = [];
        const smtp = compile('lib/contact/smtp.ts', {
            'server-only': {}, nodemailer: { createTransport: () => ({
                async sendMail(message) { sent.push(message); if (outcome === 'throw') throw new Error('mock failure'); return { accepted: outcome === 'accepted' ? [to] : [] }; }, close() {},
            }) },
        }, { process: { env: { SMTP_HOST: 'smtp.example.test', SMTP_PORT: '465', SMTP_SECURE: 'true', SMTP_USER: 'test', SMTP_PASSWORD: 'test', CONTACT_EMAIL_FROM: 'sender@example.test', CONTACT_EMAIL_TO: to } }, console: { error() {} } });
        const actions = compile('app/contact/actions.ts', { '@/lib/contact/smtp': smtp, '@/lib/contact/validate': compile('lib/contact/validate.ts') });
        for (const handler of [actions.submitContactForm, actions.submitFooterForm]) {
            const data = new FormData();
            for (const [key, value] of Object.entries({ website: '', name: 'Ada', email: 'ada@example.test', phone: '', subject: 'Project', message: 'A test enquiry.', to: 'attacker@example.test' })) data.set(key, value);
            const result = await handler({ status: 'idle', message: '' }, data);
            assert.equal(result.status, outcome === 'accepted' ? 'success' : 'error');
        }
        assert.equal(sent.length, 2); assert.ok(sent.every(message => message.to === to && !message.attachments));
    }
});
