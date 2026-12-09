'use client';

import Container from '@mui/material/Container';
import { alpha, styled } from '@mui/material/styles';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import BalanceOutlinedIcon from '@mui/icons-material/BalanceOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';

import Heading from '@/components/common/Heading';
import { tokens } from '@/theme/theme';

const coreValues = [
    { title: 'Innovation', description: 'Embrace emerging technologies and continuously improve.', Icon: LightbulbOutlinedIcon },
    { title: 'Quality', description: 'Deliver reliable, scalable, and high-quality solutions.', Icon: VerifiedOutlinedIcon },
    { title: 'Integrity', description: 'Maintain honesty, transparency, and accountability.', Icon: BalanceOutlinedIcon },
    { title: 'Collaboration', description: 'Work together to achieve shared success.', Icon: GroupsOutlinedIcon },
    { title: 'Client Success', description: 'Understand client needs and prioritise business outcomes.', Icon: TrackChangesOutlinedIcon },
    { title: 'Continuous Learning', description: 'Develop people, skills, and technological capabilities.', Icon: MenuBookOutlinedIcon },
    { title: 'Ownership', description: 'Take responsibility for commitments and results.', Icon: TaskAltOutlinedIcon },
] as const;

const Section = styled('section')(({ theme }) => ({
    padding: 'clamp(76px, 9vw, 128px) 0',
    backgroundColor: tokens.color.neutral0,
    [theme.breakpoints.down('sm')]: { padding: '68px 0' },
}));

const SectionHeading = styled(Heading)({
    marginBottom: tokens.space[12],
    textAlign: 'center',
});

const ValuesList = styled('ul')(({ theme }) => ({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'stretch',
    gap: tokens.space[6],
    margin: 0,
    padding: 0,
    listStyle: 'none',
    [theme.breakpoints.down('sm')]: { gap: tokens.space[4] },
}));

const ValueCard = styled('li')(({ theme }) => ({
    flex: `0 0 calc((100% - 3 * ${tokens.space[6]}) / 4)`,
    minWidth: 0,
    boxSizing: 'border-box',
    padding: tokens.space[8],
    border: `1px solid ${alpha(tokens.color.uv800, 0.1)}`,
    borderRadius: tokens.radius.lg,
    backgroundColor: alpha(tokens.color.uv300, 0.035),
    transition: `border-color ${tokens.motion.base} ${tokens.motion.ease}`,
    '@media (hover: hover)': {
        '&:hover': { borderColor: alpha(tokens.color.uv500, 0.45) },
    },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    [theme.breakpoints.down('lg')]: {
        flexBasis: `calc((100% - ${tokens.space[6]}) / 2)`,
    },
    [theme.breakpoints.down('sm')]: {
        flexBasis: '100%',
        padding: tokens.space[6],
    },
}));

const IconFrame = styled('span')({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
    marginBottom: tokens.space[6],
    borderLeft: `2px solid ${tokens.color.uv300}`,
    borderRadius: `0 ${tokens.radius.md} ${tokens.radius.md} 0`,
    backgroundColor: alpha(tokens.color.uv500, 0.07),
    color: tokens.color.uv800,
    '& svg': { width: 28, height: 28 },
});

const ValueHeading = styled(Heading)({
    marginBottom: tokens.space[3],
    color: tokens.color.uv800,
    fontSize: 22,
    lineHeight: 1.3,
    textTransform: 'none',
});

const Description = styled('p')({
    margin: 0,
    color: tokens.color.neutral700,
    fontFamily: tokens.font.body,
    fontSize: 16,
    lineHeight: 1.65,
    overflowWrap: 'anywhere',
});

export default function CoreValuesSection() {
    return (
        <Section aria-labelledby="about-core-values-heading">
            <Container maxWidth="xl">
                <SectionHeading id="about-core-values-heading" variant="h2">Our Core Values</SectionHeading>
                <ValuesList role="list">
                    {coreValues.map(({ title, description, Icon }) => (
                        <ValueCard key={title}>
                            <IconFrame aria-hidden="true"><Icon /></IconFrame>
                            <ValueHeading variant="h4" component="h3" gradient={false}>{title}</ValueHeading>
                            <Description>{description}</Description>
                        </ValueCard>
                    ))}
                </ValuesList>
            </Container>
        </Section>
    );
}
