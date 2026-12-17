'use client';

import { styled } from '@mui/material/styles';
import { PrimaryButton } from '@/components/common/Button';
import { tokens } from '@/theme/theme';

const Main = styled('main')({
  minHeight: '60vh',
  padding: 'clamp(64px, 10vw, 120px) 24px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  backgroundColor: tokens.color.neutral50,
  color: tokens.color.ink900,
  '& h1': {
    fontFamily: tokens.font.display,
    fontSize: 'clamp(36px, 6vw, 64px)',
    margin: '0 0 16px',
  },
  '& p': {
    fontFamily: tokens.font.body,
    fontSize: 16,
    margin: '0 0 32px',
  },
});

export default function NotFound() {
  return (
    <Main>
      <h1>Page not found</h1>
      <p>We couldn&apos;t find the page you&apos;re looking for.</p>
      <PrimaryButton component="a" href="/">Back to homepage</PrimaryButton>
    </Main>
  );
}
