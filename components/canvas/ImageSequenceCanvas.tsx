'use client';
import { useRef, useEffect, useState } from 'react';
import { ImageSequenceProps } from '@/types/canvas';
import { gsap, ScrollTrigger } from '@/lib/gsap';

export interface ImageSequenceCanvasProps extends ImageSequenceProps {
    staticWhenReduced?: boolean;
    mouseInteraction?: boolean;
    mobileObjectFit?: 'cover' | 'contain';
    /** Complete the sequence when the container leaves the viewport, not one viewport earlier. */
    completeAtSectionEnd?: boolean;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function drawCover(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    img: HTMLImageElement,
    cw: number,
    ch: number,
    dx = 0,
    dy = 0,
) {
    if (!img.naturalWidth) return;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const sw = img.naturalWidth * scale;
    const sh = img.naturalHeight * scale;
    ctx.drawImage(img, (cw - sw) / 2 + dx, (ch - sh) / 2 + dy, sw, sh);
}

function drawContain(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    img: HTMLImageElement,
    cw: number,
    ch: number,
) {
    if (!img.naturalWidth) return;
    const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
    const sw = img.naturalWidth * scale;
    const sh = img.naturalHeight * scale;
    ctx.drawImage(img, (cw - sw) / 2, (ch - sh) / 2, sw, sh);
}

// ─── component ────────────────────────────────────────────────────────────────

const MAX_CONCURRENT_LOADS = 8;
const MAX_BACKGROUND_LOADS = 6;
const PRELOAD_AHEAD_VIEWPORTS = 1.5;
const FRAME_RETRY_LIMIT = 2;
const FRAME_RETRY_BASE_DELAY_MS = 500;
const EMPTY_FRAMES: string[] = [];

export default function ImageSequenceCanvas({
    desktopFrames,
    mobileFrames,
    containerRef,
    objectFit = 'cover',
    mobileObjectFit,
    mouseInteraction = false,
    completeAtSectionEnd = false,
    staticWhenReduced = false,
}: ImageSequenceCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imagesRef = useRef<HTMLImageElement[]>([]);
    const loadedRef = useRef<Set<number>>(new Set());
    const reducedMotionRef = useRef(false);
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== 'undefined' && window.innerWidth < 768);
    const requestFrameRef = useRef<(index: number) => void>(() => {});

    // mouse / auto-pilot
    const targetMouseRef = useRef({ x: -1, y: -1 });
    const smoothMouseRef = useRef({ x: -1, y: -1 });
    const lastMoveTimeRef = useRef(0);
    const autoPhaseRef = useRef(0);
    const intensityRef = useRef(0);

    // offscreen buffers (always integer dimensions)
    const offscreenRef = useRef<OffscreenCanvas | null>(null);
    const lensBufferRef = useRef<OffscreenCanvas | null>(null);
    const lensRRef = useRef(0);

    // ── perf: scroll metrics cached outside the tick ──────────────────────────
    const containerTopRef = useRef(0);
    const containerScrollHeightRef = useRef(1);

    // ── perf: skip redundant canvas draws ────────────────────────────────────
    // Tracks the index that was actually drawn (not just the target frameIdx)
    // so the skip check stays correct when a fallback frame was used.
    const lastDrawnIdxRef = useRef(-1);

    useEffect(() => {
        if (!staticWhenReduced) return;
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => { reducedMotionRef.current = query.matches; lastDrawnIdxRef.current = -1; };
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, [staticWhenReduced]);

    // ── perf: IO-driven render gate ───────────────────────────────────────────
    const isVisibleRef = useRef(false);

    // ── frame list ────────────────────────────────────────────────────────────
    const activeFrames = isMobile && mobileFrames?.length
        ? mobileFrames
        : desktopFrames?.length ? desktopFrames : mobileFrames ?? EMPTY_FRAMES;

    // ── resize + canvas sizing ────────────────────────────────────────────────
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const resize = () => {
            setIsMobile(window.innerWidth < 768);
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(window.innerWidth * dpr);
            canvas.height = Math.round(window.innerHeight * dpr);
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            offscreenRef.current = null;
            lensBufferRef.current = null;
            smoothMouseRef.current = { x: -1, y: -1 };
            targetMouseRef.current = { x: -1, y: -1 };
            // Setting canvas.width/height clears the bitmap. Force the next tick
            // to redraw even when the scroll-selected frame index did not change.
            lastDrawnIdxRef.current = -1;
        };
        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, []);

    // ── scroll metrics cache ──────────────────────────────────────────────────
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const updateMetrics = () => {
            const rect = container.getBoundingClientRect();
            containerTopRef.current = rect.top + window.scrollY;
            containerScrollHeightRef.current = Math.max(1,
                container.offsetHeight - (completeAtSectionEnd ? 0 : window.innerHeight));
            lastDrawnIdxRef.current = -1;
        };

