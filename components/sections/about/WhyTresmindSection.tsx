'use client';

import { useEffect, useRef, type JSX, type PointerEvent } from 'react';
import Container from '@mui/material/Container';
import { alpha, keyframes, styled } from '@mui/material/styles';

import Heading from '@/components/common/Heading';
import { tokens } from '@/theme/theme';

const spinSlow = keyframes`from { transform: rotate(0deg); } to { transform: rotate(360deg); }`;
const spinReverse = keyframes`from { transform: rotate(360deg); } to { transform: rotate(0deg); }`;
const pulseRing = keyframes`0%, 100% { opacity: .35; transform: scale(.96); } 50% { opacity: .9; transform: scale(1.04); }`;
const dashFlow = keyframes`to { stroke-dashoffset: -40; }`;

const Section = styled('section')(({ theme }) => ({
    padding: `${tokens.space[20]} 0 ${tokens.space[24]}`,
    backgroundColor: alpha(tokens.color.uv300, 0.055),
    borderTop: `1px solid ${alpha(tokens.color.uv800, 0.07)}`,
    '&[data-reveal-ready="true"] [data-benefit-reveal]:not([data-revealed="true"])': {
        opacity: 0,
        transform: 'translateY(20px)',
    },
    [theme.breakpoints.up('sm')]: { padding: '112px 0' },
    [theme.breakpoints.down('sm')]: { padding: '80px 0' },
    '@media (prefers-reduced-motion: reduce)': {
        '& [data-benefit-reveal]': { opacity: '1 !important', transform: 'none !important', transition: 'none !important' },
    },
}));
const SectionHeading = styled(Heading)(({ theme }) => ({
    marginBottom: tokens.space[5],
    transition: `opacity 650ms ${tokens.motion.ease}, transform 650ms ${tokens.motion.ease}`,
    [theme.breakpoints.down('sm')]: { marginBottom: tokens.space[4] },
}));
const SectionIntro = styled('p')(({ theme }) => ({
    maxWidth: '76ch',
    margin: `0 0 ${tokens.space[12]}`,
    color: tokens.color.neutral700,
    fontFamily: tokens.font.body,
    fontSize: 18,
    lineHeight: 1.65,
    transition: `opacity 650ms ${tokens.motion.ease}, transform 650ms ${tokens.motion.ease}`,
    [theme.breakpoints.down('sm')]: { marginBottom: tokens.space[10], fontSize: 16 },
}));
const BentoGrid = styled('div')(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
    gap: tokens.space[5],
    alignItems: 'stretch',
    [theme.breakpoints.down('lg')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
}));
const BentoCard = styled('article')(({ theme }) => ({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minWidth: 0,
    overflow: 'hidden',
    padding: tokens.space[8],
    borderRadius: tokens.radius.xl,
    boxShadow: tokens.shadow.md,
    transition: `transform ${tokens.motion.slow} ${tokens.motion.ease}, box-shadow ${tokens.motion.slow} ${tokens.motion.ease}, opacity 650ms ${tokens.motion.ease}`,
    '&::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
        opacity: 0,
        background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), ${alpha(tokens.color.uv300, 0.14)}, transparent 65%)`,
        transition: `opacity ${tokens.motion.slow} ${tokens.motion.ease}`,
    },
    '@media (hover: hover)': {
        '&:hover': { transform: 'translateY(-2px)', boxShadow: tokens.shadow.lg },
        '&:hover::before': { opacity: 1 },
    },
    [theme.breakpoints.down('sm')]: { padding: tokens.space[8] },
    '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
        '&::before': { transition: 'none' },
        '&:hover': { transform: 'none' },
    },
}));
const FeaturedCard = styled(BentoCard)(({ theme }) => ({
    gridColumn: 'span 7',
    minHeight: 288,
    padding: tokens.space[10],
    color: tokens.color.neutral0,
    backgroundColor: tokens.color.uv800,
    backgroundImage: `linear-gradient(180deg, transparent, ${alpha(tokens.color.uv800, 0.4)}), url('/images/Portfolio/Numbers-Behind-Success-bg.jpg')`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    '&::before': { background: `radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), ${alpha(tokens.color.uv300, 0.24)}, transparent 65%)` },
    [theme.breakpoints.down('lg')]: { gridColumn: 'span 1' },
    [theme.breakpoints.down('sm')]: { padding: tokens.space[8] },
}));
const TechnologyCard = styled(BentoCard)(({ theme }) => ({
    gridColumn: 'span 5',
    minHeight: 288,
    backgroundColor: tokens.color.neutral0,
    border: `1px solid ${alpha(tokens.color.uv800, 0.08)}`,
    '&::after': {
        content: '""',
        position: 'absolute',
        top: -64,
        right: -64,
        width: 192,
        height: 192,
        borderRadius: '50%',
        background: alpha(tokens.color.uv300, 0.15),
        filter: 'blur(32px)',
        pointerEvents: 'none',
    },
    [theme.breakpoints.down('lg')]: { gridColumn: 'span 1' },
}));
const StandardCard = styled(BentoCard)(({ theme }) => ({
    gridColumn: 'span 4',
    minHeight: 244,
    backgroundColor: tokens.color.neutral0,
    border: `1px solid ${alpha(tokens.color.uv800, 0.08)}`,
    [theme.breakpoints.down('lg')]: { gridColumn: 'span 1' },
}));
const PartnershipCard = styled(StandardCard)({
    color: tokens.color.neutral0,
    border: 0,
    backgroundColor: tokens.color.uv800,
    backgroundImage: `linear-gradient(180deg, transparent, ${alpha(tokens.color.uv800, 0.4)}), url('/images/Portfolio/Numbers-Behind-Success-bg.jpg')`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    '&::before': { background: `radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), ${alpha(tokens.color.uv300, 0.24)}, transparent 65%)` },
});
const IllustrationWrap = styled('div')({
    position: 'relative',
    zIndex: 2,
    width: '100%',
    marginBottom: tokens.space[8],
});
const CardCopy = styled('div')({ position: 'relative', zIndex: 2 });
const CardHeading = styled(Heading)({
    marginBottom: tokens.space[2],
    color: tokens.color.uv800,
    fontSize: 22,
    lineHeight: 1.25,
    textTransform: 'none',
});
const FeaturedHeading = styled(CardHeading)({
    marginBottom: tokens.space[3],
    color: tokens.color.neutral0,
});
const DarkHeading = styled(CardHeading)({ color: tokens.color.neutral0 });
const CardDescription = styled('p')(({ theme }) => ({
    maxWidth: 560,
    color: tokens.color.neutral700,
    fontFamily: tokens.font.body,
    fontSize: 16,
    lineHeight: 1.65,
    [theme.breakpoints.down('sm')]: { fontSize: 14 },
}));
const DarkDescription = styled(CardDescription)({ color: alpha(tokens.color.neutral0, 0.85) });
const LargeIllustration = styled('svg')({ display: 'block', width: '100%', maxWidth: 340, height: 'auto' });
const MediumIllustration = styled('svg')({ display: 'block', width: '100%', maxWidth: 260, height: 'auto' });
const SmallIllustration = styled('svg')({ display: 'block', width: '100%', maxWidth: 210, height: 'auto' });
const FlowLine = styled('line')({
    strokeDasharray: '6 6',
    animation: `${dashFlow} 2.6s linear infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});
