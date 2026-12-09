'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Container from '@mui/material/Container';
import { alpha, styled } from '@mui/material/styles';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import Heading from '@/components/common/Heading';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { tokens } from '@/theme/theme';
import ApplicationForm, { type CareerPosition } from './ApplicationForm';
import useCareersAnimations from './useCareersAnimations';

const culture = [
    { title: 'Collaboration', description: 'We share knowledge, support one another, and achieve more together.', Icon: GroupsOutlinedIcon },
    { title: 'Continuous Learning', description: 'We encourage professional growth and skill development.', Icon: MenuBookOutlinedIcon },
    { title: 'Innovation', description: 'We welcome fresh ideas and creative thinking.', Icon: LightbulbOutlinedIcon },
    { title: 'Ownership', description: 'We empower our people to take responsibility.', Icon: TaskAltOutlinedIcon },
    { title: 'Growth & Development', description: 'We provide opportunities to advance your career.', Icon: TrendingUpOutlinedIcon },
    { title: 'Recognition', description: 'We appreciate dedication and celebrate success.', Icon: WorkspacePremiumOutlinedIcon },
] as const;

const hiringSteps = [
    { title: 'Application Review', description: 'We review your application.', Icon: DescriptionOutlinedIcon },
    { title: 'Initial Interview', description: 'We discuss your experience.', Icon: ForumOutlinedIcon },
    { title: 'Skills Assessment', description: 'We evaluate your technical skills.', Icon: CodeOutlinedIcon },
    { title: 'Final Interview', description: 'We align on role and goals.', Icon: HandshakeOutlinedIcon },
    { title: 'Offer & Onboarding', description: 'Welcome to Tresmind!', Icon: RocketLaunchOutlinedIcon },
] as const;

