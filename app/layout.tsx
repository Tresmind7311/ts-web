import localFont from 'next/font/local';
import ThemeRegistry from '@/theme/ThemeRegistry';
import Navbar from '@/components/layout/Navbar';
import './globals.css';
import LenisProvider from '@/components/LenisProvider';
import FooterVideoSection from '@/components/layout/FooterVideoSection';

// ─── Fonts ────────────────────────────────────────────────────────
// Inter — body copy and UI text
const inter = localFont({
  src: './fonts/inter/Inter.ttf',
  weight: '100 900',
  style: 'normal',
  adjustFontFallback: false,
  fallback: ['Inter Fallback'],
  variable: '--font-inter',
  display: 'swap',
});

// Plus Jakarta Sans — display / headings
const plusJakartaSans = localFont({
  src: [
    { path: './fonts/plusjakartasans/PlusJakartaSans.ttf', weight: '400' },
    { path: './fonts/plusjakartasans/PlusJakartaSans.ttf', weight: '500' },
    { path: './fonts/plusjakartasans/PlusJakartaSans.ttf', weight: '600' },
    { path: './fonts/plusjakartasans/PlusJakartaSans.ttf', weight: '700' },
    { path: './fonts/plusjakartasans/PlusJakartaSans.ttf', weight: '800' },
  ],
  style: 'normal',
  variable: '--font-plus-jakarta-sans',
  adjustFontFallback: false,
  fallback: ['Plus Jakarta Sans Fallback'],
  display: 'swap',
});

// Nunito Sans — hero body copy
const nunitoSans = localFont({
  src: [
    { path: './fonts/nunitosans/NunitoSans.ttf', weight: '400' },
    { path: './fonts/nunitosans/NunitoSans.ttf', weight: '500' },
    { path: './fonts/nunitosans/NunitoSans.ttf', weight: '600' },
    { path: './fonts/nunitosans/NunitoSans.ttf', weight: '700' },
    { path: './fonts/nunitosans/NunitoSans.ttf', weight: '800' },
  ],
  style: 'normal',
  variable: '--font-nunito-sans',
  adjustFontFallback: false,
  fallback: ['Nunito Sans Fallback'],
  display: 'swap',
});

// JetBrains Mono — code and mono accents
const jetbrainsMono = localFont({
  src: [
    { path: './fonts/jetbrainsmono/JetBrainsMono.ttf', weight: '400' },
    { path: './fonts/jetbrainsmono/JetBrainsMono.ttf', weight: '500' },
    { path: './fonts/jetbrainsmono/JetBrainsMono.ttf', weight: '600' },
  ],
  style: 'normal',
  variable: '--font-jetbrains',
  adjustFontFallback: false,
  fallback: ['JetBrains Mono Fallback'],
  display: 'swap',
});

// ─── Metadata ─────────────────────────────────────────────────────
// export const metadata: Metadata = {
//   title: {
//     default: 'Tresmind',
//     template: '%s | Tresmind',
//   },
//   description: 'Strategic design, modern development.',
//   themeColor: '#4F3DF5',
// };
export const viewport = {
  themeColor: '#071463',
}


// ─── Layout ───────────────────────────────────────────────────────
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable} ${nunitoSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning={true}>
        <ThemeRegistry>
          <Navbar />
          <LenisProvider>
            {children}
          </LenisProvider>
          {/* <FooterSection/> */}
          <FooterVideoSection />
        </ThemeRegistry>
      </body>
    </html>
  );
}
