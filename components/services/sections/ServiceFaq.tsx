'use client';

import Container from '@mui/material/Container';
import { alpha, styled } from '@mui/material/styles';

import Heading from '@/components/common/Heading';
import type { ServiceFaqData } from '@/data/services/types';
import { tokens } from '@/theme/theme';

const Section = styled('section')(({ theme }) => ({
    padding: '80px 0',
    backgroundColor: tokens.color.neutral0,
    [theme.breakpoints.down('sm')]: { padding: '56px 0' },
}));

const Question = styled('summary')({
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '20px',
    lineHeight: 1.4,
    padding: tokens.space[5],
    color: tokens.color.uv800,
    borderRadius: tokens.radius.lg,
    '&:hover': { backgroundColor: alpha(tokens.color.uv300, 0.06) },
    '&:focus-visible': { outline: `3px solid ${tokens.color.uv500}`, outlineOffset: 3 },
    '&::marker': { color: tokens.color.uv800 },
});

const Item = styled('details')({
    border: `1px solid ${tokens.color.borderSubtle}`,
    borderRadius: tokens.radius.lg,
    marginTop: tokens.space[4],
    '&[open]': { borderColor: tokens.color.uv800, backgroundColor: alpha(tokens.color.uv300, 0.04) },
    '& p': { margin: 0, padding: `0 ${tokens.space[5]} ${tokens.space[5]}`, maxWidth: '80ch', color: tokens.color.neutral700, fontFamily: tokens.font.body, lineHeight: 1.7 },
});

export default function ServiceFaq({ data }: { data: ServiceFaqData }) {
    return (
        <Section aria-labelledby="service-faq-heading">
            <Container maxWidth="xl">
                <Heading id="service-faq-heading" variant="h2">{data.title}</Heading>
                {data.items.map((item) => (
                    <Item key={item.question}>
                        <Question>{item.question}</Question>
                        <p>{item.answer}</p>
                    </Item>
                ))}
            </Container>
        </Section>
    );
}
