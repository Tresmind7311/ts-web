'use client';

import PortfolioHero from './PortfolioHero';
import PortfolioAbout from './PortfolioAbout';
import PortfolioNumbersBehindSuccess from './PortfolioNumbersBehindSuccess';
import PortfolioProjects from './PortfolioProjects';
import PortfolioRecentWorks from './PortfolioRecentWorks';
import TestimonialsSection from '@/components/sections/home/TestimonialsSection';
import { homeTestimonials } from '@/data/testimonials/home';

export default function PortfolioPage() {
    return (
        <main>
            <PortfolioHero />
            <PortfolioAbout />
            <PortfolioNumbersBehindSuccess />
            <PortfolioProjects />
            <PortfolioRecentWorks />
            <TestimonialsSection testimonials={homeTestimonials} />
        </main>
    );
}
