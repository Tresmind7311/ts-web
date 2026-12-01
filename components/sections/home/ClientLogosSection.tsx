'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import Image from 'next/image';
import Container from '@mui/material/Container';
import { styled } from '@mui/material/styles';

import Heading from '@/components/common/Heading';
import { gsap } from '@/lib/gsap';
import { tokens } from '@/theme/theme';

type ClientLogo = {
    name: string;
    src: string;
    x: number;
    y: number;
    depth: number;
};

// Coordinates describe the desktop composition. New entries need only registry data.
const CLIENT_LOGOS: ClientLogo[] = [
    { name: 'Coupon & U', src: '/images/clients/Coupon & U.png', x: 15, y: 37, depth: 0.8 },
    { name: 'Fitness By Gracie', src: '/images/clients/Fitness By Gracie.png', x: 48, y: 18, depth: 1 },
    { name: 'Groccee', src: '/images/clients/Groccee.png', x: 79, y: 33, depth: 0.85 },
    { name: 'Mufeed', src: '/images/clients/Mufeed.png', x: 35, y: 51, depth: 1.1 },
    { name: 'Red Mechanic', src: '/images/clients/Red Mechanic.png', x: 67, y: 57, depth: 1.05 },
    { name: 'Sahara Tracing', src: '/images/clients/Sahara Tracing.png', x: 20, y: 79, depth: 0.9 },
    { name: 'U name it', src: '/images/clients/U name it.png', x: 83, y: 79, depth: 0.95 },
];

