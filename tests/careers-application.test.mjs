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
test('open positions exclude closed roles; test vacancy stays development-only', () => {
    const dependencies = { '@/components/sections/careers/CareersPage': { default: 'CareersPage' } };
    const page = environment => compile('app/careers/page.tsx', dependencies, { process: { env: { NODE_ENV: environment } } }).default();
    const positions = page('development').props.positions;
    assert.equal(positions.length, 1);
    const [position] = positions;
    assert.equal(position.title, 'Senior MERN Stack Developer');
    assert.equal(position.isTest, true);
    assert.equal(position.responsibilities.length, 5);
    assert.equal(position.requirements.length, 5);
    assert.deepEqual(validation.getOpenPositions(positions), positions);
    assert.deepEqual(validation.getOpenPositions([{ ...position, status: 'closed' }]), []);
    assert.deepEqual(validation.getOpenPositions([]), []);
    assert.deepEqual(page('production').props.positions, []);
});
const valid = { ...validation.initialApplication, fullName: 'Ada Lovelace', email: 'ada@example.test', phone: '+1 555 0100', location: 'London' };
const resume = () => new File(['%PDF-1.7 example'], 'resume.pdf', { type: 'application/pdf' });

test('four steps preserve exact order; required fields, email, position and consent reject omissions', () => {
    assert.deepEqual(validation.applicationSteps, ['Personal Information', 'Career Information', 'Application Documents', 'Review & Submit']);
    assert.equal(Object.keys(validation.validateApplicationStep(0, validation.initialApplication, '', null, false)).length, 4);
    assert.ok(validation.validateApplicationStep(0, { ...valid, email: 'invalid' }, '', null, false).email);
    assert.ok(validation.validateApplicationStep(0, { ...valid, fullName: '   ' }, '', null, false).fullName);
    assert.ok(validation.validateApplicationStep(1, valid, '', null, false).position);
    assert.ok(validation.validateApplicationStep(2, valid, 'Custom Platform Engineer', null, false).resume);
    assert.ok(validation.validateApplicationStep(3, valid, 'Custom Platform Engineer', resume(), false).consent);
    assert.deepEqual(validation.validateApplicationStep(3, valid, 'Custom Platform Engineer', resume(), true), {});
});

test('position accepts custom names and rejects whitespace on career and review steps', () => {
    for (const step of [1, 3]) {
        for (const position of ['', '   ', '\t\n']) {
            assert.equal(validation.validateApplicationStep(step, valid, position, resume(), true).position, 'Enter the position you are applying for.');
        }
        assert.deepEqual(validation.validateApplicationStep(step, valid, 'Custom Platform Engineer', resume(), true), {});
    }
});

test('file metadata rejects wrong extension/MIME, empty and oversized resumes; accepts boundary and supported types', () => {
    assert.equal(validation.MAX_RESUME_BYTES, 10_000_000);
    for (const [extension, type] of Object.entries(validation.resumeTypes)) {
        assert.equal(validation.resumeTypeError({ name: `resume.${extension.toUpperCase()}`, type, size: 1 }), '');
    }
    for (const file of [
        { name: 'resume.exe', type: '', size: 1 }, { name: 'resume.pdf.exe', type: 'application/pdf', size: 1 },
        { name: 'constructor', type: '', size: 1 }, { name: 'resume.docx', type: 'application/pdf', size: 1 },
        { name: 'resume.pdf', type: 'application/pdf', size: 0 }, { name: 'resume.pdf', type: '', size: validation.MAX_RESUME_BYTES + 1 },
    ]) assert.ok(validation.resumeTypeError(file));
    assert.equal(validation.resumeTypeError({ name: 'resume.pdf', type: '', size: validation.MAX_RESUME_BYTES }), '');
    assert.equal(validation.resumeTypeError({ name: 'resume.pdf', type: '', size: 9_999_999 }), '');
    assert.equal(validation.resumeTypeError({ name: 'resume.pdf', type: '', size: 10_000_001 }), 'Choose a resume no larger than 10 MB.');
});

test('new fields remain optional; provided URLs require HTTP or HTTPS on career and review steps', () => {
    for (const step of [1, 3]) {
        const check = values => validation.validateApplicationStep(step, values, 'Custom Platform Engineer', resume(), true);
        assert.deepEqual(check(valid), {});
        for (const key of ['linkedInProfile', 'portfolioLink']) {
            for (const value of ['', '   ', 'https://example.test/profile', 'http://example.test/work?project=1']) {
                assert.deepEqual(check({ ...valid, [key]: value }), {});
            }
            for (const value of ['invalid', '/relative', 'ftp://example.test', 'javascript:alert(1)', 'https://']) {
                assert.equal(check({ ...valid, [key]: value })[key], 'Enter a valid HTTP or HTTPS URL.');
            }
        }
    }
});

