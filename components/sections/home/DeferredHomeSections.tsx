'use client';

import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentType,
    type ReactNode,
} from 'react';

import { ScrollTrigger } from '@/lib/gsap';
import ClientLogosSection from './ClientLogosSection';

import styles from './DeferredHomeSections.module.css';

type SectionLoader = () => Promise<ComponentType>;

type DeferredSectionProps = {
    loader: SectionLoader;
    reserveClassName: string;
    anchorId?: string;
    rootMargin?: string;
    fallback: ReactNode;
};

const LOAD_AHEAD_ROOT_MARGIN = '100% 0px';

const loadStatsSection: SectionLoader = async () => {
    const { default: StatsSection } = await import('./StatsSection');

    return function LoadedStatsSection() {
        return <StatsSection />;
    };
};

const loadAnimationSection: SectionLoader = async () => {
    const { default: AnimationSection } = await import('./Animationsection');

    return function LoadedAnimationSection() {
        return <AnimationSection />;
    };
};

const loadServicesOverviewSection: SectionLoader = async () => {
    const { default: ServicesOverviewSection } = await import('./ServicesOverviewSection');

    return function LoadedServicesOverviewSection() {
        return <ServicesOverviewSection />;
    };
};

const loadLabSection: SectionLoader = async () => {
    const { default: LabSection } = await import('./Labsection');

    return function LoadedLabSection() {
        return <LabSection />;
    };
};

const loadDotGlobeSection: SectionLoader = async () => {
    const { default: DotGlobeReferenceSection } = await import(
        '@/components/dot-globe-reference/DotGlobeReferenceSection'
    );

    return function LoadedDotGlobeSection() {
        return <DotGlobeReferenceSection />;
    };
};

const loadTestimonialsSection: SectionLoader = async () => {
    const [{ default: TestimonialsSection }, { homeTestimonials }] = await Promise.all([
        import('./TestimonialsSection'),
        import('@/data/testimonials/home'),
    ]);

    return function LoadedTestimonialsSection() {
        return <TestimonialsSection testimonials={homeTestimonials} />;
    };
};

export function DeferredSection({
    loader,
    reserveClassName,
    anchorId,
    fallback,
    rootMargin = LOAD_AHEAD_ROOT_MARGIN,
}: DeferredSectionProps) {
    const slotRef = useRef<HTMLDivElement>(null);
    const requestStartedRef = useRef(false);

    const [LoadedSection, setLoadedSection] = useState<ComponentType | null>(null);
    const [geometrySettled, setGeometrySettled] = useState(false);

    useEffect(() => {
        const slot = slotRef.current;

        if (!slot) {
            return;
        }

        let cancelled = false;
        let retryTimer = 0;
        let observer: IntersectionObserver | null = null;
        let releaseFocusedFallback: ((event: FocusEvent) => void) | null = null;

        const requestSection = async () => {
            if (cancelled || requestStartedRef.current) {
                return;
            }

            requestStartedRef.current = true;

            try {
                const Section = await loader();

                if (cancelled) {
                    return;
                }

                const reveal = () => { if (!cancelled) setLoadedSection(() => Section); };
                // Do not remove a fallback link while someone is using it.
                if (slot.contains(document.activeElement)) {
                    releaseFocusedFallback = event => {
                        if (event.relatedTarget instanceof Node && slot.contains(event.relatedTarget)) return;
                        slot.removeEventListener('focusout', releaseFocusedFallback!);
                        reveal();
                    };
                    slot.addEventListener('focusout', releaseFocusedFallback);
                } else reveal();
                observer?.disconnect();
            } catch (error) {
                requestStartedRef.current = false;
                console.error('Deferred homepage section failed to load.', error);

                if (!cancelled) {
                    retryTimer = window.setTimeout(() => {
                        const rect = slot.getBoundingClientRect();
                        const retryDistance = window.innerHeight * 2;

                        if (
                            rect.top <= retryDistance &&
                            rect.bottom >= -window.innerHeight
                        ) {
                            void requestSection();
                        }
                    }, 1500);
                }
            }
        };

        if (!('IntersectionObserver' in window)) {
            // Animation sections also need observers; retain usable server content instead.
            return () => {
                cancelled = true;
                window.clearTimeout(retryTimer);
                if (releaseFocusedFallback) slot.removeEventListener('focusout', releaseFocusedFallback);
            };
        }

        observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    void requestSection();
                }
            },
            {
                root: null,
                rootMargin,
                threshold: 0,
            },
        );

        observer.observe(slot);

        return () => {
            cancelled = true;
            observer?.disconnect();
            window.clearTimeout(retryTimer);
            if (releaseFocusedFallback) slot.removeEventListener('focusout', releaseFocusedFallback);
        };
    }, [loader, rootMargin]);

    useLayoutEffect(() => {
        if (!LoadedSection) {
            return;
        }

        let frameOne = 0;
        let frameTwo = 0;
        let frameThree = 0;
        let refreshFrame = 0;

        // Keep the reserved scroll span for a few frames while the loaded
        // section creates its ScrollTrigger pin/spacer. This prevents the page
        // from collapsing between module resolution and animation setup.
        frameOne = window.requestAnimationFrame(() => {
            frameTwo = window.requestAnimationFrame(() => {
                frameThree = window.requestAnimationFrame(() => {
                    setGeometrySettled(true);

                    refreshFrame = window.requestAnimationFrame(() => {
                        ScrollTrigger.refresh();
                    });
                });
            });
        });

        return () => {
            window.cancelAnimationFrame(frameOne);
            window.cancelAnimationFrame(frameTwo);
            window.cancelAnimationFrame(frameThree);
            window.cancelAnimationFrame(refreshFrame);
        };
    }, [LoadedSection]);

    const className = [
        styles.slot,
        geometrySettled ? '' : reserveClassName,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            ref={slotRef}
            id={LoadedSection ? undefined : anchorId}
            className={className}
            data-deferred-home-section={anchorId ?? 'section'}
        >
            {LoadedSection ? <LoadedSection /> : fallback}
        </div>
    );
}

export default function DeferredHomeSections({ fallbacks }: { fallbacks: readonly ReactNode[] }) {
    return (
        <>
            <DeferredSection
                loader={loadStatsSection}
                reserveClassName={styles.statsReserve}
                anchorId="news"
                fallback={fallbacks[0]}
            />

            <DeferredSection
                loader={loadLabSection}
                reserveClassName={styles.labReserve}
                anchorId="lab"
                fallback={fallbacks[1]}
            />

            <DeferredSection
                loader={loadAnimationSection}
                reserveClassName={styles.animationReserve}
                anchorId="services"
                fallback={fallbacks[2]}
            />

            <DeferredSection
                loader={loadServicesOverviewSection}
                reserveClassName={styles.servicesOverviewReserve}
                anchorId="services-v2"
                fallback={fallbacks[3]}
            />

            <ClientLogosSection />

            <DeferredSection
                loader={loadTestimonialsSection}
                reserveClassName={styles.testimonialsReserve}
                anchorId="testimonials"
                fallback={fallbacks[4]}
            />

            <DeferredSection
                loader={loadDotGlobeSection}
                reserveClassName={styles.globeReserve}
                fallback={fallbacks[5]}
            />
        </>
    );
}