const Section = styled('section')(({ theme }) => ({
    overflow: 'hidden',
    backgroundImage: `url('/images/contact-hero-background.jpg')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    padding: '96px 0 112px',
    [theme.breakpoints.down('md')]: { padding: '76px 0 84px' },
    [theme.breakpoints.down('sm')]: { padding: '60px 0 68px' },
}));

const SectionHeading = styled(Heading)({
    textAlign: 'center',
    position: 'relative',
    zIndex: 1,
});

const Universe = styled('div')(({ theme }) => ({
    position: 'relative',
    width: '100%',
    aspectRatio: '1200 / 700',
    minHeight: '600px',
    marginTop: '16px',
    isolation: 'isolate',
    [theme.breakpoints.down('md')]: {
        display: 'grid',
        gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
        alignItems: 'center',
        gap: '8px 12px',
        minHeight: 0,
        aspectRatio: 'auto',
        marginTop: '38px',
    },
    [theme.breakpoints.down('sm')]: {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: '8px',
        marginTop: '28px',
    },
}));

const Orbit = styled('svg')(({ theme }) => ({
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    overflow: 'visible',
    pointerEvents: 'none',
    [theme.breakpoints.down('md')]: { display: 'none' },
}));

const LogoPosition = styled('div')(({ theme }) => ({
    position: 'absolute',
    left: 'var(--logo-left)',
    top: 'var(--logo-top)',
    width: 'clamp(170px, 20vw, 260px)',
    transform: 'translate(-50%, -50%)',
    zIndex: 1,
    '&:hover, &:focus-within': { zIndex: 3 },
    [theme.breakpoints.down('md')]: {
        position: 'relative',
        left: 'auto',
        top: 'auto',
        width: '100%',
        transform: 'none',
        gridColumn: 'span 2',
        '&:last-of-type:nth-of-type(3n + 1)': {
            gridColumn: '3 / span 2',
        },
    },
    [theme.breakpoints.down('sm')]: {
        gridColumn: 'span 1',
        '&:last-of-type:nth-of-type(3n + 1)': { gridColumn: '1 / -1', width: '50%', justifySelf: 'center' },
    },
}));

const LogoAssembly = styled('div')({
    '&:focus-visible': { outline: 'none' },
});

const LogoDepth = styled('div')(({ theme }) => ({
    transform: 'translate3d(var(--depth-x, 0px), var(--depth-y, 0px), 0) scale(var(--depth-scale, 1))',
    transition: `transform ${tokens.motion.slow} ${tokens.motion.ease}, filter ${tokens.motion.slow} ${tokens.motion.ease}`,
    filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.10))',
    'div:hover > &, div:focus-visible > &': {
        filter: 'drop-shadow(0 20px 24px rgba(0, 0, 0, 0.32))',
    },
    'div:focus-visible > &': {
        outline: `2px solid ${tokens.color.uv300}`,
        outlineOffset: '3px',
        borderRadius: tokens.radius.md,
    },
    [theme.breakpoints.down('md')]: { transform: 'none' },
    '@media (prefers-reduced-motion: reduce)': { transform: 'none', transition: 'none' },
}));

const Logo = styled(Image)({
    display: 'block',
    width: '100%',
    height: 'auto',
    objectFit: 'contain',
});

export default function ClientLogosSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const universeRef = useRef<HTMLDivElement>(null);
    const pointerFrame = useRef(0);
    const pointerPosition = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;
        const media = gsap.matchMedia();

        media.add('(prefers-reduced-motion: no-preference)', () => {
            const context = gsap.context(() => {
                const logos = gsap.utils.toArray<HTMLElement>('[data-client-logo]');
                const orbit = section.querySelector<SVGElement>('[data-orbit]');
                const paths = section.querySelectorAll<SVGPathElement>('[data-connection]');
                const timeline = gsap.timeline({
                    defaults: { ease: 'none' },
                    scrollTrigger: {
                        trigger: section,
                        start: 'top 82%',
                        end: 'bottom 60%',
                        scrub: 0.55,
                        invalidateOnRefresh: true,
                    },
                });

                // Phase 1: title and orbital field establish.
                timeline.fromTo('[data-client-heading]', { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.22 }, 0);
                if (orbit) timeline.fromTo(orbit, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.08);

                // Phase 2: each mark approaches its resting coordinate.
                logos.forEach((logo, index) => {
                    const { x, y } = CLIENT_LOGOS[index];
                    const compact = window.matchMedia('(max-width: 959px)').matches;
                    timeline.fromTo(logo, {
                        autoAlpha: 0,
                        x: compact ? (index % 2 ? 22 : -22) : (x - 50) * 1.6,
                        y: compact ? 24 : (y - 50) * 0.9,
                        rotation: compact ? 0 : (index % 2 ? 5 : -5),
                        scale: 0.88,
                    }, {
                        autoAlpha: 1,
                        x: 0,
                        y: 0,
                        rotation: 0,
                        scale: 1,
                        duration: 0.42,
                    }, 0.26 + index * 0.075);
                });

                // Phase 3: connections draw after the logos gather.
                if (paths.length) timeline.fromTo(paths,
                    { strokeDashoffset: 1 },
                    { strokeDashoffset: 0, duration: 0.34, stagger: 0.035 },
                    1.03);
            }, section);
            return () => context.revert();
        });

        return () => {
            window.cancelAnimationFrame(pointerFrame.current);
            media.revert();
        };
    }, []);

    const resetDepth = () => {
        window.cancelAnimationFrame(pointerFrame.current);
        pointerFrame.current = 0;
        universeRef.current?.querySelectorAll<HTMLElement>('[data-logo-depth]').forEach((logo) => {
            logo.style.removeProperty('--depth-x');
            logo.style.removeProperty('--depth-y');
            logo.style.removeProperty('--depth-scale');
        });
    };

    const moveDepth = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== 'mouse' ||
            !window.matchMedia('(min-width: 960px) and (prefers-reduced-motion: no-preference)').matches) return;
        pointerPosition.current = { x: event.clientX, y: event.clientY };
        if (pointerFrame.current) return;
        pointerFrame.current = window.requestAnimationFrame(() => {
            pointerFrame.current = 0;
            universeRef.current?.querySelectorAll<HTMLElement>('[data-logo-depth]').forEach((logo, index) => {
                const rect = logo.parentElement?.getBoundingClientRect();
                if (!rect) return;
                const dx = pointerPosition.current.x - (rect.left + rect.width / 2);
                const dy = pointerPosition.current.y - (rect.top + rect.height / 2);
                const influence = Math.max(0, 1 - Math.hypot(dx, dy) / 300) * CLIENT_LOGOS[index].depth;
                logo.style.setProperty('--depth-x', `${Math.max(-8, Math.min(8, dx * 0.045)) * influence}px`);
                logo.style.setProperty('--depth-y', `${Math.max(-8, Math.min(8, dy * 0.045)) * influence}px`);
                logo.style.setProperty('--depth-scale', String(1 + influence * 0.04));
            });
        });
    };

    return (
        <Section ref={sectionRef} aria-labelledby="client-logos-heading">
            <Container maxWidth="xl">
                <SectionHeading id="client-logos-heading" variant="h2"
                    // gradient={`linear-gradient(90deg, ${tokens.color.neutral0} 15%, ${tokens.color.uv300} 95%)`}
                    data-client-heading>
                    Trusted by Our Clients
                </SectionHeading>
                <Universe ref={universeRef} onPointerMove={moveDepth} onPointerLeave={resetDepth}>
                    <Orbit viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true" data-orbit>
                        <ellipse cx="600" cy="350" rx="490" ry="258" fill="none" stroke={tokens.color.uv300} strokeOpacity=".2" />
                        <ellipse cx="600" cy="350" rx="350" ry="174" fill="none" stroke={tokens.color.neutral0} strokeOpacity=".12" />
                        <path d="M600 350 L180 259 M600 350 L576 126 M600 350 L948 231 M600 350 L420 357 M600 350 L804 399 M600 350 L240 553 M600 350 L996 553"
                            fill="none" stroke={tokens.color.uv300} strokeOpacity=".36" strokeWidth="1"
                            pathLength="1" strokeDasharray="1" data-connection />
                        <circle cx="600" cy="350" r="5" fill={tokens.color.uv300} opacity=".75" />
                    </Orbit>
                    {CLIENT_LOGOS.map((client) => (
                        <LogoPosition
                            key={client.src}
                            style={{
                                '--logo-left': `${client.x}%`,
                                '--logo-top': `${client.y}%`,
                            } as React.CSSProperties}
                        >
                            <LogoAssembly tabIndex={0} data-client-logo>
                                <LogoDepth data-logo-depth>
                                    <Logo src={client.src} alt={`${client.name} logo`}
                                        width={600} height={400}
                                        sizes="(max-width: 639px) 44vw, (max-width: 959px) 30vw, 20vw" />
                                </LogoDepth>
                            </LogoAssembly>
                        </LogoPosition>
                    ))}
                </Universe>
            </Container>
        </Section>
    );
}