const Main = styled('main')({ overflowX: 'clip', color: tokens.color.ink900 });
const Section = styled('section')(({ theme }) => ({
    padding: 'clamp(76px, 8vw, 120px) 0',
    scrollMarginTop: 112,
    [theme.breakpoints.down('sm')]: { padding: '64px 0', scrollMarginTop: 88 },
}));
const Hero = styled(Section)({
    position: 'relative',
    isolation: 'isolate',
    backgroundImage: "url('/images/services/Main/hero-background.jpg')",
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    '&::before': {
        content: '""', position: 'absolute', bottom: 0, left: 0, width: '100%', height: 300,
        background: "url('/images/services/faded-img.png') center bottom / cover no-repeat",
        pointerEvents: 'none', zIndex: -1,
    },
    borderBottom: `1px solid ${alpha(tokens.color.uv800, 0.08)}`,
});
const Split = styled('div')(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, .95fr)',
    alignItems: 'center',
    gap: 'clamp(32px, 5vw, 80px)',
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr' },
}));
const Eyebrow = styled('p')({
    display: 'inline-flex',
    alignItems: 'center',
    width: 'fit-content',
    padding: `${tokens.space[2]} ${tokens.space[4]}`,
    borderRadius: tokens.radius.full,
    backgroundColor: alpha(tokens.color.uv300, 0.1),
    border: `1px solid ${alpha(tokens.color.uv800, 0.1)}`,
    margin: `0 0 ${tokens.space[5]}`,
    fontFamily: tokens.font.body,
    fontSize: 14,
    fontWeight: 600,
    lineHeight: 1.4,
    color: tokens.color.uv800,
});
const HeroHeading = styled(Heading)(({ theme }) => ({
    fontSize: 'clamp(42px, 4.5vw, 68px)',
    lineHeight: 1.12,
    textTransform: 'none',
    [theme.breakpoints.down('sm')]: { fontSize: 'clamp(36px, 10vw, 48px)' },
}));
const BrandName = styled('span')({
    background: `linear-gradient(90deg, ${tokens.color.uv800} 20%, ${tokens.color.uv300} 80%)`,
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
});
const Copy = styled('p')(({ theme }) => ({
    margin: '24px 0 0',
    maxWidth: '64ch',
    fontFamily: tokens.font.body,
    color: tokens.color.neutral700,
    fontSize: 18,
    lineHeight: 1.7,
    [theme.breakpoints.down('sm')]: { fontSize: 16 },
}));
const Actions = styled('div')({ display: 'flex', flexWrap: 'wrap', gap: tokens.space[4], marginTop: tokens.space[8] });
const PhotoFrame = styled('div')({
    position: 'relative',
    width: '100%',
    aspectRatio: '1.18',
    borderRadius: tokens.radius.xl,
    overflow: 'hidden',
    backgroundColor: alpha(tokens.color.uv300, 0.06),
    '& img': { objectFit: 'cover' },
});
const CultureLayout = styled(Split)(({ theme }) => ({
    gridTemplateColumns: 'minmax(0, .8fr) minmax(0, 1.2fr)',
    alignItems: 'start',
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr' },
}));
const SectionHeading = styled(Heading)({ textTransform: 'none', lineHeight: 1.2 });
const CultureGrid = styled('ul')(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: tokens.space[5],
    listStyle: 'none',
    margin: 0,
    padding: 0,
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
}));
const CultureCard = styled('li')({
    minWidth: 0,
    padding: tokens.space[6],
    border: `1px solid ${alpha(tokens.color.uv800, 0.1)}`,
    borderRadius: tokens.radius.lg,
    backgroundColor: tokens.color.neutral0,
    transition: `border-color ${tokens.motion.base} ${tokens.motion.ease}, box-shadow ${tokens.motion.base} ${tokens.motion.ease}`,
    '@media (hover: hover)': { '&:hover': { borderColor: alpha(tokens.color.uv500, 0.45), boxShadow: tokens.shadow.sm } },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
});
const CultureIcon = styled('span')({
    display: 'inline-flex',
    paddingBottom: tokens.space[4],
    marginBottom: tokens.space[4],
    borderBottom: `2px solid ${alpha(tokens.color.uv300, 0.5)}`,
    color: tokens.color.uv500,
    '& svg': { width: 28, height: 28 },
});
const CardTitle = styled(Heading)({ fontSize: 22, lineHeight: 1.3, textTransform: 'none', color: tokens.color.uv800 });
const CardCopy = styled(Copy)({ marginTop: tokens.space[3], fontSize: 16 });
const ProcessSection = styled(Section)({
    backgroundColor: alpha(tokens.color.uv300, 0.055),
    borderBlock: `1px solid ${alpha(tokens.color.uv800, 0.08)}`,
});
const SectionIntro = styled('div')({ maxWidth: 850, marginBottom: tokens.space[12] });
const ProcessList = styled('ol')(({ theme }) => ({
    display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: tokens.space[6],
    listStyle: 'none', padding: 0, margin: 0,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr', gap: 0 },
}));
const ProcessStep = styled('li')(({ theme }) => ({
    position: 'relative', minWidth: 0,
    '&::after': {
        content: '""', position: 'absolute', top: 27, left: 56, right: `calc(0px - ${tokens.space[6]})`, height: 1,
        backgroundColor: tokens.color.uv300, transform: 'scaleX(var(--career-connector, 1))', transformOrigin: 'left center',
    },
    '&:last-child::after': { display: 'none' },
    [theme.breakpoints.down('md')]: {
        display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr)', gap: tokens.space[6], paddingBottom: tokens.space[8],
        '&::after': { top: 56, bottom: 0, left: 27, right: 'auto', width: 1, height: 'auto', transform: 'scaleY(var(--career-connector, 1))', transformOrigin: 'center top' },
    },
}));
const StepIcon = styled('span')(({ theme }) => ({
    display: 'grid', placeItems: 'center', width: 56, height: 56, marginBottom: tokens.space[6],
    borderRadius: tokens.radius.full, border: `1px solid ${alpha(tokens.color.uv500, 0.25)}`,
    backgroundColor: tokens.color.neutral0, color: tokens.color.uv800,
    '& svg': { width: 26, height: 26 },
    [theme.breakpoints.down('md')]: { marginBottom: 0 },
}));
const StepNumber = styled('span')({ display: 'block', marginBottom: tokens.space[2], fontFamily: tokens.font.mono, fontSize: 12, color: tokens.color.uv500 });
const PositionsLayout = styled(Split)({ alignItems: 'end' });
const JobList = styled('ul')({ display: 'grid', gap: tokens.space[4], listStyle: 'none', margin: '40px 0 0', padding: 0 });
const JobRow = styled('li')({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[5], padding: tokens.space[6], border: `1px solid ${tokens.color.borderSubtle}`, borderRadius: tokens.radius.lg });
const ApplicationSection = styled(Section)({ backgroundColor: alpha(tokens.color.uv300, 0.045) });
const ApplicationLayout = styled('div')({ display: 'grid', gap: tokens.space[12] });
const ApplicationCopy = styled(Split)({ alignItems: 'center' });
const ApplicationPhoto = styled(PhotoFrame)({ marginTop: tokens.space[10], aspectRatio: '1.35' });

