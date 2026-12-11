'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import PaletteIcon from '@mui/icons-material/Palette';
import CodeIcon from '@mui/icons-material/Code';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

import Heading from '@/components/common/Heading';
import ContactCta from '@/components/sections/contact/ContactCta';
import WhyTresmindSection from '@/components/sections/about/WhyTresmindSection';
import CoreValuesSection from '@/components/sections/about/CoreValuesSection';
import useAboutAnimations from '@/components/sections/about/useAboutAnimations';
import ServiceCardsSection from '@/components/services/shared/ServiceCardsSection';
import { serviceList } from '@/data/services';
import { tokens } from '@/theme/theme';

const services = [
    { title: 'Website Design and Development', description: 'Modern, responsive websites built to convert visitors into customers.', slug: 'web-development' },
    { title: 'Mobile App Development', description: 'Secure, scalable web apps and iOS and Android apps.', slug: 'mobile-app-development' },
    { title: 'AI solutions', description: 'Practical AI, such as chatbots, smart features and data-driven tools, that solves real business problems.', slug: 'ai-development' },
    { title: 'Workflow and process automation', description: 'Connecting your systems and automating repetitive work to save time and cost.', slug: 'software-development' },
    { title: 'Blockchain development', description: 'Smart contracts, dApps and blockchain integrations.', slug: 'blockchain-development' },
    { title: 'Digital marketing and SEO', description: 'Strategies that grow visibility, traffic and leads.', slug: 'digital-marketing' },
    { title: 'Graphics Designing & Editing', description: 'Complete branding, 2D/3D animation and 3D modeling.', slug: 'graphic-designing' },
] as const;

const serviceCards = services.map(({ slug, title, description }) => {
    const service = serviceList.find(item => item.slug === slug);

    return {
        id: slug,
        title,
        description,
        image: service?.listing.offerImage,
        href: `/services/${slug}`,
    };
});

const process = [
    ['Discover', 'We learn about your business, understand your goals, and explore opportunities.'],
    ['Plan', 'We design a tailored strategy and create a clear project roadmap.'],
    ['Design', 'We craft intuitive and engaging designs that bring your vision to life.'],
    ['Build', 'Our team develops high-quality, scalable, and secure solutions.'],
    ['Launch', 'We deploy your solution and ensure a smooth go-live experience.'],
    ['Support and Grow', 'We provide ongoing support and help you scale for long-term success.'],
] as const;
const processIcons = [TravelExploreIcon, FactCheckIcon, PaletteIcon, CodeIcon, RocketLaunchIcon, SupportAgentIcon] as const;

const metrics = [
    ['2018', 'Year founded'],
    ['1500+', 'Projects delivered'],
    ['1100+', 'Clients served'],
    ['15+', 'Countries'],
] as const;

