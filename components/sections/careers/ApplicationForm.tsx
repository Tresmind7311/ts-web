'use client';

import { useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore, type FormEvent, type Ref } from 'react';
import { alpha, styled } from '@mui/material/styles';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import CheckIcon from '@mui/icons-material/Check';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { applicationSteps, initialApplication, resumeTypeError, validateApplicationStep, type ApplicationValues, type ApplicationErrors } from '@/lib/careers/application';

export type { CareerPosition } from '@/lib/careers/application';
export { resumeTypeError } from '@/lib/careers/application';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { tokens } from '@/theme/theme';

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const stepIcons = [PersonOutlineIcon, WorkOutlineIcon, UploadFileOutlinedIcon, FactCheckOutlinedIcon];

const Form = styled('form')(({ theme }) => ({
    minWidth: 0,
    padding: 'clamp(24px, 3vw, 44px)',
    border: `1px solid ${alpha(tokens.color.uv800, 0.12)}`,
    borderRadius: tokens.radius.xl,
    backgroundColor: tokens.color.neutral0,
    boxShadow: tokens.shadow.sm,
    [theme.breakpoints.down('sm')]: { padding: tokens.space[5] },
}));
const Controls = styled('fieldset')({ border: 0, padding: 0, margin: 0, minWidth: 0 });
const Fields = styled('div')(({ theme }) => ({
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: tokens.space[5],
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
}));
const Field = styled('label')({ display: 'grid', gap: tokens.space[2], minWidth: 0, fontFamily: tokens.font.body, fontSize: 14, color: tokens.color.ink900 });
const inputStyles = {
    width: '100%', minWidth: 0, minHeight: 48, padding: '12px 14px', boxSizing: 'border-box',
    border: `1px solid ${alpha(tokens.color.uv800, 0.22)}`, borderRadius: tokens.radius.md,
    color: tokens.color.ink900, backgroundColor: tokens.color.neutral0, fontFamily: tokens.font.body, fontSize: 16,
    '&::placeholder': { color: tokens.color.neutral600, opacity: 1 },
    '&:focus-visible': { outline: `2px solid ${tokens.color.uv500}`, outlineOffset: 2 },
} as const;
const Input = styled('input')(inputStyles);
const DropZone = styled('div')({
    position: 'relative', padding: tokens.space[6], textAlign: 'center',
    border: `1px dashed ${alpha(tokens.color.uv500, 0.5)}`, borderRadius: tokens.radius.lg,
    backgroundColor: alpha(tokens.color.uv300, 0.035),
    '&:focus-within': { outline: `2px solid ${tokens.color.uv500}`, outlineOffset: 3 },
});
const BrowseLabel = styled('label')({
    display: 'grid', justifyItems: 'center', gap: tokens.space[3], cursor: 'pointer',
    fontFamily: tokens.font.body, fontSize: 14, lineHeight: 1.6, color: tokens.color.neutral700,
    '& svg': { width: 32, height: 32, color: tokens.color.uv500 },
    '& strong': { color: tokens.color.uv800, fontWeight: 600 },
});
const FileInput = styled('input')({
    position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
    overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', border: 0,
});
const SelectedFile = styled('div')({
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
    gap: tokens.space[3], marginTop: tokens.space[4], fontFamily: tokens.font.body, fontSize: 14,
    '& span': { overflowWrap: 'anywhere', minWidth: 0 },
});
const RemoveButton = styled(SecondaryButton)({ minHeight: 40, padding: '8px 14px', fontSize: 14 });
const ErrorText = styled('p')({ margin: '12px 0 0', color: tokens.color.uv800, fontFamily: tokens.font.body, fontSize: 14, lineHeight: 1.5 });
const Consent = styled('label')({
    display: 'flex', alignItems: 'flex-start', gap: tokens.space[3], marginTop: tokens.space[8],
    color: tokens.color.neutral700, fontFamily: tokens.font.body, fontSize: 14, lineHeight: 1.6,
    '& input': { width: 20, height: 20, marginTop: 2, flexShrink: 0, accentColor: tokens.color.uv500 },
    '& input:focus-visible': { outline: `2px solid ${tokens.color.uv500}`, outlineOffset: 3 },
});
const Notice = styled('p')({ margin: '20px 0 0', color: tokens.color.neutral700, fontFamily: tokens.font.body, fontSize: 14, lineHeight: 1.6 });

