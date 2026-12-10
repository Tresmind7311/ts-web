'use client';

import {
    useEffect,
    useRef,
} from 'react';

import { styled, alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import ImageSequenceCanvas from '@/components/canvas/ImageSequenceCanvas';
import { generateFrameUrls } from '@/lib/frameUtils';
import { tokens } from '@/theme/theme';
import { gsap } from '@/lib/gsap';
import { STATS } from '@/data/home-sections';

/* ============================================
   FRAME CONFIG
============================================ */

const FRAME_COUNT = 238;
const MOBILE_FRAME_COUNT = 154;

const DESKTOP_FRAMES = generateFrameUrls(
    '/frames/Stats-section/desktop-stats/stats_d_{n}.webp',
    1,
    FRAME_COUNT,
    5,
);

// Every 6th desktop frame → ~60 frames for mobile.
// Same source files, no new assets required.
// const MOBILE_FRAMES = DESKTOP_FRAMES.filter((_, i) => i % 6 === 0);
const MOBILE_FRAMES = generateFrameUrls(
    '/frames/Stats-section/mobile/stats_d_{n}.webp',
    1,
    MOBILE_FRAME_COUNT,
    5,
);

const SCROLL_HEIGHT = '600vh';



/* ============================================
   HELPERS
============================================ */

const clamp01 = (value: number) =>
    Math.max(0, Math.min(1, value));

const smoothstep = (value: number) => {
    const t = clamp01(value);
    return t * t * (3 - 2 * t);
};

const rangeProgress = (
    progress: number,
    start: number,
    end: number,
) => {
    if (end <= start) {
        return progress >= end ? 1 : 0;
    }
    return smoothstep((progress - start) / (end - start));
};

const stageOpacity = (
    progress: number,
    fadeInStart: number,
    fullStart: number,
    fullEnd: number,
    fadeOutEnd: number,
) => {
    if (progress <= fadeInStart || progress >= fadeOutEnd) {
        return 0;
    }
    if (progress < fullStart) {
        return rangeProgress(progress, fadeInStart, fullStart);
    }
    if (progress <= fullEnd) {
        return 1;
    }
    return 1 - rangeProgress(progress, fullEnd, fadeOutEnd);
};

/* ============================================
   STYLED COMPONENTS
============================================ */

const ScrollContainer = styled(Box)({
    position: 'relative',
    width: '100%',
    height: SCROLL_HEIGHT,
    '@media (prefers-reduced-motion: reduce)': {
        '& [data-stats-frame]': { position: 'relative', top: 0, height: 'auto', visibility: 'visible', pointerEvents: 'auto' },
        '& [data-stats-stage]': { position: 'relative', inset: 'auto', opacity: 1, transform: 'none', padding: '24px', display: 'block' },
        '& [data-stats-shade]': { display: 'none' },
    },
    // background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
});

const FixedFrame = styled(Box)({
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100vh',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
    visibility: 'hidden',
    pointerEvents: 'none',
    zIndex: 1,
});

const CanvasLayer = styled(Box)({
    position: 'absolute',
    inset: 0,
    zIndex: 0,
    '& canvas': {
        display: 'block',
        width: '100%',
        height: '100%',
    },
});

const CanvasShade = styled(Box)({
    position: 'absolute',
    inset: 0,
    zIndex: 1,
    pointerEvents: 'none',
    background: [
        'linear-gradient(90deg, rgba(2,5,9,0.12) 0%, rgba(2,5,9,0.015) 50%, rgba(2,5,9,0.12) 100%)',
        'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, transparent 45%, rgba(0,0,0,0.12) 100%)',
    ].join(', '),
});

const Stage = styled(Box)({
    position: 'absolute',
    inset: 0,
    zIndex: 2,
    opacity: 0,
    pointerEvents: 'none',
    willChange: 'opacity, transform',
});

const IntroStage = styled(Stage)({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 24px',
    textAlign: 'center',
});

const IntroInner = styled(Box)({
    width: '100%',
    maxWidth: '1040px',
});

const DecorLine = styled(Box)({
    width: 1,
    height: 58,
    margin: '0 auto 34px',
    background: alpha(tokens.color.neutral0, 0.22),
});

const KeyFactsStage = styled(Stage)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    padding: '0 clamp(28px, 9vw, 170px)',
    [theme.breakpoints.down('md')]: {
        alignItems: 'flex-end',
        padding: '0 24px clamp(70px, 12vh, 110px)',
    },
}));

