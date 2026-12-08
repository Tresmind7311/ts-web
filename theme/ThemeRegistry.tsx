'use client';

import { ThemeProvider } from '@mui/material/styles';
import GlobalStyles from '@mui/material/GlobalStyles';
import CssBaseline from '@mui/material/CssBaseline';
import { usePathname } from 'next/navigation';
import NextAppDirEmotionCacheProvider from './EmotionCache';
import theme, { tokens } from './theme';

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
    const home = usePathname() === '/';
    return (
        <NextAppDirEmotionCacheProvider options={{ key: 'mui' }}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <GlobalStyles styles={{
                    body: {
                        '--content-gutter': tokens.space[5],
                        '--testimonials-gutter': home ? tokens.space[6] : 'var(--content-gutter)',
                        '--footer-gutter': home ? tokens.space[12] : 'var(--content-gutter)',
                        '--drawer-gutter': home ? '28px' : 'var(--content-gutter)',
                        [theme.breakpoints.up('sm')]: {
                            '--content-gutter': home ? tokens.space[5] : tokens.space[6],
                        },
                        [theme.breakpoints.up('md')]: {
                            '--content-gutter': home ? tokens.space[5] : tokens.space[10],
                        },
                        '@media (max-width: 600px)': {
                            '--footer-gutter': home ? tokens.space[5] : 'var(--content-gutter)',
                        },
                        ...(home && { [theme.breakpoints.down('sm')]: { '--content-gutter': '15px' } }),
                    },
                }} />
                {children}
            </ThemeProvider>
        </NextAppDirEmotionCacheProvider>
    );
}
