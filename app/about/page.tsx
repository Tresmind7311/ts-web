'use client';

import Image from 'next/image';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

import Heading from '@/components/common/Heading';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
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

const benefits = [
    ['One team for everything', 'Design, development, AI, marketing and branding in one place.'],
    ['Clear communication', 'Regular updates, a dedicated point of contact, and no surprises.'],
    ['Built around your goals', 'Every decision is tied to business results.'],
    ['Quality first', 'Testing and review at every stage before anything goes live.'],
    ['Long-term partnership', 'We stay with you after launch.'],
] as const;

const metrics = [
    ['2018', 'Year founded'],
    ['1500+', 'Projects delivered'],
    ['1100+', 'Clients served'],
    ['15+', 'Countries'],
] as const;

const Hero = styled('section')(({ theme }) => ({
    padding: 'clamp(150px, 18vw, 230px) 0 clamp(88px, 10vw, 144px)',
    background: 'linear-gradient(135deg, #071463 0%, #123a82 58%, #0db0dc 145%)',
    color: '#fff',
    [theme.breakpoints.down('sm')]: { paddingTop: 126 },
}));
const HeroContent = styled('div')(({ theme }) => ({
    maxWidth: 820,
    '& p': { margin: '24px 0 0', maxWidth: 700, fontSize: 'clamp(19px, 2vw, 26px)', lineHeight: 1.55 },
    '& .MuiTypography-root': { color: '#fff' },
    [theme.breakpoints.down('sm')]: { '& p': { fontSize: 18 } },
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
const Grid = styled('div')(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 18,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
}));
const Card = styled('article')(({ theme }) => ({
    padding: '28px 26px',
    border: `1px solid ${tokens.color.borderSubtle}`,
    borderRadius: 20,
    background: '#fff',
    '& h3': { margin: 0, color: tokens.color.ink900, fontSize: 20, lineHeight: 1.3 },
    '& p': { margin: '12px 0 0', color: tokens.color.neutral700, lineHeight: 1.6 },
    '& a': { color: 'inherit', textDecoration: 'none' },
    '&:hover': { borderColor: tokens.color.uv300, boxShadow: '0 14px 38px rgba(7, 20, 99, .08)' },
    [theme.breakpoints.down('sm')]: { padding: 24 },
}));
const AccentSection = styled(Section)({ background: '#f5faff' });
const SplitCards = styled('div')(({ theme }) => ({
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18,
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
}));
const NumberGrid = styled('div')(({ theme }) => ({
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(2, 1fr)' },
}));
const Metric = styled('div')(({ theme }) => ({
    padding: '26px 20px', borderRadius: 18, background: tokens.color.ink900, color: '#fff',
    '& strong': { display: 'block', fontSize: 'clamp(30px, 4vw, 48px)', lineHeight: 1 },
    '& span': { display: 'block', marginTop: 10, color: '#c8e8f7', lineHeight: 1.35 },
    [theme.breakpoints.down('sm')]: { padding: 20 },
}));
const Cta = styled('section')(({ theme }) => ({
    padding: 'clamp(72px, 9vw, 120px) 0', textAlign: 'center',
    background: 'linear-gradient(135deg, #071463, #0b8eaf)', color: '#fff',
    '& p': { maxWidth: 620, margin: '18px auto 0', fontSize: 19, lineHeight: 1.6 },
    '& .actions': { display: 'flex', justifyContent: 'center', gap: 14, marginTop: 30, flexWrap: 'wrap' },
    '& .MuiButton-root': { minWidth: 170 },
    '& .MuiButton-root:last-child': { color: '#fff', borderColor: '#fff' },
    [theme.breakpoints.down('sm')]: { '& .actions': { alignItems: 'stretch', flexDirection: 'column', maxWidth: 320, marginLeft: 'auto', marginRight: 'auto' } },
}));

export default function AboutPage() {
    return <main>
        <Hero><Container maxWidth="xl"><HeroContent><Heading variant="h1" gradient={false}>About Tresmind Solutions</Heading><Typography component="p">We help businesses build, automate and grow with technology that works.</Typography></HeroContent></Container></Hero>
        <Section><Container maxWidth="xl"><TwoColumn><Copy><p>Tresmind Solutions is a digital services company that designs and builds websites, apps and AI-powered solutions for businesses that want to move faster and compete smarter. From a first idea to a finished product and beyond, we bring strategy, design and engineering together under one roof.</p><Heading variant="h2">Who we are</Heading><p>We are a team of Engineers, designers, developers, marketers and strategists who care about doing good work and doing it reliably. We work with startups, growing small and mid-sized businesses, and established companies across the United States, United Kingdom, Europe, Australia, the United Arab Emirates and Saudi Arabia.</p><p>Our approach is simple: understand the business goal first, then build the right solution, not just the requested feature.</p></Copy><Art><Image src="/images/Portfolio/portfolio-about-1.png" alt="Tresmind digital product work" fill sizes="(max-width: 960px) 100vw, 45vw" /></Art></TwoColumn></Container></Section>
        <ServiceCardsSection id="what-we-do-heading" title="What we do" items={serviceCards} initialVisibleCount={serviceCards.length} columns={3} />
        <AccentSection><Container maxWidth="xl"><SplitCards><Card><Heading variant="h2">Our mission</Heading><p>To give every business, whatever its size, access to technology and design that drives measurable growth.</p></Card><Card><Heading variant="h2">Our vision</Heading><p>To be a trusted long-term technology partner for businesses in every market we serve.</p></Card></SplitCards></Container></AccentSection>
        <Section><Container maxWidth="xl"><SectionHeader><Heading variant="h2">How we work</Heading></SectionHeader><Grid>{process.map(([title, description], index) => <Card key={title}><Typography component="span" sx={{ color: tokens.color.uv500, fontWeight: 700 }}>0{index + 1}</Typography><h3>{title}</h3><p>{description}</p></Card>)}</Grid></Container></Section>
        <AccentSection><Container maxWidth="xl"><SectionHeader><Heading variant="h2">Why clients choose Tresmind</Heading></SectionHeader><Grid>{benefits.map(([title, description]) => <Card key={title}><h3>{title}</h3><p>{description}</p></Card>)}</Grid></Container></AccentSection>
        <Section><Container maxWidth="xl"><SectionHeader><Heading variant="h2">Our track record</Heading></SectionHeader><NumberGrid>{metrics.map(([value, label]) => <Metric key={label}><strong>{value}</strong><span>{label}</span></Metric>)}</NumberGrid></Container></Section>
        <Cta><Container maxWidth="xl"><Heading variant="h2" gradient={false}>Let&apos;s build something together</Heading><p>Have a project in mind? Tell us what you need and we&apos;ll get back to you with ideas and a clear plan.</p><div className="actions"><PrimaryButton component="a" href="/contact">Start Your Project</PrimaryButton><SecondaryButton component="a" href="mailto:info@tresmind.com">info@tresmind.com</SecondaryButton></div></Container></Cta>
    </main>;
}