// Source-level React fixture: retains hook state and invokes rendered handlers without a browser or DOM renderer.
function formHarness({ reduced = false, effects = false } = {}) {
    const states = [], refs = [], effectSlots = [], pending = [], calls = [], observers = [];
    let stateIndex = 0, refIndex = 0, effectIndex = 0, position = '', tree, handle;
    const fakeNode = { focus: () => calls.push('focus'), click: () => calls.push('browse'), value: '', getBoundingClientRect: () => ({ top: 240 }) };
    const shell = { querySelector: () => ({ ...fakeNode, querySelector: () => fakeNode }) };
    const react = {
        useImperativeHandle: (_ref, create) => { handle = create(); },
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
    }, {
        IntersectionObserver: Observer, ResizeObserver: Observer,
        document: { querySelector: () => ({ getBoundingClientRect: () => ({ height: 88 }) }) },
        window: { scrollY: 100, matchMedia: () => ({ matches: reduced }), scrollTo: options => calls.push(['scrollTo', options]) },
        requestAnimationFrame: callback => { callback(); return 1; }, cancelAnimationFrame: () => calls.push('cancel'),
    });
    function render() {
        stateIndex = 0; refIndex = 0; effectIndex = 0;
        tree = formModule.default({ position, onPositionChange: value => { position = value; } });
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
    return { render, find, input, enter, next, step, calls, observers, goToStart: () => { handle.goToStart(); render(); }, unmount: () => effectSlots.forEach(slot => slot.cleanup?.()) };
}

test('application navigation returns to first step, retains values, repeats, and respects reduced motion', () => {
    for (const reduced of [false, true]) {
        const form = formHarness({ reduced });
        for (const [key, value] of Object.entries(valid)) form.enter(key, value);
        form.next();
        form.enter('position', 'Senior MERN Stack Developer');
        form.goToStart(); form.goToStart();
        assert.equal(form.step(), 0);
        assert.equal(form.input('fullName').props.value, valid.fullName);
        assert.equal(form.input('position').props.value, 'Senior MERN Stack Developer');
        assert.deepEqual(form.calls.filter(call => call[0] === 'scrollTo'), Array(2).fill(['scrollTo', { top: 252, behavior: reduced ? 'instant' : 'smooth' }]));
        assert.ok(form.find(node => node.props?.id === 'application-title-0'));
    }
});

test('Careers CTAs share first-step target and handler; vacancy prefills before navigation', () => {
    const calls = [];
    let refIndex = 0;
    const token = new Proxy(() => {}, { get: (_target, key) => key === Symbol.toPrimitive ? () => '#071463' : token });
    const page = compile('components/sections/careers/CareersPage.tsx', {
        react: { useRef: () => ({ current: refIndex++ === 1 ? { goToStart: () => calls.push('navigate') } : null }), useState: () => ['', value => calls.push(value)] },
        './ApplicationForm': { default: 'ApplicationForm', APPLICATION_TARGET: 'application-title-0' },
        './useCareersAnimations': { __esModule: true, default() {} }, '@/lib/careers/application': validation,
        '@/lib/gsap': { ScrollTrigger: { refresh: () => calls.push('refresh') } },
        '@/components/common/Heading': { default: 'Heading' }, '@/theme/theme': { tokens: token },
        '@/components/common/Button': { PrimaryButton: 'PrimaryButton', SecondaryButton: 'SecondaryButton' },
        '@mui/material/styles': { styled: tag => () => tag, alpha: () => '#071463' },
    });
    const nodes = node => !node || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
    const tree = nodes(page.default({ positions: [] }));
    assert.equal(tree.find(node => node.props?.href === '#open-positions').props.children, 'Check Hiring Status');
    assert.equal(nodes(page.default({ positions: [{ status: 'open' }] })).find(node => node.props?.href === '#open-positions').props.children, 'Explore Open Positions');
    const section = tree.find(node => node.type === page.OpenPositionsSection);
    const event = { button: 0, preventDefault: () => calls.push('preventDefault') };
    const vacancy = compile('app/careers/page.tsx', { '@/components/sections/careers/CareersPage': { default: 'CareersPage' } }, { process: { env: { NODE_ENV: 'development' } } }).default().props.positions;
    const listing = nodes(page.OpenPositionsSection({ positions: vacancy, onNavigate: section.props.onNavigate }));
    const submit = listing.find(node => node.props?.children === 'Submit Your CV');
    const apply = listing.find(node => node.props?.children === 'Apply Now');
    assert.equal(submit.props.href, '#application-title-0');
    assert.equal(apply.props.href, submit.props.href);
    assert.equal(tree.find(node => node.props?.children === 'Submit Your CV').props.onClick, submit.props.onClick);
    apply.props.onClick(event);
    assert.deepEqual(calls, ['preventDefault', 'Senior MERN Stack Developer', 'navigate']);
    calls.length = 0;
    submit.props.onClick(event); submit.props.onClick(event);
    assert.deepEqual(calls, ['preventDefault', 'navigate', 'preventDefault', 'navigate']);
    assert.ok(listing.some(node => node.type === 'details'));
    listing.find(node => node.type === 'details').props.onToggle();
    assert.equal(calls.at(-1), 'refresh');
    assert.equal(nodes(page.OpenPositionsSection({ positions: vacancy.map(position => ({ ...position, status: 'closed' })), onNavigate() {} })).some(node => node.props?.['data-careers-job'] !== undefined), false);
});

