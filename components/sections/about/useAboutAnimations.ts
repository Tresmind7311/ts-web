'use client';

import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import theme from '@/theme/theme';

export default function useAboutAnimations(pageRef: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const page = pageRef.current;
        if (!page) return;

        const media = gsap.matchMedia();
        let active = true;
        let refreshFrame = 0;

        media.add({
            motion: '(prefers-reduced-motion: no-preference)',
            reduced: '(prefers-reduced-motion: reduce)',
            desktop: `(min-width: ${theme.breakpoints.values.lg}px)`,
            split: `(min-width: ${theme.breakpoints.values.md}px)`,
            mobile: `(max-width: ${theme.breakpoints.values.sm - 0.05}px)`,
        }, (context) => {
            if (context.conditions?.reduced) return;

            const mobile = Boolean(context.conditions?.mobile);
            const desktop = Boolean(context.conditions?.desktop);
            const offset = mobile ? 10 : 24;
            const select = (selector: string) => Array.from(page.querySelectorAll<HTMLElement>(selector));
            const entrances: { trigger: Element; timeline: gsap.core.Timeline }[] = [];
            const counters = select('[data-about-counter]').map(element => ({
                element,
                text: element.textContent ?? '',
            }));

            const entrance = (trigger: Element) => {
                const timeline = gsap.timeline({
                    defaults: {
                        duration: 0.75,
                        ease: 'power3.out',
                        immediateRender: false,
                        clearProps: 'transform,opacity,visibility,clipPath',
                    },
                    scrollTrigger: { trigger, start: 'top 88%', once: true },
                });
                entrances.push({ trigger, timeline });
                return timeline;
            };

            const hero = select('[data-about-hero]')[0];
            entrance(hero)
                .fromTo(select('[data-about-hero] h1'),
                    { y: offset, clipPath: 'inset(0 0 100% 0)' },
                    { y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.95 }, 0)
                .fromTo(select('[data-about-hero] p'),
                    { opacity: 0.2, y: 10 }, { opacity: 1, y: 0 }, 0.2);
            gsap.fromTo(select('[data-about-hero-background]'),
                { y: mobile ? -6 : -16, scale: 1.08 }, {
                    y: mobile ? 6 : 16,
                    scale: 1.08,
                    ease: 'none',
                    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
                });

            const who = select('[data-about-who]')[0];
            const whoText = entrance(who)
                .fromTo(select('[data-about-who] h2'),
                    { x: -offset, opacity: 0.25 }, { x: 0, opacity: 1 }, 0)
                .fromTo(select('[data-about-who] p'),
                    { opacity: 0.25 }, { opacity: 1, stagger: 0.12 }, 0.12);
            const imageMask = select('[data-about-image-mask]')[0];
            const whoImage = context.conditions?.split ? whoText : entrance(imageMask);
            whoImage.fromTo(imageMask,
                    { clipPath: 'inset(0 100% 0 0)' },
                    { clipPath: 'inset(0 0% 0 0)', duration: 1 }, 0.1)
                .fromTo(select('[data-about-image-mask] img'),
                    { scale: 1.06 }, { scale: 1, duration: 1.1 }, 0.1);

            const serviceHeading = select('#what-we-do-heading')[0];
            entrance(serviceHeading).fromTo(serviceHeading,
                { opacity: 0.3, scale: 0.98 }, { opacity: 1, scale: 1 });
            const serviceCards = select('#what-we-do-heading-grid > [data-visible]');
            const cardsPerRow = mobile ? 1 : desktop ? 3 : 2;
            gsap.set(serviceCards, { y: 20, opacity: 0 });
            for (let index = 0; index < serviceCards.length; index += cardsPerRow) {
                const group = serviceCards.slice(index, index + cardsPerRow);
                const timeline = entrance(group[0]).to(group, {
                    y: 0,
                    opacity: 1,
                    duration: 0.65,
                    ease: 'power2.out',
                    stagger: 0.07,
                }, 0);
                group.slice(1).forEach(trigger => entrances.push({ trigger, timeline }));
            }

            select('[data-about-purpose] article').forEach((panel, index) => {
                entrance(panel).fromTo(panel,
                    { x: (index === 0 ? -1 : 1) * offset, opacity: 0.25 },
                    { x: 0, opacity: 1, duration: 0.9 });
            });

            const values = select('[aria-labelledby="about-core-values-heading"]')[0];
            entrance(values).fromTo(values.querySelector('h2'),
                { opacity: 0.3 }, { opacity: 1 });
            select('[aria-labelledby="about-core-values-heading"] li').forEach((card, index) => {
                entrance(card)
                    .fromTo(card,
                        { opacity: 0.3, x: (index % 2 === 0 ? -1 : 1) * (offset / 2) },
                        { opacity: 1, x: 0 }, mobile ? 0 : (index % (desktop ? 4 : 2)) * 0.06)
                    .fromTo(card.querySelector('svg'),
                        { scale: 0.8, rotation: -12 },
                        { scale: 1, rotation: 0, ease: 'power2.out', duration: 0.6 }, '<0.1');
            });

            const process = select('[data-about-process]')[0];
            entrance(process)
                .fromTo(process.querySelector('h2'),
                    { opacity: 0.3, x: -offset / 2 }, { opacity: 1, x: 0 }, 0)
                .fromTo(process.querySelector('p'), { opacity: 0.3 }, { opacity: 1 }, 0.12);
            const delivery = gsap.timeline({
                defaults: { ease: 'none', immediateRender: true },
                scrollTrigger: {
                    trigger: select('[data-about-process-grid]')[0],
                    start: 'top 80%',
                    end: 'bottom 65%',
                    scrub: 0.35,
                    invalidateOnRefresh: true,
                },
            });
            select('[data-about-step]').forEach((step, index) => {
                const label = `step-${index + 1}`;
                delivery.addLabel(label, index)
                    .fromTo(step, { opacity: 0.65 }, { opacity: 1, duration: 0.6 }, label)
                    .fromTo(step.querySelector('[data-about-step-number]'),
                        { scale: 0.88 }, { scale: 1, duration: 0.5 }, label)
                    .fromTo(step.querySelector('[data-about-step-icon] svg'),
                        { scale: 0.6, rotation: -20, opacity: 0.2 },
                        { scale: 1, rotation: 0, opacity: 1, duration: 0.65, ease: 'power2.out' }, `${label}+=0.1`)
                    .fromTo(step,
                        { '--connector-progress': 0 }, { '--connector-progress': 1, duration: 0.65 }, `${label}+=0.35`);
            });
            const closing = select('[data-about-process-closing]')[0];
            entrance(closing).fromTo(closing,
                { scale: 0.95, opacity: 0.35 }, { scale: 1, opacity: 1 });

            const why = select('#why-tresmind')[0];
            entrance(why)
                .fromTo(why.querySelector('h2'),
                    { x: -offset, opacity: 0.3 }, { x: 0, opacity: 1 }, 0)
                .fromTo(why.querySelector('p'), { opacity: 0.3 }, { opacity: 1 }, 0.12);
            select('#why-tresmind article').forEach((card, index) => {
                // Animate inner wrappers so card hover transforms and SVG loops retain ownership.
                entrance(card)
                    .fromTo(card.children[0], { scale: 0.92, opacity: 0.25 },
                        { scale: 1, opacity: 1 }, mobile ? 0 : (index % 2) * 0.08)
                    .fromTo(card.children[1], { x: (index % 2 === 0 ? -1 : 1) * 12, opacity: 0.25 },
                        { x: 0, opacity: 1 }, '<0.12');
            });

            const metrics = select('[data-about-metrics]')[0];
            entrance(metrics).fromTo(select('[data-about-track-heading]'),
                { opacity: 0.3 }, { opacity: 1 });
            const countTimeline = gsap.timeline({
                scrollTrigger: { trigger: metrics, start: 'top 85%', once: true },
            });
            counters.forEach(({ element, text }, index) => {
                const value = Number.parseInt(text, 10);
                const suffix = text.replace(/^\d+/, '');
                const state = { value: 0 };
                countTimeline.to(state, {
                    value,
                    duration: 1.5,
                    ease: 'power2.out',
                    onUpdate: () => { element.textContent = `${Math.round(state.value)}${suffix}`; },
                    onComplete: () => { element.textContent = text; },
                }, index * 0.1);
            });

            const cta = select('[aria-labelledby="contact-cta-heading"]')[0];
            entrance(cta)
                .fromTo(cta.querySelector('h2'),
                    { y: 12, opacity: 0.3 }, { y: 0, opacity: 1 }, 0)
                .fromTo(cta.querySelector('p'),
                    { opacity: 0.25 }, { opacity: 1 }, 0.16)
                .fromTo(cta.querySelector('a'),
                    { y: 8, scale: 0.97, opacity: 0.3 }, { y: 0, scale: 1, opacity: 1 }, 0.3);

            const revealFocus = (event: FocusEvent) => {
                if (!(event.target instanceof Node)) return;
                const target = event.target;
                entrances.forEach(({ trigger, timeline }) => {
                    if (trigger.contains(target)) timeline.progress(1);
                });
            };
            page.addEventListener('focusin', revealFocus);
            return () => {
                page.removeEventListener('focusin', revealFocus);
                counters.forEach(({ element, text }) => { element.textContent = text; });
            };
        }, page);

        document.fonts.ready.then(() => {
            if (active) refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
        });

        return () => {
            active = false;
            cancelAnimationFrame(refreshFrame);
            media.revert();
        };
    }, [pageRef]);
}