const KeyFactsInner = styled(Box)({
    maxWidth: '760px',
});

const Counter1Stage = styled(Stage)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    paddingLeft: 'clamp(32px, 9vw, 170px)',
    [theme.breakpoints.down('md')]: {
        padding: '0 24px',
    },
}));

const Counter2Stage = styled(Stage)(({ theme }) => ({
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingRight: 'clamp(32px, 9vw, 170px)',
    [theme.breakpoints.down('md')]: {
        justifyContent: 'flex-end',
        padding: '0 24px',
    },
}));

const Counter3Stage = styled(Stage)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    paddingLeft: 'clamp(32px, 9vw, 170px)',
    [theme.breakpoints.down('md')]: {
        padding: '0 24px',
    },
}));

const Eyebrow = styled(Typography)({
    marginBottom: '22px',
    fontFamily: 'var(--font-body)',
    fontWeight: 700,
    fontSize: '12px',
    lineHeight: 1.2,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: tokens.color.uv300,
});

const IntroHeadline = styled('h2')(({ theme }) => ({
    margin: 0,
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 'clamp(58px, 7.3vw, 118px)',
    lineHeight: 0.98,
    letterSpacing: '-0.045em',
    color: tokens.color.neutral0,
    [theme.breakpoints.down('md')]: {
        fontSize: 'clamp(46px, 13vw, 76px)',
    },
}));

const KeyFactsHeadline = styled('h2')(({ theme }) => ({
    margin: 0,
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: 'clamp(68px, 8vw, 132px)',
    lineHeight: 0.95,
    letterSpacing: '-0.05em',
    color: tokens.color.neutral0,
    [theme.breakpoints.down('md')]: {
        fontSize: 'clamp(56px, 16vw, 90px)',
    },
}));

const Body = styled('p')(({ theme }) => ({
    margin: '38px auto 0',
    maxWidth: '820px',
    fontFamily: 'var(--font-body)',
    fontWeight: 400,
    fontSize: 'clamp(16px, 1.35vw, 22px)',
    lineHeight: 1.6,
    // color: alpha(tokens.color.neutral0, 0.60),
    color: tokens.color.neutral0,
    [theme.breakpoints.down('md')]: {
        marginTop: '24px',
        fontSize: '15px',
    },
}));

const KeyFactsBody = styled(Body)({
    margin: '40px 0 0',
    maxWidth: '600px',
});

const StatWrap = styled(Box)({
    display: 'inline-flex',
    flexDirection: 'column',
});

const StatNumber = styled('div')(({ theme }) => ({
    display: 'flex',
    alignItems: 'flex-start',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontVariantNumeric: 'tabular-nums',
    fontSize: 'clamp(118px, 15vw, 238px)',
    lineHeight: 0.78,
    letterSpacing: '-0.065em',
    color: tokens.color.neutral0,
    [theme.breakpoints.down('md')]: {
        fontSize: 'clamp(88px, 27vw, 150px)',
    },
}));

const Accent = styled('span')(({ theme }) => ({
    marginLeft: '7px',
    fontSize: '0.42em',
    lineHeight: 1.1,
    color: tokens.color.uv300,
    [theme.breakpoints.down('md')]: {
        marginLeft: '4px',
    },
}));

const StatLabel = styled(Typography)({
    marginTop: '34px',
    fontFamily: 'var(--font-body)',
    fontWeight: 700,
    fontSize: '12px',
    lineHeight: 1.2,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: tokens.color.neutral0,
});

/* ============================================
   COMPONENT
============================================ */