const ApplicationShell = styled('div')(({ theme }) => ({
    display: 'grid', gridTemplateColumns: 'minmax(240px, .38fr) minmax(0, 1fr)',
    borderRadius: tokens.radius.xl, border: `1px solid ${tokens.color.borderSubtle}`,
    overflow: 'hidden', backgroundColor: tokens.color.neutral0, boxShadow: tokens.shadow.sm,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr' },
}));
const Navigator = styled('nav')(({ theme }) => ({
    position: 'relative', overflow: 'hidden', padding: 'clamp(24px, 4vw, 48px)',
    color: tokens.color.neutral0,
    background: `linear-gradient(155deg, ${tokens.color.uv800} 20%, ${tokens.color.uv500} 180%)`,
    [theme.breakpoints.down('md')]: { padding: tokens.space[6] },
}));
const Orbit = styled('span')({
    position: 'absolute', pointerEvents: 'none', width: 300, height: 300, bottom: -180, right: -120,
    border: `1px solid ${alpha(tokens.color.neutral0, 0.2)}`, borderRadius: '38%',
    '&::before': { content: '""', position: 'absolute', inset: 24, border: 'inherit', borderRadius: 'inherit' },
    '&::after': { content: '""', position: 'absolute', inset: 48, border: 'inherit', borderRadius: 'inherit' },
});
const ProgressHeading = styled('p')({ position: 'relative', fontFamily: tokens.font.display, margin: '0 0 24px', fontSize: 22, fontWeight: 600 });
const StepList = styled('ol')(({ theme }) => ({
    position: 'relative', display: 'grid', gap: tokens.space[6], listStyle: 'none', padding: 0, margin: 0,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: tokens.space[2] },
}));
const StepButton = styled('button')(({ theme }) => ({
    display: 'flex', alignItems: 'center', width: '100%', gap: tokens.space[4], minHeight: 64,
    border: 0, padding: '8px 0', textAlign: 'left', cursor: 'pointer', background: 'transparent',
    color: alpha(tokens.color.neutral0, 0.85), fontFamily: tokens.font.body, fontSize: 14, lineHeight: 1.5,
    '& strong': { fontFamily: tokens.font.display, fontSize: 30, fontWeight: 500, lineHeight: 1 },
    '& svg': { width: 18, height: 18, flexShrink: 0 },
    '&[aria-current="step"]': { color: tokens.color.neutral0 },
    '&[aria-current="step"] strong': { textDecoration: 'underline', textUnderlineOffset: 8, textDecorationThickness: 2 },
    '&:hover': { color: tokens.color.neutral0 },
    '&:focus-visible': { outline: `2px solid ${tokens.color.neutral0}`, outlineOffset: 4, borderRadius: 4 },
    '&:disabled': { cursor: 'default' },
    [theme.breakpoints.down('md')]: {
        flexDirection: 'column', alignItems: 'flex-start', gap: tokens.space[2], fontSize: 12,
        '& strong': { fontSize: 24 }, '& svg': { display: 'none' },
    },
}));
const ProgressTrack = styled('div')({ height: 2, marginTop: 28, backgroundColor: alpha(tokens.color.neutral0, 0.2), overflow: 'hidden' });
const ProgressFill = styled('div')({ height: '100%', backgroundColor: tokens.color.neutral0, transformOrigin: 'left', transform: 'scaleX(.25)' });
const WizardForm = styled(Form)({ border: 0, borderRadius: 0, boxShadow: 'none', padding: 'clamp(24px, 4vw, 56px)' });
const Panel = styled('section')(({ theme }) => ({
    minHeight: 380, '&[hidden]': { display: 'none' },
    [theme.breakpoints.down('sm')]: { minHeight: 420 },
}));
const PanelHeading = styled('h3')({
    margin: '0 0 32px', display: 'flex', alignItems: 'center', gap: tokens.space[4],
    fontFamily: tokens.font.display, fontSize: 'clamp(24px, 3vw, 32px)', lineHeight: 1.25, fontWeight: 600, color: tokens.color.uv800,
    '& span': { fontFamily: tokens.font.mono, fontSize: 14, color: tokens.color.uv800 },
    '&:focus': { outline: 'none' },
});
const StepControls = styled('div')({ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: tokens.space[4], marginTop: tokens.space[8], '& button': { minHeight: 48 } });
const FieldError = styled('span')({ color: tokens.color.uv800, fontSize: 13, lineHeight: 1.5 });
const ActiveInput = styled(Input)({
    transition: 'border-color 180ms, box-shadow 180ms',
    '&:focus': { borderColor: tokens.color.uv500, boxShadow: `0 0 0 3px ${alpha(tokens.color.uv500, 0.1)}` },
    '&[aria-invalid="true"]': { borderColor: tokens.color.uv800, borderStyle: 'dashed' },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
});
const InteractiveDropZone = styled(DropZone)({
    minHeight: 190, display: 'grid', alignContent: 'center',
    transition: 'background-color 180ms, border-color 180ms',
    '&[data-dragging="true"]': { borderColor: tokens.color.uv500, backgroundColor: alpha(tokens.color.uv300, 0.12) },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
});
const FileDetails = styled('div')({ display: 'grid', gap: tokens.space[2], minWidth: 0, '& small': { color: tokens.color.neutral700 } });
const FileActions = styled('div')({ display: 'flex', gap: tokens.space[3], flexWrap: 'wrap' });
const ReviewList = styled('dl')(({ theme }) => ({
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: tokens.space[5], margin: 0,
    '& div': { minWidth: 0 }, '& dt': { fontFamily: tokens.font.body, color: tokens.color.neutral700, fontSize: 13 },
    '& dd': { margin: '6px 0 0', overflowWrap: 'anywhere', fontFamily: tokens.font.body, color: tokens.color.ink900, fontSize: 16 },
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
}));
const EditButton = styled('button')({
    display: 'inline-block', marginTop: 8, padding: '4px 0', border: 0, background: 'none',
    color: tokens.color.uv800, fontFamily: tokens.font.body, fontSize: 13, textDecoration: 'underline', cursor: 'pointer',
    '&:focus-visible': { outline: `2px solid ${tokens.color.uv500}`, outlineOffset: 3 },
});