export function OpenPositionsSection({ positions, onSelect }: { positions: readonly CareerPosition[]; onSelect: (id: string) => void }) {
    return <Section id="open-positions" aria-labelledby="careers-positions-heading" data-careers-positions>
        <Container maxWidth="xl">
            <PositionsLayout>
                <div><Eyebrow>Open Positions</Eyebrow><SectionHeading id="careers-positions-heading" variant="h2">Find Your Next Opportunity</SectionHeading><Copy>Explore opportunities to work with talented people, solve meaningful challenges, and build technology that makes an impact.</Copy></div>
                <Actions><SecondaryButton href="#application">Submit Your CV</SecondaryButton></Actions>
            </PositionsLayout>
            {positions.length > 0 && <JobList>{positions.map(position => <JobRow key={position.id} data-careers-job><CardTitle variant="h4" component="h3" gradient={false}>{position.title}</CardTitle><SecondaryButton href="#application" onClick={() => onSelect(position.id)}>Submit Your CV</SecondaryButton></JobRow>)}</JobList>}
        </Container>
    </Section>;
}

export default function CareersPage({ positions }: { positions: readonly CareerPosition[] }) {
    const pageRef = useRef<HTMLElement>(null);
    const [positionId, setPositionId] = useState('');
    useCareersAnimations(pageRef);

    return <Main ref={pageRef}>
        <Hero aria-labelledby="careers-heading" data-careers-hero><Container maxWidth="xl"><Split>
            <div><Eyebrow data-careers-hero-text>Careers</Eyebrow><HeroHeading id="careers-heading" variant="h1" gradient={false} data-careers-hero-text>Build Your Future With <BrandName>Tresmind</BrandName></HeroHeading><Copy data-careers-hero-text>Join a team where your ideas matter, your skills grow, and your contributions help shape the future of technology.</Copy><Actions data-careers-hero-text><PrimaryButton href="#open-positions">Explore Open Positions</PrimaryButton><SecondaryButton href="#application">Submit Your CV</SecondaryButton></Actions></div>
            <PhotoFrame data-careers-hero-image><Image src="/images/Portfolio/portfolio-about-2.png" alt="People discussing ideas around a meeting table" fill sizes="(max-width: 959px) 100vw, 46vw" /></PhotoFrame>
        </Split></Container></Hero>

        <Section aria-labelledby="careers-culture-heading" data-careers-culture><Container maxWidth="xl"><CultureLayout>
            <div data-careers-culture-intro><Eyebrow>Our Culture</Eyebrow><SectionHeading id="careers-culture-heading" variant="h2">Our Culture, Our Strength</SectionHeading><Copy>We believe a great workplace is built on collaboration, continuous learning, creativity, and mutual respect.</Copy><Copy>At Tresmind, we encourage people to take ownership, share ideas, challenge themselves, and grow together.</Copy><Actions><SecondaryButton href="/about#about-core-values-heading">Learn More</SecondaryButton></Actions></div>
            <CultureGrid role="list">{culture.map(({ title, description, Icon }) => <CultureCard key={title} data-careers-culture-card><CultureIcon aria-hidden="true"><Icon /></CultureIcon><CardTitle variant="h4" component="h3" gradient={false}>{title}</CardTitle><CardCopy>{description}</CardCopy></CultureCard>)}</CultureGrid>
        </CultureLayout></Container></Section>

        <ProcessSection aria-labelledby="careers-process-heading" data-careers-process><Container maxWidth="xl">
            <SectionIntro><Eyebrow>Our Hiring Process</Eyebrow><SectionHeading id="careers-process-heading" variant="h2">Your Journey to Tresmind</SectionHeading><Copy>We believe in a transparent and structured hiring process to find the right talent and give you the best experience.</Copy></SectionIntro>
            <ProcessList>{hiringSteps.map(({ title, description, Icon }, index) => <ProcessStep key={title} data-careers-step><StepIcon aria-hidden="true"><Icon /></StepIcon><div data-careers-step-copy><StepNumber aria-hidden="true">0{index + 1}</StepNumber><CardTitle variant="h4" component="h3" gradient={false}>{title}</CardTitle><CardCopy>{description}</CardCopy></div></ProcessStep>)}</ProcessList>
        </Container></ProcessSection>

        <OpenPositionsSection positions={positions} onSelect={setPositionId} />

        <ApplicationSection id="application" aria-labelledby="careers-application-heading" data-careers-application><Container maxWidth="xl"><ApplicationLayout>
            <ApplicationCopy data-careers-application-copy><div><Eyebrow>Apply Now</Eyebrow><SectionHeading id="careers-application-heading" variant="h2">Take the First Step Toward Your Future</SectionHeading><Copy>Haven&apos;t found the right opportunity?</Copy><Copy>We would still love to hear from you. Share your details and let&apos;s explore possibilities together.</Copy></div><ApplicationPhoto><Image src="/images/Portfolio/portfolio-about-1.png" alt="A professional conversation across a meeting table" fill sizes="(max-width: 959px) 100vw, 38vw" /></ApplicationPhoto></ApplicationCopy>
            <ApplicationForm positions={positions} positionId={positionId} onPositionChange={setPositionId} />
        </ApplicationLayout></Container></ApplicationSection>
    </Main>;
}
