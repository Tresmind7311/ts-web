'use client';

import Link from 'next/link';
import Container from '@mui/material/Container';
import { styled } from '@mui/material/styles';
import Heading from '@/components/common/Heading';
import { PrimaryButton } from '@/components/common/Button';
import { tokens } from '@/theme/theme';

const Section = styled('section')({
    padding: 'clamp(64px, 7vw, 96px) 0',
    color: tokens.color.neutral700,
    fontFamily: tokens.font.body,
    '& p': { marginTop: tokens.space[6], lineHeight: 1.65, maxWidth: '780px' },
});

const DetailsGrid = styled(Container)(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: tokens.space[6],
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr' },
}));

const DetailCard = styled('div')(({ theme }) => ({
    minWidth: 0,
    padding: 'clamp(28px, 3vw, 44px)',
    borderRadius: tokens.radius.xl,
    border: `1px solid ${tokens.color.neutral100}`,
    background: tokens.color.neutral0,
    boxShadow: tokens.shadow.sm,
    '& h2': { marginBottom: tokens.space[5] },
    [theme.breakpoints.down('sm')]: { borderRadius: '20px' },
}));

const DetailList = styled('ul')({
    listStyle: 'none',
    padding: 0,
    margin: 0,
    '& li': { padding: '14px 0', lineHeight: 1.8 },
    '& li:not(:last-child)': { borderBottom: `1px solid ${tokens.color.neutral100}` },
});

const Explainer = styled(Section)({ background: tokens.color.neutral0 });

const TextLink = styled(Link)({
    color: tokens.color.uv500,
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
    '&:hover': { color: tokens.color.uv800 },
    '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: '4px' },
});

const Closing = styled(Section)({
    background: `${tokens.color.uv800} url('/footer-bg.jpg') top center / cover no-repeat`,
    color: tokens.color.neutral0,
});

const Actions = styled('div')({ marginTop: tokens.space[8] });

const RelatedServices = styled(Container)<{ component?: React.ElementType }>({
    paddingTop: tokens.space[8],
    paddingBottom: tokens.space[8],
    '& ul': { display: 'flex', flexWrap: 'wrap', gap: tokens.space[6], listStyle: 'none', padding: 0, margin: 0 },
    '& a': { display: 'inline-flex', alignItems: 'center', minHeight: '44px' },
});

export function GraphicDesignDetails() {
    return <>
        <Section aria-labelledby="graphic-deliverables graphic-use-cases">
        <DetailsGrid maxWidth="xl">
            <DetailCard>
            <Heading id="graphic-deliverables" variant="h2">What you get</Heading>
            <DetailList>
                <li>Design concepts based on your brief</li>
                <li>Revisions within agreed review rounds</li>
                <li>Final files in agreed print and digital formats</li>
                <li>Editable source files where included in scope</li>
                <li>Usage notes for your team where needed</li>
            </DetailList>
            </DetailCard>
            <DetailCard>
            <Heading id="graphic-use-cases" variant="h2">Who uses our design services</Heading>
            <DetailList>
                <li>Startups preparing a logo and launch materials</li>
                <li>Marketing teams planning campaign and social graphics</li>
                <li>Product teams designing or refreshing web and app interfaces</li>
                <li>Retail brands preparing packaging and point-of-sale materials</li>
            </DetailList>
            </DetailCard>
        </DetailsGrid>
        </Section>
        <Explainer aria-labelledby="graphic-explainer">
        <Container maxWidth="xl">
            <Heading id="graphic-explainer" variant="h2">Logo design or complete branding?</Heading>
            <p>A logo is one mark that identifies a business. <TextLink href="/services/graphic-designing/complete-branding">Complete Branding</TextLink> also covers positioning, voice, visual identity and guidelines. If you need static product visuals, explore <TextLink href="/services/graphic-designing/3d-modeling">3D Modeling</TextLink>. For movement and storytelling, explore <TextLink href="/services/graphic-designing/2d-3d-animation">2D/3D Animation</TextLink>. Choose the scope after reviewing where each asset will appear and who will use it.</p>
        </Container>
        </Explainer>
    </>;
}

export function GraphicDesignClosing() {
    return <>
        <Closing aria-labelledby="graphic-contact">
        <Container maxWidth="xl">
            <Heading id="graphic-contact" variant="h2" gradient={false} color={tokens.color.neutral0}>Need design that works everywhere?</Heading>
            <p>Tell us what you are creating and where the designs will be used.</p>
            <Actions><PrimaryButton href="/contact" backgroundColor={tokens.color.neutral0} textColor={tokens.color.uv800}>Start a design project</PrimaryButton></Actions>
        </Container>
        </Closing>
        <RelatedServices component="nav" maxWidth="xl" aria-label="Related graphic design services"><ul>
            <li><TextLink href="/services/graphic-designing/2d-3d-animation">2D/3D Animation</TextLink></li>
            <li><TextLink href="/services/graphic-designing/3d-modeling">3D Modeling</TextLink></li>
            <li><TextLink href="/services/graphic-designing/complete-branding">Complete Branding</TextLink></li>
        </ul></RelatedServices>
    </>;
}
