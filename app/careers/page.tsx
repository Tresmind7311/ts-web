import type { Metadata } from 'next';
import CareersPage from '@/components/sections/careers/CareersPage';

export const metadata: Metadata = {
    title: 'Careers | Tresmind Solutions',
    description: 'Join a team where your ideas matter, your skills grow, and your contributions help shape the future of technology.',
    alternates: { canonical: 'https://tresmind.com/careers' },
    openGraph: {
        type: 'website',
        url: 'https://tresmind.com/careers',
        title: 'Careers | Tresmind Solutions',
        description: 'Join a team where your ideas matter, your skills grow, and your contributions help shape the future of technology.',
        siteName: 'Tresmind Solutions',
    },
};

export default function Page() {
    return <CareersPage positions={[]} />;
}