const AboutMain = styled('main')({
    overflowX: 'clip',
    // About owns service entrances; keep shared CSS animations off this route.
    '& #what-we-do-heading-grid > [data-visible]': { opacity: 1, animation: 'none' },
});
const Hero = styled('section')(({ theme }) => ({
    position: 'relative',
    minHeight: 'clamp(430px, 42vw, 570px)',
    display: 'flex',
    alignItems: 'center',
    paddingBlock: 40,
    overflow: 'hidden',
    [theme.breakpoints.down('md')]: { minHeight: 430 },
    [theme.breakpoints.down('sm')]: { minHeight: 440 },
}));
const HeroBackground = styled('div')({
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    background: "url('/images/contact-hero-background.jpg') center / cover no-repeat",
});
const HeroContent = styled('div')(({ theme }) => ({
    position: 'relative',
    width: 'min(100%, 850px)',
    margin: '0 auto',
    textAlign: 'center',
    '& p': { maxWidth: 780, margin: 'clamp(18px, 1.8vw, 24px) auto 0', fontFamily: tokens.font.body, fontSize: 'clamp(16px, 1.35vw, 19px)', lineHeight: 1.45, color: tokens.color.textmuted800 },
    [theme.breakpoints.down('md')]: { width: 'min(100%, 720px)', '& p': { maxWidth: 670 } },
    [theme.breakpoints.down('sm')]: { '& p': { marginTop: 18, fontSize: 15, lineHeight: 1.55 } },
}));
const HeroHeading = styled(Heading)(({ theme }) => ({
    fontSize: 'clamp(42px, 4.5vw, 64px)',
    lineHeight: 1,
    [theme.breakpoints.down('sm')]: { fontSize: 'clamp(38px, 11vw, 50px)' },
}));
const Section = styled('section')(({ theme }) => ({
    padding: 'clamp(76px, 9vw, 128px) 0',
    '& + &': { paddingTop: 0 },
    [theme.breakpoints.down('sm')]: { padding: '68px 0' },
}));
const TwoColumn = styled('div')(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.05fr) minmax(280px, .95fr)',
    gap: 'clamp(36px, 8vw, 128px)',
    alignItems: 'center',
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr' },
}));
const Copy = styled('div')(({ theme }) => ({
    '& p': { margin: '18px 0 0', color: tokens.color.neutral700, fontSize: 18, lineHeight: 1.7 },
    '& p + p': { marginTop: 14 },
    [theme.breakpoints.down('sm')]: { '& p': { fontSize: 16 } },
}));
const Art = styled('div')(({ theme }) => ({
    position: 'relative',
    minHeight: 360,
    borderRadius: 28,
    overflow: 'hidden',
    background: tokens.color.ink900,
    '& img': { width: '100%', height: '100%', objectFit: 'cover' },
    [theme.breakpoints.down('md')]: { minHeight: 280 },
}));
const SectionHeader = styled('div')({ maxWidth: 760, marginBottom: 42, '& p': { margin: '18px 0 0', color: tokens.color.neutral700, fontSize: 18, lineHeight: 1.65 } });
const ProcessSection = styled('section')(({ theme }) => ({
    padding: 'clamp(76px, 9vw, 128px) 0',
    backgroundImage: `linear-gradient(135deg, ${alpha(tokens.color.uv300, 0.09)}, ${alpha(tokens.color.uv500, 0.035)})`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    [theme.breakpoints.down('sm')]: { padding: '68px 0' },
}));
const ProcessGrid = styled('ol')(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '72px 32px',
    padding: '32px 0 0',
    margin: 0,
    listStyle: 'none',
    [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr', gap: 60 },
}));
const ProcessCard = styled('li')(({ theme }) => ({
    position: 'relative',
    minHeight: 220,
    padding: '70px 28px 30px',
    border: `1px solid ${alpha(tokens.color.uv500, 0.16)}`,
    borderRadius: 24,
    backgroundColor: tokens.color.neutral0,
    boxShadow: `0 12px 32px ${alpha(tokens.color.uv800, 0.09)}`,
    '&::after': {
        content: '""',
        position: 'absolute',
        left: '100%',
        top: '50%',
        width: 32,
        height: 8,
        background: `linear-gradient(90deg, ${tokens.color.uv300}, ${tokens.color.uv500})`,
        mask: 'radial-gradient(circle, #000 2px, transparent 2.5px) left center / 9px 8px repeat-x',
        WebkitMask: 'radial-gradient(circle, #000 2px, transparent 2.5px) left center / 9px 8px repeat-x',
        pointerEvents: 'none',
        transform: 'scaleX(var(--connector-progress, 1))',
        transformOrigin: 'left center',
    },
    '&:nth-of-type(3n)::after': { display: 'none' },
    [theme.breakpoints.down('md')]: {
        '&:nth-of-type(3n)::after': { display: 'block' },
        '&:nth-of-type(2n)::after': { display: 'none' },
    },
    [theme.breakpoints.down('sm')]: {
        minHeight: 0,
        padding: '68px 24px 28px',
        '&:nth-of-type(n)::after': {
            display: 'block',
            top: '100%',
            left: 'calc(50% - 4px)',
            width: 8,
            height: 60,
            transform: 'scaleY(var(--connector-progress, 1))',
            transformOrigin: 'center top',
            background: `linear-gradient(180deg, ${tokens.color.uv300}, ${tokens.color.uv500})`,
            mask: 'radial-gradient(circle, #000 2px, transparent 2.5px) center top / 8px 9px repeat-y',
            WebkitMask: 'radial-gradient(circle, #000 2px, transparent 2.5px) center top / 8px 9px repeat-y',
        },
        '&:last-child::after': { display: 'none' },
    },
}));
const ProcessIcon = styled('span')(({ theme }) => ({
    position: 'absolute',
    top: -34,
    left: 24,
    display: 'grid',
    placeItems: 'center',
    width: 68,
    height: 68,
    border: `4px solid ${tokens.color.neutral0}`,
    borderRadius: '50%',
    color: tokens.color.uv500,
    background: `linear-gradient(145deg, ${tokens.color.neutral0}, ${alpha(tokens.color.uv300, 0.18)})`,
    boxShadow: `0 6px 18px ${alpha(tokens.color.uv500, 0.15)}`,
    '& svg': { width: 32, height: 32 },
    [theme.breakpoints.down('sm')]: { left: 20 },
}));
const ProcessNumber = styled('span')({
    position: 'absolute',
    top: -18,
    left: 112,
    display: 'grid',
    placeItems: 'center',
    minWidth: 56,
    height: 34,
    padding: '0 10px',
    borderRadius: tokens.radius.full,
    background: `linear-gradient(115deg, ${tokens.color.uv800}, ${tokens.color.uv800} 55%, ${tokens.color.uv500} 180%)`,
    color: tokens.color.neutral0,
    fontFamily: tokens.font.body,
    fontSize: 15,
    fontWeight: 700,
    boxShadow: `0 5px 12px ${alpha(tokens.color.uv500, 0.2)}`,
});
const ProcessTitle = styled(Heading)({
    color: tokens.color.uv800,
    fontSize: 22,
    lineHeight: 1.25,
    textTransform: 'none',
});
const ProcessDescription = styled('p')({
    margin: '12px 0 0',
    color: tokens.color.neutral700,
    fontFamily: tokens.font.body,
    fontSize: 16,
    lineHeight: 1.6,
});
const PurposeCard = styled('article')(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: 'clamp(32px, 4vw, 56px)',
    border: `1px solid ${alpha(tokens.color.uv800, 0.12)}`,
    borderRadius: tokens.radius.xl,
    backgroundColor: tokens.color.neutral0,
    color: tokens.color.uv800,
    '& p': { margin: '24px 0 0', maxWidth: '58ch', fontFamily: tokens.font.body, fontSize: 18, lineHeight: 1.7, color: tokens.color.neutral700 },
    transition: `background-color ${tokens.motion.base} ${tokens.motion.ease}, color ${tokens.motion.base} ${tokens.motion.ease}`,
    '&:hover, &:focus-visible, &:focus-within': {
        backgroundColor: tokens.color.uv800,
        color: tokens.color.neutral0,
        '& p': { color: tokens.color.neutral0 },
        '& > span': { backgroundColor: tokens.color.neutral0, color: tokens.color.uv800 },
    },
    '&:focus-visible': { outline: `3px solid ${tokens.color.uv300}`, outlineOffset: 4 },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    [theme.breakpoints.down('sm')]: { padding: 28, '& p': { fontSize: 16 } },
}));
const MissionCard = styled(PurposeCard)({
    backgroundColor: tokens.color.uv800,
    color: tokens.color.neutral0,
    borderColor: tokens.color.uv800,
    '& p': { color: alpha(tokens.color.neutral0, 0.88) },
});
const PurposeIcon = styled('span')({
    display: 'grid',
    placeItems: 'center',
    width: 64,
    height: 64,
    marginBottom: 32,
    border: `1px solid ${alpha(tokens.color.uv300, 0.4)}`,
    borderRadius: tokens.radius.lg,
    color: tokens.color.uv300,
    '& svg': { width: 32, height: 32 },
});
const PurposeHeading = styled(Heading)({
    color: 'inherit',
    fontSize: 'clamp(28px, 3vw, 40px)',
    lineHeight: 1.2,
    textTransform: 'none',
});
const AccentSection = styled(Section)({ backgroundColor: alpha(tokens.color.uv300, 0.055) });
const SplitCards = styled('div')(({ theme }) => ({
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: tokens.space[6], alignItems: 'stretch',
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr' },
}));
const ProcessClosing = styled(Heading)({
    width: 'fit-content',
    maxWidth: '100%',
    margin: '48px auto 0',
    padding: '16px 28px',
    border: `1px solid ${alpha(tokens.color.uv500, 0.16)}`,
    borderRadius: tokens.radius.full,
    backgroundColor: alpha(tokens.color.uv300, 0.08),
    color: tokens.color.uv800,
    fontSize: 'clamp(18px, 2vw, 24px)',
    textAlign: 'center',
    textTransform: 'none',
});
const NumberGrid = styled('div')(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    overflow: 'hidden',
    borderRadius: tokens.radius.xl,
    backgroundColor: tokens.color.uv800,
    backgroundImage: `linear-gradient(120deg, ${tokens.color.uv800}, ${tokens.color.ink900}), linear-gradient(${alpha(tokens.color.neutral0, 0.05)} 1px, transparent 1px), linear-gradient(90deg, ${alpha(tokens.color.neutral0, 0.05)} 1px, transparent 1px)`,
    backgroundSize: '100% 100%, 40px 40px, 40px 40px',
    backgroundBlendMode: 'normal, screen, screen',
    boxShadow: tokens.shadow.lg,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
}));
const Metric = styled('div')(({ theme }) => ({
    padding: '56px 24px',
    color: tokens.color.neutral0,
    textAlign: 'center',
    borderRight: `1px solid ${alpha(tokens.color.neutral0, 0.18)}`,
    '&:last-child': { borderRight: 0 },
    '& strong': { display: 'block', fontFamily: tokens.font.display, fontSize: 'clamp(36px, 4vw, 56px)', lineHeight: 1.1, fontWeight: 700 },
    '& span': { display: 'block', marginTop: 14, color: alpha(tokens.color.neutral0, 0.78), lineHeight: 1.35 },
    [theme.breakpoints.down('md')]: {
        padding: '40px 20px',
        '&:nth-of-type(2)': { borderRight: 0 },
        '&:nth-of-type(-n+2)': { borderBottom: `1px solid ${alpha(tokens.color.neutral0, 0.18)}` },
    },
    [theme.breakpoints.down('sm')]: { padding: '32px 12px', '& strong': { fontSize: 'clamp(30px, 8vw, 42px)' } },
}));