export const APPLICATION_TARGET = 'application-title-0';
export interface ApplicationFormHandle { goToStart: () => void }

export default function ApplicationForm({ position, onPositionChange, ref }: {
    position: string; onPositionChange: (position: string) => void; ref?: Ref<ApplicationFormHandle>;
}) {
    const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
    const shellRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const hasNavigated = useRef(false);
    const focusError = useRef<string | null>(null);
    const [step, setStep] = useState(0);
    const [values, setValues] = useState(initialApplication);
    const [resume, setResume] = useState<File | null>(null);
    const [consent, setConsent] = useState(false);
    const [errors, setErrors] = useState<ApplicationErrors>({});
    const [dragging, setDragging] = useState(false);
    const navigationFrame = useRef(0);

    useImperativeHandle(ref, () => ({
        goToStart() {
            setStep(0);
            cancelAnimationFrame(navigationFrame.current);
            navigationFrame.current = requestAnimationFrame(() => {
                const heading = shellRef.current?.querySelector<HTMLElement>(`#${APPLICATION_TARGET}`);
                if (!heading) return;
                heading.focus({ preventScroll: true });
                const headerHeight = document.querySelector('header[role="banner"]')?.getBoundingClientRect().height ?? 0;
                window.scrollTo({
                    top: window.scrollY + heading.getBoundingClientRect().top - headerHeight,
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                });
            });
        },
    }), []);
    useEffect(() => () => cancelAnimationFrame(navigationFrame.current), []);

    useEffect(() => {
        const shell = shellRef.current;
        if (!shell) return;
        const media = gsap.matchMedia();
        media.add('(prefers-reduced-motion: no-preference)', () => {
            const orbit = shell.querySelector('[data-application-orbit]');
            const motion = gsap.to(orbit, { rotation: 60, duration: 12, repeat: 1, yoyo: true, ease: 'sine.inOut', paused: true });
            const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) motion.play(); else motion.pause(); }));
            observer.observe(shell);
            return () => observer.disconnect();
        }, shell);
        return () => media.revert();
    }, []);

    useEffect(() => {
        const shell = shellRef.current;
        if (!shell) return;
        let height = 0;
        let frame = 0;
        const observer = new ResizeObserver(entries => {
            const next = entries[0].contentRect.height;
            if (height && next !== height) {
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(() => ScrollTrigger.refresh());
            }
            height = next;
        });
        observer.observe(shell);
        return () => { observer.disconnect(); cancelAnimationFrame(frame); };
    }, []);

    useEffect(() => {
        const shell = shellRef.current;
        if (!shell) return;
        const panel = shell.querySelector<HTMLElement>(`[data-application-panel="${step}"]`);
        const media = gsap.matchMedia();
        media.add({ motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' }, context => {
            const reduced = context.conditions?.reduced;
            gsap.to(shell.querySelector('[data-application-progress]'), { scaleX: (step + 1) / 4, duration: reduced ? 0 : 0.35, ease: 'power2.out' });
            if (!reduced) gsap.fromTo(panel, { y: 10, opacity: 0.5 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' });
        }, shell);
        if (hasNavigated.current) panel?.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
        return () => media.revert();
    }, [step]);

    useEffect(() => {
        if (!focusError.current) return;
        shellRef.current?.querySelector<HTMLElement>(`#career-${focusError.current}`)?.focus();
        focusError.current = null;
    }, [errors, step]);

    const update = (key: keyof ApplicationValues, value: string) => {
        setValues(previous => ({ ...previous, [key]: value }));
        setErrors(previous => ({ ...previous, [key]: undefined }));
    };
    const navigate = (next: number) => {
        if (next > step) {
            for (let index = 0; index < next; index++) {
                const issues = validateApplicationStep(index, values, position, resume, consent);
                if (Object.keys(issues).length) {
                    focusError.current = Object.keys(issues)[0];
                    setErrors(issues); setStep(index); return;
                }
            }
        }
        hasNavigated.current = true;
        setErrors({}); setStep(next);
    };
    const selectResume = (files: FileList | null) => {
        if (!files?.length) return;
        const file = files[0];
        const error = files.length > 1 ? 'Choose one resume file.' : resumeTypeError(file);
        setErrors(previous => ({ ...previous, resume: error || undefined }));
        setResume(error ? null : file);
        if (inputRef.current) inputRef.current.value = '';
    };
    const removeResume = () => {
        setResume(null); setErrors(previous => ({ ...previous, resume: undefined }));
        inputRef.current?.focus();
    };
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (step < 3) { navigate(step + 1); return; }
        // Live delivery stays blocked until provider capacity and shared abuse protection are verified.
        const issues = validateApplicationStep(3, values, position, resume, consent);
        setErrors(issues);
    };
    const field = (key: keyof ApplicationValues, label: string, placeholder: string, options: { type?: string; autoComplete?: string; maxLength: number; required?: boolean }) => <Field key={key}>
        {label}<ActiveInput id={`career-${key}`} name={key} value={values[key]} onChange={event => update(key, event.target.value)} placeholder={placeholder} {...options} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `career-${key}-error` : undefined} />
        {errors[key] && <FieldError id={`career-${key}-error`}>{errors[key]}</FieldError>}
    </Field>;
    const summary = [
        ['Full Name', values.fullName, 0], ['Email Address', values.email, 0], ['Phone Number', values.phone, 0], ['Current Location', values.location, 0],
        ['Qualification', values.qualification || 'Not provided', 0],
        ['Current Designation', values.currentDesignation || 'Not provided', 1], ['LinkedIn Profile', values.linkedInProfile || 'Not provided', 1], ['Portfolio Link', values.portfolioLink || 'Not provided', 1],
        ['Position Applied For', position, 1],
        ['Current Salary', values.currentSalary || 'Not provided', 1], ['Expected Salary', values.expectedSalary || 'Not provided', 1], ['Upload Resume', resume?.name ?? '', 2],
    ] as const;

    return <ApplicationShell ref={shellRef} data-careers-form-group>
        <Navigator aria-label="Application progress"><Orbit aria-hidden="true" data-application-orbit /><ProgressHeading>Apply Now</ProgressHeading>
            <StepList>{applicationSteps.map((label, index) => {
                const Icon = stepIcons[index];
                return <li key={label}><StepButton type="button" disabled={!ready} onClick={() => navigate(index)} aria-current={index === step ? 'step' : undefined} aria-controls={`application-panel-${index}`}><strong>0{index + 1}</strong><span>{label}</span>{index < step ? <CheckIcon aria-hidden="true" /> : <Icon aria-hidden="true" />}</StepButton></li>;
            })}</StepList>
            <ProgressTrack role="progressbar" aria-label="Application step" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step + 1} aria-valuetext={applicationSteps[step]}><ProgressFill data-application-progress /></ProgressTrack>
        </Navigator>
        <WizardForm onSubmit={submit} noValidate aria-label="Careers application" aria-describedby="application-availability">
            <Controls disabled={!ready}>
                <Panel id="application-panel-0" data-application-panel="0" hidden={step !== 0} aria-labelledby="application-title-0">
                    <PanelHeading id={APPLICATION_TARGET} tabIndex={-1}><span>01</span>Personal Information</PanelHeading>
                    <Fields>{field('fullName', 'Full Name *', 'Enter your full name', { autoComplete: 'name', required: true, maxLength: 120 })}{field('email', 'Email Address *', 'Enter your email address', { type: 'email', autoComplete: 'email', required: true, maxLength: 254 })}{field('phone', 'Phone Number *', 'Enter your phone number', { type: 'tel', autoComplete: 'tel', required: true, maxLength: 40 })}{field('location', 'Current Location *', 'Enter your location', { autoComplete: 'address-level2', required: true, maxLength: 160 })}{field('qualification', 'Qualification', 'Enter your qualification', { type: 'text', maxLength: 160 })}</Fields>
                </Panel>
                <Panel id="application-panel-1" data-application-panel="1" hidden={step !== 1} aria-labelledby="application-title-1">
                    <PanelHeading id="application-title-1" tabIndex={-1}><span>02</span>Career Information</PanelHeading>
                    <Fields><Field>Position Applied For *<ActiveInput type="text" placeholder="Enter the position you are applying for" id="career-position" name="position" value={position} onChange={event => { onPositionChange(event.target.value); setErrors(previous => ({ ...previous, position: undefined })); }} required aria-invalid={Boolean(errors.position)} aria-describedby={errors.position ? 'career-position-error' : undefined} />{errors.position && <FieldError id="career-position-error">{errors.position}</FieldError>}</Field>{field('currentDesignation', 'Current Designation', 'Enter your current designation', { type: 'text', maxLength: 160 })}{field('linkedInProfile', 'LinkedIn Profile', 'Enter your LinkedIn profile URL', { type: 'url', maxLength: 2048 })}{field('portfolioLink', 'Portfolio Link', 'Enter your portfolio URL', { type: 'url', maxLength: 2048 })}{field('currentSalary', 'Current Salary', 'Enter your current salary', { maxLength: 100 })}{field('expectedSalary', 'Expected Salary', 'Enter your expected salary', { maxLength: 100 })}</Fields>
                </Panel>
                <Panel id="application-panel-2" data-application-panel="2" hidden={step !== 2} aria-labelledby="application-title-2">
                    <PanelHeading id="application-title-2" tabIndex={-1}><span>03</span>Application Documents</PanelHeading>
                    <InteractiveDropZone data-dragging={dragging} onDragOver={event => { event.preventDefault(); if (ready) setDragging(true); }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={event => { event.preventDefault(); setDragging(false); if (ready) selectResume(event.dataTransfer.files); }}>
                        <BrowseLabel htmlFor="career-resume"><UploadFileOutlinedIcon aria-hidden="true" /><strong>Upload Resume *</strong><span>Drag and drop your resume here or click to browse</span><span id="career-resume-formats">PDF, DOC, DOCX · Maximum 10 MB</span></BrowseLabel>
                        <FileInput id="career-resume" ref={inputRef} type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" aria-required="true" aria-invalid={Boolean(errors.resume)} aria-describedby="career-resume-formats career-resume-error" onChange={event => selectResume(event.currentTarget.files)} />
                    </InteractiveDropZone>
                    <div aria-live="polite">{resume && <SelectedFile><FileDetails><span>{resume.name}</span><small>{resume.name.split('.').pop()?.toUpperCase()} · {(resume.size / 1024).toFixed(1)} KiB</small></FileDetails><FileActions><RemoveButton type="button" onClick={() => inputRef.current?.click()}>Replace file</RemoveButton><RemoveButton type="button" onClick={removeResume}>Remove file</RemoveButton></FileActions></SelectedFile>}</div>
                    <ErrorText id="career-resume-error" role="alert">{errors.resume}</ErrorText>
                </Panel>
                <Panel id="application-panel-3" data-application-panel="3" hidden={step !== 3} aria-labelledby="application-title-3">
                    <PanelHeading id="application-title-3" tabIndex={-1}><span>04</span>Review &amp; Submit</PanelHeading>
                    <ReviewList>{summary.map(([label, value, index]) => <div key={label}><dt>{label}</dt><dd>{value}</dd><EditButton type="button" onClick={() => navigate(index)} aria-label={`Edit ${label}`}>Edit</EditButton></div>)}</ReviewList>
                    <Consent><input id="career-consent" name="consent" type="checkbox" checked={consent} onChange={event => { setConsent(event.target.checked); setErrors(previous => ({ ...previous, consent: undefined })); }} required aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? 'career-consent-error' : undefined} /><span>I confirm that the information provided is accurate and agree to the processing of my application.</span></Consent>
                    {errors.consent && <ErrorText id="career-consent-error" role="alert">{errors.consent}</ErrorText>}
                </Panel>
                <StepControls>{step > 0 && <SecondaryButton type="button" onClick={() => navigate(step - 1)}>Back</SecondaryButton>}{step < 3 ? <PrimaryButton type="submit">{step === 2 ? 'Review application' : 'Continue'}</PrimaryButton> : <PrimaryButton type="submit" disabled aria-describedby="application-availability">Submit Application</PrimaryButton>}</StepControls>
            </Controls>
            <Notice id="application-availability">Application submission is currently unavailable. Your details and resume stay on this page and are not sent or saved.</Notice>
            <noscript><Notice>Enable JavaScript to complete the application steps. Application submission is not available.</Notice></noscript>
        </WizardForm>
    </ApplicationShell>;
}