export default function StatsSection() {
    const scrollRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const introRef = useRef<HTMLDivElement>(null);
    const keyFactsRef = useRef<HTMLDivElement>(null);
    const counter1Ref = useRef<HTMLDivElement>(null);
    const counter2Ref = useRef<HTMLDivElement>(null);
    const counter3Ref = useRef<HTMLDivElement>(null);

    const satisfactionNumberRef = useRef<HTMLSpanElement>(null);
    const projectsNumberRef = useRef<HTMLSpanElement>(null);
    const countriesNumberRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const container = scrollRef.current;
        const frame = frameRef.current;
        const intro = introRef.current;
        const keyFacts = keyFactsRef.current;
        const counter1 = counter1Ref.current;
        const counter2 = counter2Ref.current;
        const counter3 = counter3Ref.current;

        if (!container || !frame || !intro || !keyFacts
            || !counter1 || !counter2 || !counter3) {
            return;
        }

        const media = gsap.matchMedia();
        media.add('(prefers-reduced-motion: reduce)', () => {
            if (satisfactionNumberRef.current) satisfactionNumberRef.current.textContent = String(STATS.satisfaction);
            if (projectsNumberRef.current) projectsNumberRef.current.textContent = String(STATS.projects);
            if (countriesNumberRef.current) countriesNumberRef.current.textContent = String(STATS.countries);
        });
        media.add('(prefers-reduced-motion: no-preference)', () => {
            const setStage = (
                element: HTMLElement,
                opacity: number,
                y: number,
                scale = 1,
            ) => {
                element.style.opacity = String(clamp01(opacity));
                element.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
            };

            const setCounterStage = (
                element: HTMLElement,
                opacity: number,
                yPx: number,
            ) => {
                element.style.opacity = String(clamp01(opacity));
                element.style.transform = `translate3d(0, ${yPx}px, 0)`;
            };

            const renderContent = (progress: number) => {
                const p = clamp01(progress);
                const vhPx = window.innerHeight;

                /* ----------------------------
                   01 INTRO
                ---------------------------- */
                const introOpacity = stageOpacity(p, 0.00, 0.015, 0.145, 0.205);
                setStage(
                    intro,
                    introOpacity,
                    (1 - introOpacity) * 24,
                    0.985 + introOpacity * 0.015,
                );

                /* ----------------------------
                   02 KEY FACTS
                ---------------------------- */
                const keyFactsOpacity = stageOpacity(p, 0.17, 0.215, 0.325, 0.39);
                setStage(keyFacts, keyFactsOpacity, (1 - keyFactsOpacity) * 30);

                /* ----------------------------
                   03 FORMER COUNTER STAGE — LEFT
                   C2 starts as this nears exit.
                ---------------------------- */
                const SAT_ENTRY = 0.355;
                const SAT_CENTER = 0.485;
                const SAT_EXIT = 0.635;

                const satOpacity = stageOpacity(
                    p, SAT_ENTRY, SAT_ENTRY + 0.03, SAT_EXIT - 0.03, SAT_EXIT,
                );
                const satY =
                    p < SAT_CENTER
                        ? (1 - rangeProgress(p, SAT_ENTRY, SAT_CENTER)) * vhPx
                        : -rangeProgress(p, SAT_CENTER, SAT_EXIT) * vhPx;

                setCounterStage(counter1, satOpacity, satY);

                const satCounter = rangeProgress(p, SAT_ENTRY - 0.05, SAT_ENTRY);
                if (satisfactionNumberRef.current) {
                    satisfactionNumberRef.current.textContent =
                        String(Math.round(STATS.satisfaction * satCounter));
                }

                /* ----------------------------
                   04 FORMER COUNTER STAGE — RIGHT
                   Starts entering while C1 is moving out.
                ---------------------------- */
                const PROJ_ENTRY = 0.545;
                const PROJ_CENTER = 0.655;
                const PROJ_EXIT = 0.765;

                const projOpacity = stageOpacity(
                    p, PROJ_ENTRY, PROJ_ENTRY + 0.03, PROJ_EXIT - 0.03, PROJ_EXIT,
                );
                const projY =
                    p < PROJ_CENTER
                        ? (1 - rangeProgress(p, PROJ_ENTRY, PROJ_CENTER)) * vhPx
                        : -rangeProgress(p, PROJ_CENTER, PROJ_EXIT) * vhPx;

                setCounterStage(counter2, projOpacity, projY);

                const projCounter = rangeProgress(p, PROJ_ENTRY - 0.05, PROJ_ENTRY);
                if (projectsNumberRef.current) {
                    projectsNumberRef.current.textContent =
                        String(Math.round(STATS.projects * projCounter));
                }

                /* ----------------------------
                   05 FORMER COUNTER STAGE — LEFT
                   Starts entering while C2 is moving out.
                ---------------------------- */
                const CTRY_ENTRY = 0.67;
                const CTRY_CENTER = 0.78;
                const CTRY_EXIT = 1;

                const ctryOpacity = stageOpacity(
                    p, CTRY_ENTRY, CTRY_ENTRY + 0.03, CTRY_EXIT - 0.03, CTRY_EXIT,
                );
                const ctryY =
                    p < CTRY_CENTER
                        ? (1 - rangeProgress(p, CTRY_ENTRY, CTRY_CENTER)) * vhPx
                        : -rangeProgress(p, CTRY_CENTER, CTRY_EXIT) * vhPx;

                setCounterStage(counter3, ctryOpacity, ctryY);

                const ctryCounter = rangeProgress(p, CTRY_ENTRY, CTRY_EXIT);
                if (countriesNumberRef.current) {
                    countriesNumberRef.current.textContent =
                        String(Math.round(STATS.countries * ctryCounter));
                }

            };

            const onScroll = () => {
                const rect = container.getBoundingClientRect();
                const scrollable = container.offsetHeight - window.innerHeight;

                const hasStarted = rect.top <= 0;
                const hasEnded = rect.bottom <= window.innerHeight;
                const visible = hasStarted && rect.bottom > 0;

                // Keep the completed frame in the final viewport of the container.
                // Recompute from geometry so reverse scroll and jumps restore fixed mode.
                frame.style.position = hasEnded ? 'absolute' : 'fixed';
                frame.style.top = hasEnded ? 'auto' : '0px';
                frame.style.bottom = hasEnded ? '0px' : 'auto';
                frame.style.visibility = visible ? 'visible' : 'hidden';
                frame.style.pointerEvents = visible ? '' : 'none';

                if (scrollable <= 0) return;

                const progress = clamp01(-rect.top / scrollable);
                renderContent(progress);
            };

            window.addEventListener('scroll', onScroll, { passive: true });
            window.addEventListener('resize', onScroll, { passive: true });
            onScroll();

            return () => {
                window.removeEventListener('scroll', onScroll);
                window.removeEventListener('resize', onScroll);
                [intro, keyFacts, counter1, counter2, counter3].forEach(stage => { stage.style.opacity = ''; stage.style.transform = ''; });
                ['position', 'top', 'bottom', 'visibility', 'pointer-events'].forEach(property => frame.style.removeProperty(property));
            };
        }, container);
        return () => media.revert();
    }, []);

    return (
        <ScrollContainer ref={scrollRef} id="news">
            <FixedFrame ref={frameRef} data-stats-frame>

                <CanvasLayer>
                    <ImageSequenceCanvas
                        desktopFrames={DESKTOP_FRAMES}
                        mobileFrames={MOBILE_FRAMES}
                        containerRef={scrollRef}
                        objectFit="cover"
                        mouseInteraction={false}
                        staticWhenReduced
                    />
                </CanvasLayer>

                <CanvasShade data-stats-shade />

                <IntroStage ref={introRef} data-stats-stage>
                    <IntroInner>
                        <DecorLine />
                        <Eyebrow>Chapter 01 — The Prism</Eyebrow>
                        <IntroHeadline>
                            One idea, a<br />thousand facets.
                        </IntroHeadline>
                        <Body>
                            We are Tresmind Solutions — a creative technology studio.
                            Strategy, design, and engineering pass through a single
                            lens until your idea becomes an experience people feel.
                        </Body>
                    </IntroInner>
                </IntroStage>

                <KeyFactsStage ref={keyFactsRef} data-stats-stage>
                    <KeyFactsInner>
                        <Eyebrow>Chapter 02 — What We Build</Eyebrow>
                        <KeyFactsHeadline>Our Work</KeyFactsHeadline>
                        <KeyFactsBody>
                            Mobile apps, AI tools, custom software and websites.
                        </KeyFactsBody>
                    </KeyFactsInner>
                </KeyFactsStage>

                <Counter1Stage ref={counter1Ref} data-stats-stage>
                    <StatWrap>
                        <StatNumber>
                            <span ref={satisfactionNumberRef}>0</span>
                            <Accent>%</Accent>
                        </StatNumber>
                        <StatLabel>Client Satisfaction</StatLabel>
                    </StatWrap>
                </Counter1Stage>

                <Counter2Stage ref={counter2Ref} data-stats-stage>
                    <StatWrap>
                        <StatNumber>
                            <span ref={projectsNumberRef}>0</span>
                            <Accent>+</Accent>
                        </StatNumber>
                        <StatLabel sx={{ textAlign: 'right' }}>
                            Projects Delivered
                        </StatLabel>
                    </StatWrap>
                </Counter2Stage>

                <Counter3Stage ref={counter3Ref} data-stats-stage>
                    <StatWrap>
                        <StatNumber>
                            <span ref={countriesNumberRef}>0</span>
                            <Accent>+</Accent>
                        </StatNumber>
                        <StatLabel>Countries Served</StatLabel>
                    </StatWrap>
                </Counter3Stage>

            </FixedFrame>
        </ScrollContainer>
    );
}