export default function AboutPage() {
    const pageRef = useRef<HTMLElement>(null);
    useAboutAnimations(pageRef);

    return <AboutMain ref={pageRef}>
        <Hero data-about-hero><HeroBackground data-about-hero-background aria-hidden="true" /><Container maxWidth="xl"><HeroContent><HeroHeading variant="h1">Our Brand Foundation</HeroHeading><Typography component="p">Tresmind Solutions combines technology, creativity, and business understanding to build digital solutions that help organisations innovate, operate more effectively, and grow with confidence. Our brand is grounded in long-term value, practical innovation, and strong client partnerships.</Typography></HeroContent></Container></Hero>
        <Section data-about-who><Container maxWidth="xl"><TwoColumn><Copy><Heading variant="h2">Who we are</Heading><p>We are a team of Engineers, designers, developers, marketers and strategists who care about doing good work and doing it reliably. We work with startups, growing small and mid-sized businesses, and established companies across the United States, United Kingdom, Europe, Australia, the United Arab Emirates and Saudi Arabia.</p><p>Our approach is simple: understand the business goal first, then build the right solution, not just the requested feature.</p></Copy><Art data-about-image-mask><Image src="/images/Portfolio/portfolio-about-1.png" alt="Tresmind digital product work" fill sizes="(max-width: 960px) 100vw, 45vw" /></Art></TwoColumn></Container></Section>
        <ServiceCardsSection id="what-we-do-heading" title="What we do" items={serviceCards} initialVisibleCount={serviceCards.length} columns={3} useSharedCardHeading />
        <AccentSection data-about-purpose><Container maxWidth="xl"><SplitCards>
            <PurposeCard tabIndex={0}><PurposeIcon aria-hidden="true"><TravelExploreIcon /></PurposeIcon><PurposeHeading variant="h2" gradient={false}>Our Vision</PurposeHeading><p>To become a globally recognised technology company that empowers businesses through innovative software, intelligent applications, and AI-driven solutions, creating lasting digital impact and shaping the future of technology.</p></PurposeCard>
            <MissionCard tabIndex={0}><PurposeIcon aria-hidden="true"><RocketLaunchIcon /></PurposeIcon><PurposeHeading variant="h2" gradient={false}>Our Mission</PurposeHeading><p>To transform business ideas into reliable, scalable, and innovative digital solutions by combining technology, creativity, and expertise. We are committed to helping businesses grow, simplifying complex challenges, building long-term client partnerships, and delivering technology that creates measurable value.</p></MissionCard>
        </SplitCards></Container></AccentSection>
        <CoreValuesSection />
        <ProcessSection data-about-process aria-labelledby="about-process-heading"><Container maxWidth="xl"><SectionHeader><Heading id="about-process-heading" variant="h2">The Way We Deliver</Heading><p>A collaborative approach to designing, developing, and delivering solutions that make a difference.</p></SectionHeader><ProcessGrid data-about-process-grid>{process.map(([title, description], index) => {
            const Icon = processIcons[index];
            return <ProcessCard key={title} data-about-step><ProcessIcon data-about-step-icon aria-hidden="true"><Icon /></ProcessIcon><ProcessNumber data-about-step-number aria-hidden="true">0{index + 1}</ProcessNumber><ProcessTitle variant="h4" component="h3" gradient={false}>{title}</ProcessTitle><ProcessDescription>{description}</ProcessDescription></ProcessCard>;
        })}</ProcessGrid><ProcessClosing data-about-process-closing variant="h4" component="p" gradient={false}>Your Vision. Our Expertise.</ProcessClosing></Container></ProcessSection>
        <WhyTresmindSection />
        <Section><Container maxWidth="xl"><SectionHeader><Heading data-about-track-heading variant="h2">Our track record</Heading></SectionHeader><NumberGrid data-about-metrics>{metrics.map(([value, label]) => <Metric key={label} role="group" aria-label={`${value} ${label}`}><strong data-about-counter aria-hidden="true">{value}</strong><span>{label}</span></Metric>)}</NumberGrid></Container></Section>
        <ContactCta heading="Let's build something together" description="Have a project in mind? Tell us what you need and we'll get back to you with ideas and a clear plan." buttonLabel="Start Your Project" buttonHref="/contact" email="info@tresmind.com" />
    </AboutMain>;
}
