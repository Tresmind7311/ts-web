'use client';

import Image from 'next/image';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';

import { tokens } from '@/theme/theme';
import Heading from '@/components/common/Heading';

export interface ServiceContentCardItem {
    id: string;
    title: string;
    description: string;
    image?: {
        src: string;
        alt: string;
    };
    href?: string;
}

interface ServiceContentCardProps {
    item: ServiceContentCardItem;
    showTextLink?: boolean;
    textLinkLabel?: string;
    useSharedHeading?: boolean;
}

const ImageWrap = styled(Box)({
    position: 'relative',
    width: '100%',
    aspectRatio: '3 / 2',
    marginTop: 'auto',
    flexShrink: 0,
    overflow: 'hidden',
    borderRadius: '18px',
    backgroundColor: tokens.color.neutral100,
});

const CardImage = styled(Image)({
    objectFit: 'cover',
    objectPosition: 'center',
    transition: `transform ${tokens.motion.slow} ${tokens.motion.ease}`,
});

const Arrow = styled(Box)({
    position: 'absolute',
    right: '14px',
    bottom: '14px',
    zIndex: 2,
    display: 'grid',
    placeItems: 'center',
    width: '46px',
    height: '46px',
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.uv300,
    color: tokens.color.neutral0,
    fontFamily: tokens.font.body,
    fontSize: '25px',
    lineHeight: 1,
    transition: `transform ${tokens.motion.base} ${tokens.motion.ease}`,
});

const Title = styled(Typography)<{ component?: React.ElementType }>(({ theme }) => ({
    margin: 0,
    fontFamily: tokens.font.display,
    fontSize: 'clamp(22px, 1.75vw, 30px)',
    fontWeight: 700,
    lineHeight: 1.06,
    letterSpacing: '-0.035em',
    color: tokens.color.uv800,

    [theme.breakpoints.down('sm')]: {
        fontSize: '22px',
    },
}));
const AboutTitle = styled(Heading)({
    fontSize: 'clamp(22px, 1.75vw, 30px)',
    lineHeight: 1.06,
    letterSpacing: '-0.035em',
    color: tokens.color.uv800,
    textTransform: 'none',
    '@media (max-width: 599.95px)': { fontSize: '22px' },
});

const Description = styled(Typography)<{ component?: React.ElementType }>({
    marginTop: '14px',
    fontFamily: tokens.font.body,
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: 1.55,
    color: tokens.color.neutral600,
});

const SeeMore = styled(Typography)<{ component?: React.ElementType }>({
    display: 'inline-block',
    width: 'fit-content',
    marginTop: '4px',
    fontFamily: tokens.font.body,
    fontSize: '13px',
    fontWeight: 500,
    lineHeight: 1.4,
    color: tokens.color.uv800,
    textDecoration: 'underline',
    textUnderlineOffset: '2px',
});

const cardBaseStyles = {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    height: '100%',
    padding: '26px 22px 22px',
    '& > p:last-of-type': { marginBottom: '22px' },
    '& > span': { marginBottom: '22px' },
    borderRadius: '22px',
    backgroundColor: tokens.color.neutral0,
    color: tokens.color.ink900,
    textDecoration: 'none',
    boxShadow: `0 10px 28px ${alpha(tokens.color.ink900, 0.08)}`,
    transition: [
        `transform ${tokens.motion.slow} ${tokens.motion.ease}`,
        `box-shadow ${tokens.motion.slow} ${tokens.motion.ease}`,
    ].join(', '),

    '&:hover': {
        transform: 'translateY(-8px)',
        boxShadow: `0 22px 52px ${alpha(tokens.color.ink900, 0.16)}`,
    },

    [`&:hover ${ImageWrap}`]: {
        '& img': {
            transform: 'scale(1.035)',
        },
    },

    [`&:hover ${Arrow}`]: {
        transform: 'translate(3px, -3px)',
    },
} as const;

const CardLink = styled(Link)(({ theme }) => ({
    ...cardBaseStyles,

    '&:focus-visible': {
        outline: `3px solid ${tokens.color.uv300}`,
        outlineOffset: '4px',
    },

    [theme.breakpoints.down('sm')]: {
        padding: '22px 18px 18px',
        borderRadius: '18px',
    },
}));

const CardArticle = styled(Box)<{ component?: React.ElementType }>(({ theme }) => ({
    ...cardBaseStyles,

    [theme.breakpoints.down('sm')]: {
        padding: '22px 18px 18px',
        borderRadius: '18px',
    },
}));

function CardContents({
    item,
    showTextLink = false,
    textLinkLabel = 'See more',
    useSharedHeading = false,
}: ServiceContentCardProps) {
    return (
        <>
            {useSharedHeading ? <AboutTitle variant="h4" component="h3" gradient={false}>{item.title}</AboutTitle> : <Title component="h3">{item.title}</Title>}

            <Description component="p">
                {item.description}
            </Description>

            {showTextLink && item.href ? (
                <SeeMore component="span">{textLinkLabel}</SeeMore>
            ) : null}

            {item.image ? (
                <ImageWrap>
                    <CardImage
                        src={item.image.src}
                        alt={item.image.alt}
                        fill
                        sizes="(max-width: 959px) 90vw, 31vw"
                    />

                    {item.href ? <Arrow aria-hidden="true">↗</Arrow> : null}
                </ImageWrap>
            ) : null}
        </>
    );
}

export default function ServiceContentCard({
    item,
    showTextLink = false,
    textLinkLabel,
    useSharedHeading,
}: ServiceContentCardProps) {
    if (item.href) {
        return (
            <CardLink href={item.href}>
                <CardContents
                    item={item}
                    showTextLink={showTextLink}
                    textLinkLabel={textLinkLabel}
                    useSharedHeading={useSharedHeading}
                />
            </CardLink>
        );
    }

    return (
        <CardArticle component="article">
            <CardContents
                item={item}
                showTextLink={showTextLink}
                textLinkLabel={textLinkLabel}
                useSharedHeading={useSharedHeading}
            />
        </CardArticle>
    );
}