test('step gates reject missing fields; navigation and review edits retain values and resume', () => {
    const form = formHarness();
    assert.equal(form.input('position').type, 'input');
    assert.equal(form.input('position').props.type, 'text');
    assert.equal(form.input('position').props.required, true);
    assert.equal(form.input('position').props.placeholder, 'Enter the position you are applying for');
    assert.equal(form.input('position').props.value, '');
    form.next(); assert.equal(form.step(), 0); assert.equal(form.input('fullName').props['aria-invalid'], true);
    for (const [key, value] of Object.entries(valid)) form.enter(key, value);
    form.next(); assert.equal(form.step(), 1);
    form.next(); assert.equal(form.step(), 1);
    form.enter('position', '   '); form.next(); assert.equal(form.step(), 1);
    assert.equal(form.input('position').props['aria-invalid'], true);
    form.enter('position', 'Custom Platform Engineer'); assert.equal(form.input('position').props['aria-invalid'], false); form.enter('currentSalary', '100'); form.next(); assert.equal(form.step(), 2);
    const file = resume(); form.input('resume').props.onChange({ currentTarget: { files: [file] } }); form.render(); form.next(); assert.equal(form.step(), 3);
    assert.ok(form.find(node => node.type === 'dd' && node.props.children === 'Custom Platform Engineer'));
    form.find(node => node.props?.['aria-label'] === 'Edit Position Applied For').props.onClick(); form.render();
    assert.equal(form.step(), 1); assert.equal(form.input('position').props.value, 'Custom Platform Engineer');
    form.enter('position', 'Research Engineer'); form.next(); form.next();
    assert.ok(form.find(node => node.type === 'dd' && node.props.children === 'Research Engineer'));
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

test('optional fields appear in review, edit correct steps, retain values, and start empty on a fresh form', () => {
    const form = formHarness();
    const optional = { qualification: 'BS Computer Science', currentDesignation: 'Engineer', linkedInProfile: 'https://www.linkedin.com/in/example', portfolioLink: 'http://example.test/work' };
    for (const [key, value] of Object.entries({ ...valid, ...optional })) form.enter(key, value);
    assert.equal(form.input('qualification').props.placeholder, 'Enter your qualification');
    for (const key of Object.keys(optional)) assert.ok(!form.input(key).props.required);
    for (const key of ['linkedInProfile', 'portfolioLink']) assert.equal(form.input(key).props.type, 'url');
    form.enter('position', 'Custom Platform Engineer');
    form.input('resume').props.onChange({ currentTarget: { files: [resume()] } }); form.render();
    form.next(); form.next(); form.next(); assert.equal(form.step(), 3);
    for (const [key, label, step] of [['qualification', 'Qualification', 0], ['currentDesignation', 'Current Designation', 1], ['linkedInProfile', 'LinkedIn Profile', 1], ['portfolioLink', 'Portfolio Link', 1]]) {
        assert.ok(form.find(node => node.type === 'dd' && node.props.children === optional[key]));
        form.find(node => node.props?.['aria-label'] === `Edit ${label}`).props.onClick(); form.render();
        assert.equal(form.step(), step); assert.equal(form.input(key).props.value, optional[key]);
        while (form.step() < 3) form.next();
    }
    const fresh = formHarness();
    for (const key of Object.keys(optional)) assert.equal(fresh.input(key).props.value, '');
});

test('selection and drop enforce identical decimal 10 MB boundaries and exact visible guidance', () => {
    for (const method of ['selection', 'drop']) {
        const form = formHarness();
        assert.equal(form.find(node => node.props?.id === 'career-resume-formats').props.children, 'PDF, DOC, DOCX · Maximum 10 MB');
        for (const size of [9_999_999, 10_000_000, 10_000_001]) {
            const file = { name: 'resume.pdf', type: 'application/pdf', size };
            if (method === 'selection') form.input('resume').props.onChange({ currentTarget: { files: [file] } });
            else form.find(node => Boolean(node.props?.onDrop)).props.onDrop({ preventDefault() {}, dataTransfer: { files: [file] } });
            form.render();
            assert.equal(form.find(node => node.props?.id === 'career-resume-error').props.children, size > 10_000_000 ? 'Choose a resume no larger than 10 MB.' : undefined);
        }
    }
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
