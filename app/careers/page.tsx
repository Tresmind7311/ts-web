import type { Metadata } from 'next';
import CareersPage from '@/components/sections/careers/CareersPage';
import type { CareerPosition } from '@/lib/careers/application';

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

// Keep the temporary vacancy out of production builds and deployments.
const positions: readonly CareerPosition[] = process.env.NODE_ENV === 'development' ? [{
    id: 'test-senior-mern-stack-developer',
    title: 'Senior MERN Stack Developer',
    department: 'Engineering',
    employmentType: 'Full-time',
    experience: '4+ years',
    location: 'Remote',
    status: 'open',
    isTest: true,
    description: 'We are looking for an experienced Senior MERN Stack Developer to build scalable, secure, and high-performance web applications using MongoDB, Express.js, React, and Node.js.',
    responsibilities: [
        'Develop and maintain full-stack web applications.',
        'Build scalable REST APIs and reusable frontend components.',
        'Optimize application performance and security.',
        'Collaborate with designers, developers, and project managers.',
        'Participate in code reviews and technical decision-making.',
    ],
    requirements: [
        '4+ years of professional development experience.',
        'Strong knowledge of MongoDB, Express.js, React, and Node.js.',
        'Proficiency in JavaScript and TypeScript.',
        'Experience with REST APIs, Git, and modern development workflows.',
        'Strong problem-solving and communication skills.',
    ],
}] : [];

export default function Page() {
    return <CareersPage positions={positions} />;
}
