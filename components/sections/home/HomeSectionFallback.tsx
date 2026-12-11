import 'server-only';

import { approvedProjects } from '@/data/projects';
import { serviceList } from '@/data/services';
import { homeTestimonials } from '@/data/testimonials/home';
import { REEL_CARDS, STATS } from '@/data/home-sections';
import styles from './DeferredHomeSections.module.css';

export type HomeSectionName = 'stats' | 'lab' | 'animation' | 'services' | 'testimonials' | 'globe';

// Server-rendered content survives missing observers and failed animation chunks.
export default function HomeSectionFallback({ section }: { section: HomeSectionName }) {
    const headingId = `${section}-fallback-heading`;
    const titles: Record<HomeSectionName, string> = {
        stats: 'One idea, a thousand facets.',
        lab: 'Where ideas become experiences.',
        animation: 'Services',
        services: 'Explore services',
        testimonials: 'Good Work. Better Words.',
        globe: 'Get in Touch',
    };
    return <section className={styles.fallback} aria-labelledby={headingId} tabIndex={0} data-lenis-prevent>
        <h2 id={headingId}>{titles[section]}</h2>
        {section === 'stats' && <>
            <p>We are Tresmind Solutions — a creative technology studio. Strategy, design, and engineering pass through a single lens until your idea becomes an experience people feel.</p>
            <h3>Our Work</h3><p>Mobile apps, AI tools, custom software and websites.</p>
            <ul><li>{STATS.satisfaction}% Client Satisfaction</li><li>{STATS.projects}+ Projects Delivered</li><li>{STATS.countries}+ Countries Served</li></ul>
        </>}
        {section === 'lab' && <>
            <p>We explore motion, interaction, branding, AI, product design and immersive digital experiences to shape the future of creative work.</p>
            <ul>{approvedProjects.slice(0, 5).map(project => <li key={project.slug}><a href={`/projects/${project.slug}`}>{project.title}</a></li>)}</ul>
            <a href="/portfolio#portfolio-projects">Explore More</a>
        </>}
        {section === 'animation' && <ul>{REEL_CARDS.map(card => <li key={card.number}><h3>{card.heading}</h3><p>{card.description}</p></li>)}</ul>}
        {section === 'services' && <>
            <p>We transform ambitious ideas into meaningful digital experiences.</p>
            <ul>{serviceList.map(service => <li key={service.slug}><a href={`/services/${service.slug}`}>{service.hero.title}</a></li>)}</ul>
        </>}
        {section === 'testimonials' && <ul>{homeTestimonials.map(item => <li key={item.id}><blockquote>{item.quote}<cite>{item.name}</cite></blockquote></li>)}</ul>}
        {section === 'globe' && <>
            <p>Have a project in mind or simply want to say hello? We&apos;re always open to discussing new ideas, products, and opportunities.</p>
            <a href="#contact">Get in Touch</a>
        </>}
    </section>;
}
