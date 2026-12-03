import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'About Tresmind Solutions | Web, AI & Digital Agency',
    description: 'Tresmind Solutions builds websites, apps, AI and automation solutions, and brands for businesses in the US, UK, Europe, Australia, UAE and Saudi Arabia.',
    alternates: { canonical: 'https://tresmind.com/about' },
    openGraph: {
        type: 'website',
        url: 'https://tresmind.com/about',
        title: 'About Tresmind Solutions | Web, AI & Digital Agency',
        description: 'Tresmind Solutions builds websites, apps, AI and automation solutions, and brands for businesses in the US, UK, Europe, Australia, UAE and Saudi Arabia.',
        siteName: 'Tresmind Solutions',
    },
};

export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return children;
}
