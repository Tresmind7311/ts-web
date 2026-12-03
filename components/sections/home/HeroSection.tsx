'use client';

import { useRef, useEffect } from 'react';
import { styled, alpha, keyframes } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ImageSequenceCanvas from '@/components/canvas/ImageSequenceCanvas';
import { generateFrameUrls } from '@/lib/frameUtils';
import theme, { tokens } from '@/theme/theme';
import { SecondaryButton } from '@/components/common/Button';
import { ScrollTrigger } from '@/lib/gsap';

// ─── Frame configuration ──────────────────────────────────────────
const FRAME_COUNT = 197;
const MOBILE_FRAME_COUNT = 180;

const DESKTOP_FRAMES = generateFrameUrls(
    '/frames/hero/desktop-landscape/hero_d_{n}.webp',
    1,
    FRAME_COUNT,
    5,
);

// Every 2nd desktop frame → 60 frames for mobile.
// Same source files, no new assets required.
// const MOBILE_FRAMES = DESKTOP_FRAMES.filter((_, i) => i % 2 === 0);
const MOBILE_FRAMES = generateFrameUrls(
    '/frames/hero/mobile/hero_m_{n}.webp',
    1,
    MOBILE_FRAME_COUNT,
    5,
);

const SCROLL_HEIGHT = '300vh';

// ═══════════════════════════════════════════════════════════════════
// Entrance animation
// Elements stagger in on mount. `both` fill-mode means they start
// from the `from` state even before the delay fires.
// ═══════════════════════════════════════════════════════════════════