const PulseCircle = styled('circle')({
    transformOrigin: 'center',
    transformBox: 'fill-box',
    animation: `${pulseRing} 3.2s ease-in-out infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});
const SlowSpinCircle = styled('circle')({
    transformOrigin: 'center',
    transformBox: 'fill-box',
    animation: `${spinSlow} 26s linear infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});
const ReverseSpinCircle = styled('circle')({
    transformOrigin: 'center',
    transformBox: 'fill-box',
    animation: `${spinReverse} 20s linear infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

function ClientIllustration(): JSX.Element {
    return <LargeIllustration viewBox="0 0 360 120" fill="none" aria-hidden="true">
        <PulseCircle cx="70" cy="60" r="42" stroke={tokens.color.uv300} strokeWidth="1.5" />
        <circle cx="70" cy="47" r="12" fill={tokens.color.neutral0} />
        <path d="M46 83C46 59 94 59 94 83" stroke={tokens.color.neutral0} strokeWidth="3" strokeLinecap="round" />
        <FlowLine x1="124" y1="60" x2="192" y2="60" stroke={tokens.color.uv300} strokeWidth="2" />
        <rect x="204" y="24" width="120" height="72" rx="16" stroke={alpha(tokens.color.neutral0, .5)} strokeWidth="1.5" />
        <path d="M222 47H286M222 60H306M222 73H270" stroke={tokens.color.neutral0} strokeWidth="3" strokeLinecap="round" />
    </LargeIllustration>;
}

function TechnologyIllustration(): JSX.Element {
    return <MediumIllustration viewBox="0 0 260 110" fill="none" aria-hidden="true">
        <rect x="91" y="22" width="78" height="66" rx="14" fill={alpha(tokens.color.uv300, .1)} stroke={tokens.color.uv500} strokeWidth="2" />
        <PulseCircle cx="130" cy="55" r="18" stroke={tokens.color.uv300} strokeWidth="2" />
        <path d="M120 55L127 62L141 48M106 10V22M130 10V22M154 10V22M106 88V100M130 88V100M154 88V100" stroke={tokens.color.uv800} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <FlowLine x1="25" y1="55" x2="91" y2="55" stroke={tokens.color.uv500} strokeWidth="2" />
        <FlowLine x1="169" y1="55" x2="235" y2="55" stroke={tokens.color.uv500} strokeWidth="2" />
        <circle cx="25" cy="55" r="8" fill={tokens.color.uv300} /><circle cx="235" cy="55" r="8" fill={tokens.color.uv800} />
    </MediumIllustration>;
}

function DeliveryIllustration(): JSX.Element {
    return <SmallIllustration viewBox="0 0 220 96" fill="none" aria-hidden="true">
        <FlowLine x1="35" y1="48" x2="185" y2="48" stroke={tokens.color.uv500} strokeWidth="2" />
        <rect x="14" y="27" width="42" height="42" rx="10" fill={tokens.color.neutral0} stroke={tokens.color.uv300} strokeWidth="2" />
        <rect x="89" y="27" width="42" height="42" rx="10" fill={tokens.color.neutral0} stroke={tokens.color.uv500} strokeWidth="2" />
        <rect x="164" y="27" width="42" height="42" rx="10" fill={tokens.color.uv800} />
        <path d="M26 40H44M26 48H40M26 56H44M105 41L98 48L105 55M115 41L122 48L115 55M175 48L182 55L196 41" stroke={tokens.color.uv300} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </SmallIllustration>;
}

function TeamIllustration(): JSX.Element {
    return <LargeIllustration viewBox="0 0 360 120" fill="none" aria-hidden="true">
        <FlowLine x1="180" y1="60" x2="46" y2="34" stroke={alpha(tokens.color.uv300, .45)} strokeWidth="1.5" />
        <FlowLine x1="180" y1="60" x2="94" y2="96" stroke={alpha(tokens.color.uv300, .45)} strokeWidth="1.5" />
        <FlowLine x1="180" y1="60" x2="266" y2="26" stroke={alpha(tokens.color.uv300, .45)} strokeWidth="1.5" />
        <FlowLine x1="180" y1="60" x2="314" y2="74" stroke={alpha(tokens.color.uv300, .45)} strokeWidth="1.5" />
        <FlowLine x1="180" y1="60" x2="232" y2="100" stroke={alpha(tokens.color.uv300, .45)} strokeWidth="1.5" />
        <circle cx="46" cy="34" r="14" fill={alpha(tokens.color.neutral0, .08)} stroke={alpha(tokens.color.neutral0, .35)} strokeWidth="1.4" /><circle cx="46" cy="34" r="4" fill={tokens.color.uv300} />
        <circle cx="94" cy="96" r="14" fill={alpha(tokens.color.neutral0, .08)} stroke={alpha(tokens.color.neutral0, .35)} strokeWidth="1.4" /><circle cx="94" cy="96" r="4" fill={tokens.color.neutral0} />
        <circle cx="266" cy="26" r="14" fill={alpha(tokens.color.neutral0, .08)} stroke={alpha(tokens.color.neutral0, .35)} strokeWidth="1.4" /><circle cx="266" cy="26" r="4" fill={tokens.color.uv300} />
        <circle cx="314" cy="74" r="14" fill={alpha(tokens.color.neutral0, .08)} stroke={alpha(tokens.color.neutral0, .35)} strokeWidth="1.4" /><circle cx="314" cy="74" r="4" fill={tokens.color.neutral0} />
        <circle cx="232" cy="100" r="14" fill={alpha(tokens.color.neutral0, .08)} stroke={alpha(tokens.color.neutral0, .35)} strokeWidth="1.4" /><circle cx="232" cy="100" r="4" fill={tokens.color.uv300} />
        <PulseCircle cx="180" cy="60" r="28" fill={alpha(tokens.color.uv300, .18)} stroke={tokens.color.uv300} strokeWidth="1.6" />
        <circle cx="180" cy="60" r="14" fill={tokens.color.uv300} /><circle cx="180" cy="60" r="5" fill={tokens.color.neutral0} />
    </LargeIllustration>;
}

function CommunicationIllustration(): JSX.Element {
    return <MediumIllustration viewBox="0 0 260 110" fill="none" aria-hidden="true">
        <rect x="6" y="14" width="136" height="36" rx="18" fill={alpha(tokens.color.uv300, .1)} stroke={tokens.color.uv300} strokeOpacity=".35" strokeWidth="1.4" />
        <rect x="24" y="29" width="66" height="6" rx="3" fill={tokens.color.uv800} fillOpacity=".3" /><circle cx="116" cy="32" r="5" fill={tokens.color.uv500} />
        <rect x="92" y="60" width="156" height="36" rx="18" fill={tokens.color.uv800} />
        <rect x="114" y="75" width="84" height="6" rx="3" fill={tokens.color.neutral0} fillOpacity=".7" /><PulseCircle cx="220" cy="78" r="5" fill={tokens.color.uv300} />
        <path d="M168 24C174 28 174 38 168 42" stroke={tokens.color.uv500} strokeWidth="2" strokeLinecap="round" />
        <path d="M179 18C188 25 188 41 179 48" stroke={tokens.color.uv300} strokeWidth="2" strokeLinecap="round" strokeOpacity=".65" />
        <path d="M190 12C202 22 202 44 190 54" stroke={tokens.color.uv300} strokeWidth="2" strokeLinecap="round" strokeOpacity=".3" />
    </MediumIllustration>;
}

function GoalsIllustration(): JSX.Element {
    return <SmallIllustration viewBox="0 0 220 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="34" stroke={alpha(tokens.color.uv300, .1)} strokeWidth="8" />
        <circle cx="48" cy="48" r="22" stroke={tokens.color.uv500} strokeOpacity=".35" strokeWidth="1.8" /><circle cx="48" cy="48" r="7" fill={tokens.color.uv800} />
        <path d="M88 74L126 52L154 60L202 20" stroke={tokens.color.uv500} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M188 20H202V34" stroke={tokens.color.uv500} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="126" cy="52" r="4" fill={tokens.color.uv300} /><circle cx="202" cy="20" r="4.5" fill={tokens.color.uv800} />
    </SmallIllustration>;
}

function QualityIllustration(): JSX.Element {
    return <SmallIllustration viewBox="0 0 220 96" fill="none" aria-hidden="true">
        <path d="M48 14L80 26V50C80 68 66 80 48 86C30 80 16 68 16 50V26L48 14Z" fill={alpha(tokens.color.uv300, .1)} stroke={tokens.color.uv500} strokeWidth="1.8" />
        <path d="M36 49L44 57L61 40" stroke={tokens.color.uv800} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="104" y="24" width="96" height="12" rx="6" fill={alpha(tokens.color.uv300, .055)} stroke={alpha(tokens.color.uv800, .08)} /><circle cx="114" cy="30" r="3.5" fill={tokens.color.uv500} />
        <rect x="104" y="44" width="96" height="12" rx="6" fill={alpha(tokens.color.uv300, .055)} stroke={alpha(tokens.color.uv800, .08)} /><circle cx="114" cy="50" r="3.5" fill={tokens.color.uv500} />
        <rect x="104" y="64" width="96" height="12" rx="6" fill={alpha(tokens.color.uv300, .055)} stroke={alpha(tokens.color.uv800, .08)} /><circle cx="114" cy="70" r="3.5" fill={tokens.color.uv800} />
    </SmallIllustration>;
}

function PartnershipIllustration(): JSX.Element {
    return <SmallIllustration viewBox="0 0 220 96" fill="none" aria-hidden="true">
        <circle cx="76" cy="48" r="28" stroke={alpha(tokens.color.neutral0, .45)} strokeWidth="2" /><circle cx="122" cy="48" r="28" stroke={tokens.color.uv300} strokeWidth="2.2" />
        <SlowSpinCircle cx="76" cy="48" r="28" stroke={tokens.color.neutral0} strokeWidth="2" strokeDasharray="14 28" />
        <ReverseSpinCircle cx="122" cy="48" r="28" stroke={tokens.color.uv300} strokeWidth="2.4" strokeDasharray="14 28" />
        <circle cx="99" cy="48" r="5" fill={tokens.color.neutral0} />
    </SmallIllustration>;
}

function updateSpotlight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

function resetSpotlight(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.removeProperty('--mx');
    event.currentTarget.style.removeProperty('--my');
}

export default function WhyTresmindSection(): JSX.Element {
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const section = sectionRef.current;
        if (!section || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const items = section.querySelectorAll<HTMLElement>('[data-benefit-reveal]');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                (entry.target as HTMLElement).dataset.revealed = 'true';
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12 });

        items.forEach((item) => observer.observe(item));
        section.dataset.revealReady = 'true';
        return () => {
            observer.disconnect();
            section.removeAttribute('data-reveal-ready');
        };
    }, []);

    return <Section id="why-tresmind" ref={sectionRef} aria-labelledby="why-tresmind-heading">
        <Container maxWidth="xl">
            <SectionHeading id="why-tresmind-heading" variant="h2" data-benefit-reveal>
                Why Choose Tresmind Solutions?
            </SectionHeading>
            <SectionIntro data-benefit-reveal>We combine technical expertise, creative thinking, and a business-focused approach to deliver digital solutions that create meaningful value. We aim to be more than a service provider: we strive to be a dependable technology partner.</SectionIntro>
            <BentoGrid>
                <FeaturedCard data-benefit-reveal onPointerMove={updateSpotlight} onPointerLeave={resetSpotlight}>
                    <IllustrationWrap><ClientIllustration /></IllustrationWrap>
                    <CardCopy><FeaturedHeading variant="h4" component="h3" gradient={false}>Client-Centric Approach</FeaturedHeading><DarkDescription>We understand your business goals, challenges, and requirements before shaping solutions around your needs.</DarkDescription></CardCopy>
                </FeaturedCard>
                <TechnologyCard data-benefit-reveal onPointerMove={updateSpotlight} onPointerLeave={resetSpotlight}>
                    <IllustrationWrap><TechnologyIllustration /></IllustrationWrap>
                    <CardCopy><CardHeading variant="h4" component="h3" gradient={false}>Innovative Technology</CardHeading><CardDescription>We use modern technologies, AI, and automation to create smarter, more efficient, and future-ready solutions.</CardDescription></CardCopy>
                </TechnologyCard>
                <StandardCard data-benefit-reveal onPointerMove={updateSpotlight} onPointerLeave={resetSpotlight}>
                    <IllustrationWrap><QualityIllustration /></IllustrationWrap>
                    <CardCopy><CardHeading variant="h4" component="h3" gradient={false}>Quality &amp; Reliability</CardHeading><CardDescription>We focus on dependable, scalable, and carefully developed solutions designed to perform and evolve.</CardDescription></CardCopy>
                </StandardCard>
                <StandardCard data-benefit-reveal onPointerMove={updateSpotlight} onPointerLeave={resetSpotlight}>
                    <IllustrationWrap><DeliveryIllustration /></IllustrationWrap>
                    <CardCopy><CardHeading variant="h4" component="h3" gradient={false}>End-to-End Solutions</CardHeading><CardDescription>We support the digital journey from concept and UI/UX design through development, deployment, and ongoing support.</CardDescription></CardCopy>
                </StandardCard>
                <PartnershipCard data-benefit-reveal onPointerMove={updateSpotlight} onPointerLeave={resetSpotlight}>
                    <IllustrationWrap><TeamIllustration /></IllustrationWrap>
                    <CardCopy><DarkHeading variant="h4" component="h3" gradient={false}>Skilled &amp; Dedicated Team</DarkHeading><DarkDescription>Our team brings together technical knowledge, creative thinking, and practical problem-solving capabilities.</DarkDescription></CardCopy>
                </PartnershipCard>
                <StandardCard data-benefit-reveal onPointerMove={updateSpotlight} onPointerLeave={resetSpotlight}>
                    <IllustrationWrap><CommunicationIllustration /></IllustrationWrap>
                    <CardCopy><CardHeading variant="h4" component="h3" gradient={false}>Transparent Communication</CardHeading><CardDescription>We value clear communication, collaborative decisions, and keeping clients informed throughout each project.</CardDescription></CardCopy>
                </StandardCard>
                <PartnershipCard data-benefit-reveal onPointerMove={updateSpotlight} onPointerLeave={resetSpotlight}>
                    <IllustrationWrap><PartnershipIllustration /></IllustrationWrap>
                    <CardCopy><DarkHeading variant="h4" component="h3" gradient={false}>Long-Term Partnership</DarkHeading><DarkDescription>We build relationships that extend beyond delivery, supporting clients as their needs and businesses evolve.</DarkDescription></CardCopy>
                </PartnershipCard>
                <StandardCard data-benefit-reveal onPointerMove={updateSpotlight} onPointerLeave={resetSpotlight}>
                    <IllustrationWrap><GoalsIllustration /></IllustrationWrap>
                    <CardCopy><CardHeading variant="h4" component="h3" gradient={false}>Business-Focused Results</CardHeading><CardDescription>We align technology with business objectives to improve productivity, streamline operations, and enhance customer experiences.</CardDescription></CardCopy>
                </StandardCard>
            </BentoGrid>
        </Container>
    </Section>;
}
