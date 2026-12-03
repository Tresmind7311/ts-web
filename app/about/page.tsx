'use client';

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
import ServiceCardsSection from '@/components/services/shared/ServiceCardsSection';
import { serviceList } from '@/data/services';
import { tokens } from '@/theme/theme';

const services = [
    { title: 'Website design', description: 'Modern, responsive websites built to convert visitors into customers.', slug: 'web-development' },
    { title: 'Web and mobile app development', description: 'Secure, scalable web apps and iOS and Android apps.', slug: 'mobile-app-development' },
    { title: 'AI solutions', description: 'Practical AI, such as chatbots, smart features and data-driven tools, that solves real business problems.', slug: 'ai-development' },
    { title: 'Workflow and process automation', description: 'Connecting your systems and automating repetitive work to save time and cost.', slug: 'software-development' },
    { title: 'Blockchain development', description: 'Smart contracts, dApps and blockchain integrations.', slug: 'blockchain-development' },
    { title: 'Digital marketing and SEO', description: 'Strategies that grow visibility, traffic and leads.', slug: 'digital-marketing' },
    { title: 'Graphic design', description: 'Complete branding, 2D/3D animation and 3D modeling.', slug: 'graphic-designing' },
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
    ['Discover', 'we learn your business, goals, audience and competitors.'],
    ['Plan', 'we define scope, timeline and the right technology.'],
    ['Design', 'we create user-friendly experiences and visuals that fit your brand.'],
    ['Build', 'we develop with clean, tested and scalable code.'],
    ['Launch', 'we deploy carefully and check that everything works.'],
    ['Support and grow', 'we keep improving, maintaining and scaling with you.'],
] as const;
const processIcons = [TravelExploreIcon, FactCheckIcon, PaletteIcon, CodeIcon, RocketLaunchIcon, SupportAgentIcon] as const;

const metrics = [
    ['2018', 'Year founded'],
    ['1500+', 'Projects delivered'],
    ['1100+', 'Clients served'],
    ['15+', 'Countries'],
] as const;

const Hero = styled('section')(({ theme }) => ({
    position: 'relative',
    minHeight: 'clamp(430px, 42vw, 570px)',
    overflow: 'hidden',
    background: "url('/images/contact-hero-background.jpg') center / cover no-repeat",
    [theme.breakpoints.down('md')]: { minHeight: 430 },
    [theme.breakpoints.down('sm')]: { minHeight: 440 },
}));
const HeroContent = styled('div')(({ theme }) => ({
    width: 'min(100%, 850px)',
    margin: '0 auto',
    paddingTop: 'clamp(72px, 7vw, 108px)',
    paddingBottom: 40,
    textAlign: 'center',
    '& p': { maxWidth: 780, margin: 'clamp(18px, 1.8vw, 24px) auto 0', fontFamily: tokens.font.body, fontSize: 'clamp(16px, 1.35vw, 19px)', lineHeight: 1.45, color: tokens.color.textmuted800 },
    [theme.breakpoints.down('md')]: { width: 'min(100%, 720px)', paddingTop: 72, '& p': { maxWidth: 670 } },
    [theme.breakpoints.down('sm')]: { paddingTop: 58, '& p': { marginTop: 18, fontSize: 15, lineHeight: 1.55 } },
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
    backgroundImage: `url('/images/grid-lines-2.png'), linear-gradient(135deg, ${alpha(tokens.color.uv300, 0.09)}, ${alpha(tokens.color.uv500, 0.035)})`,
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
const Card = styled('article')(({ theme }) => ({
    padding: '28px 26px',
    border: `1px solid ${tokens.color.borderSubtle}`,
    borderRadius: 20,
    background: tokens.color.neutral0,
    '& h3': { margin: 0, color: tokens.color.ink900, fontSize: 20, lineHeight: 1.3 },
    '& p': { margin: '12px 0 0', color: tokens.color.neutral700, lineHeight: 1.6 },
    '& a': { color: 'inherit', textDecoration: 'none' },
    '&:hover': { borderColor: tokens.color.uv300, boxShadow: `0 14px 38px ${alpha(tokens.color.uv800, 0.08)}` },
    [theme.breakpoints.down('sm')]: { padding: 24 },
}));
const AccentSection = styled(Section)({ background: '#f5faff' });
const SplitCards = styled('div')(({ theme }) => ({
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18,
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
}));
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
    return <main>
        <Hero><Container maxWidth="xl"><HeroContent><HeroHeading variant="h1">About Tresmind Solutions</HeroHeading><Typography component="p">We help businesses build, automate and grow with technology that works.</Typography><Typography component="p">Tresmind Solutions is a digital services company that designs and builds websites, apps and AI-powered solutions for businesses that want to move faster and compete smarter. From a first idea to a finished product and beyond, we bring strategy, design and engineering together under one roof.</Typography></HeroContent></Container></Hero>
        <Section><Container maxWidth="xl"><TwoColumn><Copy><Heading variant="h2">Who we are</Heading><p>We are a team of Engineers, designers, developers, marketers and strategists who care about doing good work and doing it reliably. We work with startups, growing small and mid-sized businesses, and established companies across the United States, United Kingdom, Europe, Australia, the United Arab Emirates and Saudi Arabia.</p><p>Our approach is simple: understand the business goal first, then build the right solution, not just the requested feature.</p></Copy><Art><Image src="/images/Portfolio/portfolio-about-1.png" alt="Tresmind digital product work" fill sizes="(max-width: 960px) 100vw, 45vw" /></Art></TwoColumn></Container></Section>
        <ServiceCardsSection id="what-we-do-heading" title="What we do" items={serviceCards} initialVisibleCount={serviceCards.length} columns={3} useSharedCardHeading />
        <AccentSection><Container maxWidth="xl"><SplitCards><Card><Heading variant="h2">Our mission</Heading><p>To give every business, whatever its size, access to technology and design that drives measurable growth.</p></Card><Card><Heading variant="h2">Our vision</Heading><p>To be a trusted long-term technology partner for businesses in every market we serve.</p></Card></SplitCards></Container></AccentSection>
        <ProcessSection aria-labelledby="about-process-heading"><Container maxWidth="xl"><SectionHeader><Heading id="about-process-heading" variant="h2">How we work</Heading></SectionHeader><ProcessGrid>{process.map(([title, description], index) => {
            const Icon = processIcons[index];
            return <ProcessCard key={title}><ProcessIcon aria-hidden="true"><Icon /></ProcessIcon><ProcessNumber aria-hidden="true">0{index + 1}</ProcessNumber><ProcessTitle variant="h4" component="h3" gradient={false}>{title}</ProcessTitle><ProcessDescription>{description}</ProcessDescription></ProcessCard>;
        })}</ProcessGrid></Container></ProcessSection>
        <WhyTresmindSection />
        <Section><Container maxWidth="xl"><SectionHeader><Heading variant="h2">Our track record</Heading></SectionHeader><NumberGrid>{metrics.map(([value, label]) => <Metric key={label}><strong>{value}</strong><span>{label}</span></Metric>)}</NumberGrid></Container></Section>
        <ContactCta heading="Let's build something together" description="Have a project in mind? Tell us what you need and we'll get back to you with ideas and a clear plan." buttonLabel="Start Your Project" buttonHref="/contact" email="info@tresmind.com" />
    </main>;
}
