'use client';

import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import theme from '@/theme/theme';

export default function useCareersAnimations(pageRef: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const page = pageRef.current;
        if (!page) return;
        const media = gsap.matchMedia();
        let active = true;
        let frame = 0;

        media.add({
            motion: '(prefers-reduced-motion: no-preference)',
            reduced: '(prefers-reduced-motion: reduce)',
            wide: `(min-width: ${theme.breakpoints.values.md}px)`,
        }, context => {
            if (context.conditions?.reduced) return;
            const wide = Boolean(context.conditions?.wide);
            const select = (selector: string) => Array.from(page.querySelectorAll<HTMLElement>(selector));
            const reveals: { target: Element; timeline: gsap.core.Timeline }[] = [];
            const reveal = (target: Element) => {
                const timeline = gsap.timeline({
                    defaults: { duration: 0.7, ease: 'power3.out', immediateRender: false, clearProps: 'transform,opacity,clipPath' },
                    scrollTrigger: { trigger: target, start: 'top 88%', once: true },
                });
                reveals.push({ target, timeline });
                return timeline;
            };

            const hero = select('[data-careers-hero]')[0];
            reveal(hero)
                .fromTo(select('[data-careers-hero-text]'), { y: wide ? 18 : 10, opacity: 0.3 }, { y: 0, opacity: 1, stagger: 0.09 }, 0)
                .fromTo(select('[data-careers-hero-image]'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1 }, 0.1);
            gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
                .fromTo(select('[data-careers-hero-image] img'), { scale: 1.06, y: wide ? -10 : -5 }, { scale: 1.06, y: wide ? 10 : 5, ease: 'none' });

            const cultureIntro = select('[data-careers-culture-intro]')[0];
            reveal(cultureIntro).fromTo(cultureIntro, { x: wide ? -20 : 0, opacity: 0.3 }, { x: 0, opacity: 1 });
            select('[data-careers-culture-card]').forEach((card, index) => {
                reveal(card)
                    .fromTo(card, { opacity: 0.3, y: 16 }, { opacity: 1, y: 0 }, wide ? (index % 2) * 0.07 : 0)
                    .fromTo(card.querySelector('svg'), { rotation: -10, scale: 0.85 }, { rotation: 0, scale: 1 }, '<0.1');
            });

            const process = select('[data-careers-process]')[0];
            reveal(process).fromTo(process.querySelector('h2'), { opacity: 0.3 }, { opacity: 1 });
            const journey = gsap.timeline({
                defaults: { ease: 'none' },
                scrollTrigger: { trigger: process.querySelector('ol'), start: 'top 80%', end: 'bottom 45%', scrub: 0.3, invalidateOnRefresh: true },
            });
            select('[data-careers-step]').forEach((step, index) => {
                journey.addLabel(`step-${index + 1}`, index)
                    .fromTo(step, { '--career-connector': 0 }, { '--career-connector': 1, duration: 0.7 }, index + 0.3)
                    .fromTo(step.querySelector('svg'), { opacity: 0.3, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.65 }, index)
                    .fromTo(step.querySelector('[data-careers-step-copy]'), { opacity: 0.5, x: wide ? 0 : 10 }, { opacity: 1, x: 0, duration: 0.65 }, index + 0.1);
            });

            const positions = select('[data-careers-positions]')[0];
            reveal(positions).fromTo(positions.querySelector('h2'), { opacity: 0.3, y: 10 }, { opacity: 1, y: 0 });
            select('[data-careers-job]').forEach(job => {
                reveal(job).fromTo(job, { opacity: 0.3, y: 16 }, { opacity: 1, y: 0 });
            });

            const applicationCopy = select('[data-careers-application-copy]')[0];
            reveal(applicationCopy).fromTo(applicationCopy, { opacity: 0.3, x: wide ? -16 : 0 }, { opacity: 1, x: 0 });
            select('[data-careers-form-group]').forEach(group => {
                reveal(group).fromTo(group, { opacity: 0.4, y: 12 }, { opacity: 1, y: 0 });
            });
            const showFocusedContent = (event: FocusEvent) => {
                if (!(event.target instanceof Node)) return;
                const focused = event.target;
                reveals.forEach(({ target, timeline }) => {
                    if (target.contains(focused)) timeline.progress(1);
                });
            };
            page.addEventListener('focusin', showFocusedContent);
            return () => page.removeEventListener('focusin', showFocusedContent);
        }, page);

        document.fonts.ready.then(() => {
            if (active) frame = requestAnimationFrame(() => ScrollTrigger.refresh());
        });
        return () => {
            active = false;
            cancelAnimationFrame(frame);
            media.revert();
        };
    }, [pageRef]);
}
