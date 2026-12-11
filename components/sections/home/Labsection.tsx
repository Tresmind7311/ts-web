'use client';
import { useRef, useEffect } from 'react';
import Link from 'next/link';
import { approvedProjects } from '@/data/projects';
import { styled, alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { tokens } from '@/theme/theme';

// ─── Data ───────────────────────────────────────────────────────────────────
const CARD_DIMENSIONS = [
  { width: 640, height: 440 },
  { width: 300, height: 390 },
  { width: 560, height: 340 },
  { width: 330, height: 410 },
  { width: 520, height: 350 },
];
const selectedProjects = approvedProjects.slice(0, 5);

// ─── Layout constants ───────────────────────────────────────────────────────
const TEXT_PANEL_WIDTH = 'clamp(320px, 38vw, 520px)';
const CARD_GAP = 40;

// ═══════════════════════════════════════════════════════════════════
// Styled components
// ═══════════════════════════════════════════════════════════════════

const SectionWrapper = styled(Box)({
  position: 'relative',
  width: '100%',
  height: '100vh',
  background: tokens.color.ink900,
  overflow: 'hidden',
  '@media (prefers-reduced-motion: reduce)': {
    height: 'auto',
    '& [data-lab-frame]': { height: 'auto', overflow: 'visible' },
    '& [data-lab-track]': { flexDirection: 'column', width: '100%', alignItems: 'flex-start', gap: 40, paddingBlock: 40 },
    '& [data-lab-track] > div': { width: '100%', height: 'auto', margin: 0, paddingInline: 'clamp(24px, 5vw, 72px)' },
    '& [data-project-card] img': { maxWidth: '100%' },
  },
});

const StickyFrame = styled(Box)({
  position: 'relative',
  width: '100%',
  height: '100vh',
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
});

const GridBackground = styled(Box)({
  position: 'absolute',
  inset: 0,
  zIndex: 0,
  backgroundImage: [
    'linear-gradient(to right,  rgba(248, 239, 239, 0.05) 1px, transparent 1px)',
    'linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
  ].join(', '),
  backgroundSize: '68px 68px',
  WebkitMaskImage: 'radial-gradient(ellipse 80% 65% at 50% 0%, #ffffff 55%, transparent 100%)',
  maskImage: 'radial-gradient(ellipse 80% 65% at 50% 0%, #ffffff 55%, transparent 100%)',
  pointerEvents: 'none',
});

// TextPanel is now a flex item inside GalleryTrack so it scrolls with the
// cards instead of fading out as an absolute overlay.
const TextPanel = styled(Box)({
  flexShrink: 0,
  width: TEXT_PANEL_WIDTH,
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  padding: '0 clamp(24px, 5vw, 72px)',
  marginRight: `${CARD_GAP}px`,
  zIndex: 5,
});

const Eyebrow = styled('p')({
  fontFamily: 'var(--font-body)',
  fontWeight: 600,
  fontSize: '11px',
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: tokens.color.neutral200,
  margin: '0 0 20px',
});

const Heading = styled('h2')({
  fontFamily: 'var(--font-display)',
  fontWeight: 800,
  fontSize: 'clamp(36px, 5.2vw, 64px)',
  lineHeight: 1.05,
  letterSpacing: '-0.03em',
  color: tokens.color.neutral100,
  margin: '0 0 24px',
});

const SubCopy = styled('p')({
  fontFamily: 'var(--font-body)',
  fontWeight: 400,
  fontSize: 'clamp(14px, 1.2vw, 16px)',
  lineHeight: 1.65,
  color: tokens.color.neutral500,
  maxWidth: '360px',
  margin: 0,
});

const GalleryTrack = styled(Box)({
  position: 'relative',
  zIndex: 1,
  display: 'flex',
  alignItems: 'center',
  width: 'max-content',
  willChange: 'transform',
});

const CardWrap = styled(Box)<{ offsety: number }>(({ offsety }) => ({
  position: 'relative',
  flexShrink: 0,
  marginRight: `${CARD_GAP}px`,
  transform: `translateY(${offsety}px)`,
}));

const CardLabel = styled('p')({
  fontFamily: 'var(--font-mono)',
  fontWeight: 500,
  fontSize: '10px',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: tokens.color.neutral500,
  margin: '0 0 10px',
  whiteSpace: 'nowrap',
});

const CardLink = styled(Link)({
  display: 'block',
  borderRadius: '4px',
  '&:focus-visible': {
    outline: `2px solid ${tokens.color.neutral100}`,
    outlineOffset: '4px',
  },
});

const CardImage = styled('img')(({ theme }) => ({
  display: 'block',
  height: 'auto',
  objectFit: 'cover',
  borderRadius: '4px',
  boxShadow: '0 20px 48px rgba(0,0,0,0.10)',
  userSelect: 'none',
  [theme.breakpoints.down('sm')]: {
    maxWidth: 'calc(100vw - 48px)',
  },
}));

// Closing column — final horizontal item after all cards.
// Content and layout match the reference screenshot.
const ClosingColumn = styled(Box)({
  flexShrink: 0,
  width: 'clamp(480px, 50vw, 720px)',
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  padding: '0 clamp(48px, 6vw, 96px)',
  marginLeft: `${CARD_GAP}px`,
});

const ClosingHeading = styled('h2')({
  fontFamily: 'var(--font-display)',
  fontWeight: 800,
  fontSize: 'clamp(48px, 6.5vw, 96px)',
  lineHeight: 1.0,
  letterSpacing: '-0.04em',
  color: tokens.color.neutral100,
  margin: '0 0 28px',
});

const ClosingSubCopy = styled('p')({
  fontFamily: 'var(--font-body)',
  fontWeight: 400,
  fontSize: 'clamp(14px, 1.15vw, 17px)',
  lineHeight: 1.7,
  color: tokens.color.neutral500,
  maxWidth: '440px',
  margin: '0 0 40px',
});

const ClosingCta = styled('a')({
  fontFamily: 'var(--font-body)',
  fontWeight: 600,
  fontSize: '13px',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: tokens.color.neutral300,
  textDecoration: 'none',
  borderBottom: `1px solid ${alpha(tokens.color.neutral300, 0.4)}`,
  paddingBottom: '4px',
  alignSelf: 'flex-start',
  transition: 'color 200ms, border-color 200ms',
  '&:hover': {
    color: tokens.color.neutral0,
    borderColor: tokens.color.neutral0,
  },
});

// ═══════════════════════════════════════════════════════════════════
// Component
// ═══════════════════════════════════════════════════════════════════

export default function LabSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    const track = trackRef.current;
    const cta = ctaRef.current;
    if (!section || !frame || !track || !cta) return;

    const syncCtaFocus = () => {
      const frameRect = frame.getBoundingClientRect();
      const ctaRect = cta.getBoundingClientRect();
      const visible = ctaRect.left >= frameRect.left && ctaRect.right <= frameRect.right;
      cta.tabIndex = visible ? 0 : -1;
      if (!visible && document.activeElement === cta) cta.blur();
    };

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => getScrollAmount(),
        ease: 'none',
        paused: true,
        onUpdate: syncCtaFocus,
      });

      const scrollTrigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.abs(getScrollAmount())}`,
        pin: true,
        animation: tween,
        scrub: 1,
        // Restore Lab pin spacing before the following Services pin (priority 30).
        refreshPriority: 31,
        invalidateOnRefresh: true,
        onUpdate: syncCtaFocus,
        onRefresh: syncCtaFocus,
      });

      const revealFocusedProject = (event: FocusEvent) => {
        const target = event.target;
        if (!(target instanceof HTMLElement) || !target.matches('a[data-project-link]:focus-visible')) return;

        const card = target.closest<HTMLElement>('[data-project-card]');
        if (!card) return;

        const distance = Math.abs(getScrollAmount());
        const progress = distance > 0 ? Math.min(1, Math.max(0, (card.offsetLeft - 24) / distance)) : 0;
        frame.scrollLeft = 0;
        scrollTrigger.scroll(scrollTrigger.start + progress * (scrollTrigger.end - scrollTrigger.start));
        tween.progress(progress);
      };

      syncCtaFocus();
      track.addEventListener('focusin', revealFocusedProject);
      return () => track.removeEventListener('focusin', revealFocusedProject);
    }, section);

    media.add('(prefers-reduced-motion: reduce)', () => { cta.tabIndex = 0; }, section);

    return () => {
      media.revert();
      cta.tabIndex = -1;
    };
  }, []);

  return (
    <SectionWrapper ref={sectionRef} id="lab">
      <StickyFrame ref={frameRef} data-lab-frame>
        <GridBackground />

        <GalleryTrack ref={trackRef} data-lab-track>

          {/* TextPanel is the first horizontal item — scrolls with the track */}
          <TextPanel>
            <Eyebrow>Creative Lab — Design in Motion</Eyebrow>
            <Heading>Where ideas become experiences.</Heading>
            <SubCopy>
              We explore motion, interaction, branding, AI, product design and
              immersive digital experiences to shape the future of creative work.
            </SubCopy>
          </TextPanel>

          {selectedProjects.map((project, index) => {
            const { width, height } = CARD_DIMENSIONS[index];

            return (
              <CardWrap key={project.slug} offsety={0} data-project-card>
                <CardLabel>{project.title}</CardLabel>
                <CardLink href={`/projects/${project.slug}`} data-project-link>
                  <CardImage
                    src={project.featuredImage}
                    alt={`${project.title} case study preview`}
                    draggable={false}
                    style={{ width: `${width}px`, aspectRatio: `${width} / ${height}` }}
                  />
                </CardLink>
              </CardWrap>
            );
          })}

          {/* Closing column — enters after the last card */}
          <ClosingColumn>
            <ClosingHeading>We never stop exploring.</ClosingHeading>
            <ClosingSubCopy>
              Innovation is not a department. It&rsquo;s our mindset.
            </ClosingSubCopy>
            <ClosingCta ref={ctaRef} href="/portfolio#portfolio-projects" tabIndex={-1}>Explore More &rarr;</ClosingCta>
          </ClosingColumn>

        </GalleryTrack>

      </StickyFrame>
    </SectionWrapper>
  );
}