const fadeSlideIn = keyframes`
    from {
        opacity: 0;
        transform: translateY(22px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const arrowDrift = keyframes`
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(6px); }
`;

// ═══════════════════════════════════════════════════════════════════
// Styled components
// ═══════════════════════════════════════════════════════════════════

const ScrollContainer = styled(Box)({
    position: 'relative',
    width: '100%',
    height: SCROLL_HEIGHT,
});

const StickyFrame = styled(Box)({
    position: 'fixed',
    top: 0,
    height: '100vh',
    width: '100%',
    overflow: 'hidden',
    background: tokens.color.ink900,
});

const CanvasLayer = styled(Box)({
    position: 'absolute',
    inset: 0,
    '@media (max-width: 767px)': { backgroundColor: '#000' },
});

const ScrollIndicator = styled(Box)({
    position: 'fixed',
    bottom: 'clamp(20px, 4vh, 40px)',
    left: '50%',
    zIndex: 10,
    transform: 'translateX(-50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    color: tokens.color.neutral0,
    fontFamily: 'var(--font-body)',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.8)',
    pointerEvents: 'none',
    transition: 'opacity 250ms ease, color 250ms ease',
    '& span': {
        display: 'block',
        width: '15px',
        height: '27px',
        backgroundColor: 'currentColor',
        mask: 'url(/images/scroll-icon.svg) center / contain no-repeat',
        WebkitMask: 'url(/images/scroll-icon.svg) center / contain no-repeat',
        animation: `${arrowDrift} 2s ease-in-out infinite`,
    },
    '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
        '& span': { animation: 'none' },
    },
});

const ContentOverlay = styled(Box)(({ theme }) => ({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '0 6vw',
    pointerEvents: 'auto',
    // maxWidth: '1580px',
    // margin: 'auto',
    // Visible from the start. JS only sets this to 0 at the end trigger.
    opacity: 1,
    transition: `opacity 600ms ${EASE}`,
}));

const Eyebrow = styled(Typography)<{ component?: React.ElementType }>({
    fontFamily: 'var(--font-body)',
    fontWeight: 600,
    fontSize: '0.9vw',
    [theme.breakpoints.down('sm')]: {
        fontSize: '14px',
    },
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: tokens.color.uv300,
    marginBottom: '24px',
    // First element in — appears almost immediately
    animation: `${fadeSlideIn} 0.8s ${EASE} 0.05s both`,
});

const Headline = styled(Typography)<{ component?: React.ElementType }>(({ theme }) => ({
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: '6.5vw',
    [theme.breakpoints.down('sm')]: {
        fontSize: '45px',
    },
    lineHeight: 0.95,
    letterSpacing: '-0.04em',
    color: tokens.color.neutral0,
    marginBottom: '28px',
    animation: `${fadeSlideIn} 0.9s ${EASE} 0.22s both`,
    [theme.breakpoints.down('md')]: {
        marginBottom: '20px',
    },
}));

const SubCopy = styled(Typography)(({ theme }) => ({
    fontFamily: 'var(--font-body)',
    fontWeight: 400,
    fontSize: '1.2vw',
    lineHeight: 1.65,
    color: alpha(tokens.color.neutral0, 0.6),
    maxWidth: '22vw',
    marginBottom: '40px',
    animation: `${fadeSlideIn} 0.8s ${EASE} 0.42s both`,
    
    [theme.breakpoints.down('md')]: {
        fontSize: '1.8vw',
        marginBottom: '28px',
        maxWidth: '40vw',
    },

    [theme.breakpoints.down('sm')]: {
        fontSize: '16px',
        maxWidth: '100%',
        color: tokens.color.neutral0,
        textShadow: '0 2px 12px rgba(0, 0, 0, 0.85)',
    },
}));

const CtaButton = styled('a')({
    fontFamily: 'var(--font-body)',
    fontWeight: 500,
    fontSize: '15px',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    textDecoration: 'none',
    color: tokens.color.neutral50,
    background: tokens.color.transparent0,
    padding: '14px 28px',
    borderRadius: '10px',
    border: `1px solid ${tokens.color.neutral50}`,
    maxWidth: '250px',
    textAlign: 'center',
    pointerEvents: 'all',
    animation: `${fadeSlideIn} 0.8s ${EASE} 0.62s both`,
    transition: `transform ${tokens.motion.base} ${tokens.motion.ease},
                 box-shadow ${tokens.motion.base} ${tokens.motion.ease}`,
    '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: `0 12px 32px ${alpha(tokens.color.ink900, 0.5)}`,
    },
    '&:active': { transform: 'translateY(0)' },
});

// ═══════════════════════════════════════════════════════════════════
// Component
// ═══════════════════════════════════════════════════════════════════

export default function HeroSection() {
    const scrollRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const indicatorRef = useRef<HTMLDivElement>(null);

    const heroCompleteRef = useRef(false);

    useEffect(() => {
        const container = scrollRef.current;
        const frame = frameRef.current;
        const overlay = overlayRef.current;
        const indicator = indicatorRef.current;
        if (!container || !frame || !overlay || !indicator) return;
        const footer = document.getElementById('contact');
        let darkBackground = true;

        const onScroll = () => {
            const rect = container.getBoundingClientRect();
            indicator.style.opacity = footer && footer.getBoundingClientRect().top <= window.innerHeight ? '0' : '1';
            const indicatorRect = indicator.getBoundingClientRect();
            const behind = document.elementFromPoint(
                indicatorRect.left + indicatorRect.width / 2,
                indicatorRect.top + indicatorRect.height / 2,
            );
            const isDark = Boolean(behind?.closest('#home, #news, #lab'));
            if (isDark !== darkBackground) {
                darkBackground = isDark;
                indicator.style.color = isDark ? tokens.color.neutral0 : tokens.color.ink900;
            }
            const scrollable =
                container.offsetHeight - window.innerHeight;

            // ── 1. Sticky-via-fixed visibility ────────────────────
            const past = rect.bottom <= 0;
            frame.style.visibility = past ? 'hidden' : 'visible';
            frame.style.pointerEvents = past ? 'none' : '';

            if (scrollable <= 0) return;

            const progress = Math.max(
                0,
                Math.min(1, -rect.top / scrollable),
            );

            // ── 2. Reverse trigger ────────────────────────────────
            // Content is visible from the start (opacity: 1 in CSS).
            // At the point where it previously appeared, it now hides.
            const isComplete = progress >= 0.35;

            overlay.style.opacity = isComplete ? '0' : '1';
            overlay.style.pointerEvents = isComplete
                ? 'none'
                : 'auto';

            // ── 3. Notify navbar on state change ──────────────────
            if (isComplete !== heroCompleteRef.current) {
                heroCompleteRef.current = isComplete;
                window.dispatchEvent(
                    new CustomEvent('hero-complete-change', {
                        detail: { complete: isComplete },
                    }),
                );
            }
        };

        window.addEventListener('scroll', onScroll, {
            passive: true,
        });
        window.addEventListener('resize', onScroll);
        ScrollTrigger.addEventListener('refresh', onScroll);
        onScroll();
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            ScrollTrigger.removeEventListener('refresh', onScroll);
        };
    }, []);

    return (
        <ScrollContainer ref={scrollRef} id="home">
            <StickyFrame ref={frameRef}>

                {/* ── Canvas layer ── */}
                <CanvasLayer>
                    <ImageSequenceCanvas
                        desktopFrames={DESKTOP_FRAMES}
                        mobileFrames={MOBILE_FRAMES}
                        containerRef={scrollRef}
                        objectFit="cover"
                        mobileObjectFit="contain"
                        completeAtSectionEnd
                    />
                </CanvasLayer>

                {/* ── Text overlay — visible immediately, exits at trigger ── */}
                <ContentOverlay ref={overlayRef}>
                    <Eyebrow component={'p' as React.ElementType}>
                        Tresmind Solutions
                    </Eyebrow>

                    <Headline component={'h1' as React.ElementType}>
                        Software, <br></br>Apps and AI <br></br>built to last.
                    </Headline>

                    <SubCopy>
                        We design and build mobile apps, AI tools, custom software and websites for growing businesses in the US, UK, Europe, Australia and the Middle East.
                    </SubCopy>

                    {/* <CtaButton href="#contact">
                        Start a project&nbsp;&nbsp;→
                    </CtaButton> */}
                    <SecondaryButton
                        sx={{
                            maxWidth: '22vw',

                            [theme.breakpoints.down('md')]: {
                                maxWidth: '28vw',
                            },

                            [theme.breakpoints.down('sm')]: {
                                maxWidth: '59vw',
                            },
                        }}
                        textColor={tokens.color.neutral0}
                        borderColor="rgba(255,255,255,0.45)"
                        gradientBorderStart={tokens.color.uv300}
                        gradientBorderEnd={tokens.color.uv300}
                        hoverBackgroundColor="transparent"

                        href="/contact"
                    >
                        Start a project&nbsp;&nbsp;→
                    </SecondaryButton>
                </ContentOverlay>

            </StickyFrame>
            <ScrollIndicator ref={indicatorRef} aria-hidden="true">
                Scroll Down
                <Box component="span" />
            </ScrollIndicator>
        </ScrollContainer>
    );
}