        updateMetrics();
        window.addEventListener('resize', updateMetrics);
        ScrollTrigger.addEventListener('refresh', updateMetrics);

        return () => {
            window.removeEventListener('resize', updateMetrics);
            ScrollTrigger.removeEventListener('refresh', updateMetrics);
        };
    }, [containerRef, completeAtSectionEnd]);

    // ── progressive preload + demand loading ──────────────────────────────
    // Prime the first few frames immediately so the section never enters with an
    // empty canvas. The remaining sequence starts ahead of the viewport and uses
    // a small concurrency pool. A missing scroll-target frame is promoted into
    // the same pool instead of waiting for every earlier frame to finish first.
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const frames = activeFrames;
        if (!frames.length) return;

        let cancelled = false;
        let inFlight = 0;
        let backgroundInFlight = 0;
        let backgroundEnabled = false;
        let backgroundCursor = 0;

        const requested = new Set<number>();
        let priorityQueue: number[] = [0, 1, 2];
        const retryQueue: number[] = [];
        const retryQueued = new Set<number>();
        const retryCounts = new Map<number, number>();
        const failedFrames = new Set<number>();
        const retryTimers = new Set<number>();

        imagesRef.current = new Array(frames.length);
        loadedRef.current = new Set();
        lastDrawnIdxRef.current = -1;

        const isValidIndex = (index: number) =>
            index >= 0 && index < frames.length;

        function requestTarget(index: number) {
            if (cancelled || !isValidIndex(index)) return;
            // Replace stale demand, including on direction changes and when the
            // new target is already loaded. Active requests finish normally.
            priorityQueue = [index, index - 1, index + 1].filter(candidate =>
                isValidIndex(candidate) && !loadedRef.current.has(candidate)
                && !requested.has(candidate) && !failedFrames.has(candidate));
            pump();
        }

        function nextBackgroundIndex() {
            while (retryQueue.length) {
                const index = retryQueue.shift()!;
                retryQueued.delete(index);
                if (loadedRef.current.has(index) || requested.has(index) || failedFrames.has(index)) continue;
                return index;
            }
            if (!backgroundEnabled || reducedMotionRef.current) return -1;
            while (backgroundCursor < frames.length) {
                const index = backgroundCursor++;
                if (loadedRef.current.has(index) || requested.has(index)) continue;
                if (failedFrames.has(index)) continue;
                return index;
            }
            return -1;
        }

        function scheduleRetry(index: number) {
            const retries = retryCounts.get(index) ?? 0;
            if (retries >= FRAME_RETRY_LIMIT) {
                failedFrames.add(index);
                return;
            }

            const nextRetry = retries + 1;
            retryCounts.set(index, nextRetry);

            const timer = window.setTimeout(() => {
                retryTimers.delete(timer);
                if (!cancelled && !loadedRef.current.has(index) && !requested.has(index)
                    && !failedFrames.has(index) && !retryQueued.has(index)) {
                    // Retries must not restore obsolete scroll demand or consume
                    // the two slots reserved for the current target.
                    retryQueue.push(index);
                    retryQueued.add(index);
                    pump();
                }
            }, FRAME_RETRY_BASE_DELAY_MS * nextRetry);

            retryTimers.add(timer);
        }

        function startLoad(index: number, highPriority: boolean) {
            if (cancelled || !isValidIndex(index)) return;
            if (loadedRef.current.has(index) || requested.has(index)) return;

            requested.add(index);
            inFlight++;
            if (!highPriority) backgroundInFlight++;

            const img = new Image();
            img.decoding = 'async';
            if (highPriority || index <= 2) img.fetchPriority = 'high';
            imagesRef.current[index] = img;

            let settled = false;

            const settle = (loaded: boolean) => {
                if (settled) return;
                settled = true;

                img.onload = null;
                img.onerror = null;

                if (cancelled) return;

                requested.delete(index);
                inFlight = Math.max(0, inFlight - 1);
                if (!highPriority) backgroundInFlight = Math.max(0, backgroundInFlight - 1);

                if (loaded) {
                    loadedRef.current.add(index);
                    retryCounts.delete(index);
                } else {
                    delete imagesRef.current[index];
                    // A failed static-asset request must not permanently create a hole.
                    scheduleRetry(index);
                }

                // Do not wait for the slowest request in a fixed batch. As soon as
                // one slot settles, continue with the next queued/background frame.
                pump();
            };

            // Attach handlers before src so cached responses cannot outrun setup.
            img.onload = () => settle(true);
            img.onerror = () => settle(false);
            img.src = frames[index];
        }

        function pump() {
            if (cancelled) return;

            while (inFlight < MAX_CONCURRENT_LOADS) {
                let index = -1;
                let highPriority = false;

                while (priorityQueue.length) {
                    const candidate = priorityQueue.shift()!;
                    if (loadedRef.current.has(candidate) || requested.has(candidate) || failedFrames.has(candidate)) continue;
                    index = candidate;
                    highPriority = true;
                    break;
                }

                if (index < 0 && backgroundInFlight < MAX_BACKGROUND_LOADS
                    && (backgroundEnabled || retryQueue.length)) {
                    index = nextBackgroundIndex();
                }

                if (index < 0) break;
                startLoad(index, highPriority);
            }
        }

        // Expose demand-loading to the render loop. Fast scrolling can jump far
        // ahead of sequential preload, so the exact target gets loaded next.
        requestFrameRef.current = requestTarget;

        // Tiny eager warm-up: guarantees an initial drawable frame without
        // downloading the whole sequence while the user is still in the hero.
        pump();

        const preloadMarginPx = Math.max(800, Math.round(window.innerHeight * PRELOAD_AHEAD_VIEWPORTS));
        const io = new IntersectionObserver(
            ([entry]) => {
                // Keep demand slots available; pause speculative work away from the section.
                backgroundEnabled = entry.isIntersecting;
                if (backgroundEnabled) pump();
            },
            { rootMargin: `0px 0px ${preloadMarginPx}px 0px`, threshold: 0 },
        );

        io.observe(container);

        return () => {
            cancelled = true;
            priorityQueue = [];
            retryQueue.length = 0;
            retryQueued.clear();
            requestFrameRef.current = () => {};
            io.disconnect();
            retryTimers.forEach((timer) => window.clearTimeout(timer));
            retryTimers.clear();

            // Prevent stale callbacks from an unmounted/replaced sequence from
            // mutating the current loader state. Network cancellation is left to
            // the browser.
            imagesRef.current.forEach((img) => {
                if (!img) return;
                img.onload = null;
                img.onerror = null;
            });
            imagesRef.current = [];
            loadedRef.current = new Set();
            lastDrawnIdxRef.current = -1;
        };
    }, [containerRef, activeFrames]);

    // ── visibility gate (IntersectionObserver on scroll container) ────────────
    // Persists and gates the tick() render loop so no canvas work runs when
    // the section is off-screen.
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const io = new IntersectionObserver(
            ([entry]) => { isVisibleRef.current = entry.isIntersecting; },
            { threshold: 0 },
        );
        io.observe(container);
        return () => io.disconnect();
    }, [containerRef]);

    // ── mouse tracking ────────────────────────────────────────────────────────
    useEffect(() => {
        if (!mouseInteraction) return;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const onMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            if (
                e.clientX < rect.left || e.clientX > rect.right ||
                e.clientY < rect.top || e.clientY > rect.bottom
            ) return;
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            targetMouseRef.current = {
                x: (e.clientX - rect.left) * scaleX,
                y: (e.clientY - rect.top) * scaleY,
            };
            lastMoveTimeRef.current = performance.now();
        };

        window.addEventListener('mousemove', onMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMove);
    }, [mouseInteraction]);

    // ── tick (GSAP ticker — single RAF loop shared with Lenis + ST) ───────────
    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const IDLE_MS = 1500;

        const tick = () => {
            if (!isVisibleRef.current) return;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            const frames = activeFrames;
            if (!frames.length) return;

            const cw = canvas.width;
            const ch = canvas.height;

            const scrolled = window.scrollY - containerTopRef.current;
            const progress = reducedMotionRef.current ? 0 : Math.max(0, Math.min(1, scrolled / containerScrollHeightRef.current));
            const frameIdx = Math.min(
                frames.length - 1,
                Math.max(0, Math.round(progress * (frames.length - 1))),
            );
            // Keep demand current even when this frame is already available.
            requestFrameRef.current(frameIdx);

            // ── Nearest-frame fallback ────────────────────────────────────────
            // When the exact target frame hasn't loaded yet, walk outward in
            // both directions and draw the closest frame that is available.
            // This prevents the canvas from freezing on a stale frame while
            // batches are still loading (most visible on cold Netlify CDN).
            // A newly available exact/nearer frame changes drawIdx, so the next
            // tick redraws automatically without invalidating unrelated loads.
            let drawIdx = frameIdx;
            if (!loadedRef.current.has(frameIdx)) {
                let found = false;
                for (let delta = 1; delta < frames.length; delta++) {
                    const lo = frameIdx - delta;
                    const hi = frameIdx + delta;
                    if (lo >= 0 && loadedRef.current.has(lo)) {
                        drawIdx = lo;
                        found = true;
                        break;
                    }
                    if (hi < frames.length && loadedRef.current.has(hi)) {
                        drawIdx = hi;
                        found = true;
                        break;
                    }
                }
                // Nothing loaded at all yet — wait silently.
                if (!found) return;
            }

            const img = imagesRef.current[drawIdx];
            if (!img) return;

            if (mouseInteraction) {
                // Mouse path always redraws every frame (lerp changes
                // regardless of scroll) so no skip-check needed here.
                if (smoothMouseRef.current.x < 0) {
                    smoothMouseRef.current = { x: cw / 2, y: ch / 2 };
                    targetMouseRef.current = { x: cw / 2, y: ch / 2 };
                }

                const cursorIdle = (performance.now() - lastMoveTimeRef.current) > IDLE_MS;
                autoPhaseRef.current += 0.004;
                if (cursorIdle) {
                    targetMouseRef.current = {
                        x: cw * (0.5 + 0.30 * Math.sin(autoPhaseRef.current)),
                        y: ch * (0.5 + 0.25 * Math.sin(autoPhaseRef.current * 1.3 + 1.2)),
                    };
                }

                smoothMouseRef.current.x += (targetMouseRef.current.x - smoothMouseRef.current.x) * 0.04;
                smoothMouseRef.current.y += (targetMouseRef.current.y - smoothMouseRef.current.y) * 0.04;
                intensityRef.current += (1 - intensityRef.current) * 0.06;

                const intensity = intensityRef.current;
                const mx = smoothMouseRef.current.x;
                const my = smoothMouseRef.current.y;
                const shiftX = intensity * ((mx / cw - 0.5) * 8);
                const shiftY = intensity * ((my / ch - 0.5) * 8);

                if (!offscreenRef.current ||
                    offscreenRef.current.width !== cw ||
                    offscreenRef.current.height !== ch) {
                    offscreenRef.current = new OffscreenCanvas(cw, ch);
                }
                const offCtx = offscreenRef.current.getContext('2d')!;
                offCtx.clearRect(0, 0, cw, ch);
                if (objectFit === 'cover') drawCover(offCtx, img, cw, ch, shiftX, shiftY);
                else drawContain(offCtx, img, cw, ch);

                ctx.clearRect(0, 0, cw, ch);
                ctx.drawImage(offscreenRef.current, 0, 0);

                if (intensity > 0.01) {
                    const LENS_R = Math.round(Math.min(cw, ch) * 0.17);
                    const ZOOM = 1 + 0.075 * intensity;
                    const BRIGHT = 1 + 0.18 * intensity;
                    const DIAM = LENS_R * 2;

                    if (!lensBufferRef.current || lensRRef.current !== LENS_R) {
                        lensBufferRef.current = new OffscreenCanvas(DIAM, DIAM);
                        lensRRef.current = LENS_R;
                    }

                    const lensCtx = lensBufferRef.current.getContext('2d')!;
                    lensCtx.clearRect(0, 0, DIAM, DIAM);
                    lensCtx.filter = `brightness(${BRIGHT})`;
                    lensCtx.drawImage(
                        offscreenRef.current,
                        mx - (DIAM / ZOOM) / 2, my - (DIAM / ZOOM) / 2,
                        DIAM / ZOOM, DIAM / ZOOM,
                        0, 0, DIAM, DIAM,
                    );
                    lensCtx.filter = 'none';

                    lensCtx.globalCompositeOperation = 'destination-in';
                    const mask = lensCtx.createRadialGradient(LENS_R, LENS_R, 0, LENS_R, LENS_R, LENS_R);
                    mask.addColorStop(0, `rgba(0,0,0,${intensity})`);
                    mask.addColorStop(0.55, `rgba(0,0,0,${intensity * 0.9})`);
                    mask.addColorStop(0.80, `rgba(0,0,0,${intensity * 0.4})`);
                    mask.addColorStop(1, 'rgba(0,0,0,0)');
                    lensCtx.fillStyle = mask;
                    lensCtx.fillRect(0, 0, DIAM, DIAM);
                    lensCtx.globalCompositeOperation = 'source-over';

                    ctx.drawImage(lensBufferRef.current, Math.round(mx - LENS_R), Math.round(my - LENS_R));
                }

            } else {
                // ── Skip draw when the drawn frame hasn't changed ─────────────
                // Uses drawIdx (the actually rendered frame) not frameIdx (the
                // scroll target) so fallback frames don't cause false cache hits.
                if (drawIdx === lastDrawnIdxRef.current) return;
                lastDrawnIdxRef.current = drawIdx;

                ctx.clearRect(0, 0, cw, ch);
                if ((isMobile ? mobileObjectFit ?? objectFit : objectFit) === 'cover') drawCover(ctx, img, cw, ch);
                else drawContain(ctx, img, cw, ch);
            }
        };

        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, [containerRef, activeFrames, objectFit, mobileObjectFit, mouseInteraction, isMobile]);

    return (
        <canvas
            ref={canvasRef}
            style={{ display: 'block', width: '100%', height: '100%' }}
        />
    );
}
