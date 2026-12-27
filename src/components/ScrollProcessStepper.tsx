import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { BlurTextReveal, SectionKicker } from './LuxuryPrimitives';

export interface ScrollProcessStepItem {
  id: string;
  index: string;
  tabLabel: string;
  metaLeft: string;
  metaRight: string;
  title: string;
  description: string;
  takeaways: string[];
}

interface ScrollProcessStepperProps {
  sectionId: string;
  ariaLabel: string;
  bgClass: string;
  hideHeader?: boolean;
  kicker: string;
  headline: string;
  leadText?: string;
  steps: ScrollProcessStepItem[];
  stepLength?: number;
  drawSpeed?: number;
  nextButtonPrefix?: string;
  firstButtonLabel?: string;
  mediaFrameClass?: string;
  renderMedia: (args: {
    step: ScrollProcessStepItem;
    index: number;
    state: 'on' | 'out' | 'off';
    uid: string;
  }) => ReactNode;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const STEPPER_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const STEPPER_DOT_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
const SCROLL_PHYSICS = { lag: 0.72, smooth: 56, neck: 110 };
const TICK_SPEC = { rest: 12, peak: 26, reach: 84, width: 1 };
const TRACK_PAD_X = 8;
const TICKS_HEIGHT = 26;
const FLIP_TRANSITION_MS = 460;

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

const smoothStep = (t: number) => t * t * (3 - 2 * t);

function findScrollContainer(el: HTMLElement): HTMLElement | Window {
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    const overflowY = getComputedStyle(parent).overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      parent.scrollHeight > parent.clientHeight
    ) {
      return parent;
    }
  }
  return window;
}

function SplitWords({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="sm-ps-word inline-block whitespace-pre"
          style={{ '--w': idx } as CSSProperties}
        >
          {word}{' '}
        </span>
      ))}
    </>
  );
}

interface TickRecord {
  x: number;
  el: SVGLineElement;
  past: boolean;
  height: number;
}

export function ScrollProcessStepper({
  sectionId,
  ariaLabel,
  bgClass,
  hideHeader = false,
  kicker,
  headline,
  leadText,
  steps,
  stepLength = 42,
  drawSpeed = 1,
  nextButtonPrefix = 'Next',
  firstButtonLabel = 'Back to start',
  mediaFrameClass = 'bg-site-surface/75 border-site-border',
  renderMedia,
}: ScrollProcessStepperProps) {
  const total = steps.length;
  const stepNamesKey = steps.map((s) => s.tabLabel).join('\n');
  const rawId = useId().replace(/:/g, '');

  const [activeIdx, setActiveIdx] = useState(0);
  const [exitingIdx, setExitingIdx] = useState<number | null>(null);

  const rootRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const ticksSvgRef = useRef<SVGSVGElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const pillNumRef = useRef<HTMLSpanElement | null>(null);
  const pillNameRef = useRef<HTMLSpanElement | null>(null);
  const pillOldNameRef = useRef<HTMLSpanElement | null>(null);
  const compactTipRef = useRef<HTMLSpanElement | null>(null);
  const gooBlobRef = useRef<HTMLSpanElement | null>(null);
  const gooNeckRef = useRef<HTMLSpanElement | null>(null);
  const probeRef = useRef<HTMLSpanElement | null>(null);
  const dotButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const gooDotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (exitingIdx === null) return;
    const timer = window.setTimeout(() => setExitingIdx(null), 320);
    return () => window.clearTimeout(timer);
  }, [exitingIdx, activeIdx]);

  useLayoutEffect(() => {
    const rootEl = rootRef.current;
    const trackEl = trackRef.current;
    const ticksSvg = ticksSvgRef.current;
    const pillEl = pillRef.current;
    const pillNumEl = pillNumRef.current;
    const pillNameEl = pillNameRef.current;
    const pillOldNameEl = pillOldNameRef.current;
    const tipEl = compactTipRef.current;
    const blobEl = gooBlobRef.current;
    const neckEl = gooNeckRef.current;
    const probeEl = probeRef.current;

    if (
      !rootEl ||
      !trackEl ||
      !ticksSvg ||
      !pillEl ||
      !pillNumEl ||
      !pillNameEl ||
      !pillOldNameEl ||
      !tipEl ||
      !blobEl ||
      !neckEl ||
      !probeEl ||
      total < 2
    ) {
      return;
    }

    const stepLabels = stepNamesKey.split('\n');
    const dotButtons = dotButtonRefs.current;
    const gooDots = gooDotRefs.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const metrics = {
      width: 0,
      pillH: 36,
      dotSize: 24,
      neckReach: 0,
      flipGap: Infinity,
    };

    let centers: number[] = [];
    let pillWidths: number[] = [];
    let labelWidths: number[] = [];
    let ticks: TickRecord[] = [];

    let smoothStepPos = -1;
    let lagStepPos = 0;
    let animatedPillW = 0;
    let committedStep = -1;
    let prevTime = 0;

    let labelSide: 0 | 1 = 0;
    let blendedSide = 0;
    let sideFlipFrom = 0;
    let sideFlipStart = 0;

    let oldLabelSide: 0 | 1 = 0;
    let oldLabelWidth = 0;
    let oldLabelUntil = 0;

    const readProgress = () => {
      const rect = rootEl.getBoundingClientRect();
      return clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
    };

    const centerAt = (stepPos: number) => {
      const idx = Math.min(total - 2, Math.max(0, Math.floor(stepPos)));
      return centers[idx] + (centers[idx + 1] - centers[idx]) * (stepPos - idx) + 0.5;
    };

    const retriggerAnimationClass = (el: HTMLElement, cls: string) => {
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    };

    const tickFrame = (now: number, snapImmediate = false) => {
      if (!centers.length) return;
      const dt = prevTime && !snapImmediate ? Math.min(64, now - prevTime) : 16.7;
      prevTime = now;

      const rawTarget = clamp(readProgress() * total - 0.5, 0, total - 1);

      smoothStepPos =
        snapImmediate || reducedMotion || smoothStepPos < 0
          ? rawTarget
          : smoothStepPos +
            (rawTarget - smoothStepPos) * (1 - Math.exp(-dt / SCROLL_PHYSICS.smooth));

      const lagMs = -16.7 / Math.log(SCROLL_PHYSICS.lag);
      lagStepPos =
        snapImmediate || reducedMotion
          ? smoothStepPos
          : lagStepPos +
            (rawTarget - lagStepPos) *
              (1 - Math.exp(-dt / (SCROLL_PHYSICS.smooth + 2 * lagMs)));

      const activeCenterX = centerAt(smoothStepPos);
      const laggedCenterX = centerAt(lagStepPos);
      const pillHalfH = metrics.pillH / 2;

      const labelFitsRight = (idx: number) =>
        activeCenterX - pillHalfH + pillWidths[idx] <= metrics.width - TRACK_PAD_X;

      let candidate = Math.round(smoothStepPos);
      if (candidate > 0 && !labelFitsRight(candidate) && labelFitsRight(candidate - 1)) {
        candidate -= 1;
      }

      if (candidate !== committedStep) {
        const isFirst = committedStep < 0;
        if (!isFirst && !reducedMotion) {
          pillOldNameEl.textContent = pillNameEl.textContent;
          oldLabelSide = labelSide;
          oldLabelWidth = labelWidths[committedStep];
          oldLabelUntil = now + 260;
          retriggerAnimationClass(pillOldNameEl, 'is-out');
        }
        const previousStep = committedStep;
        committedStep = candidate;
        pillNumEl.textContent = String(committedStep + 1);
        pillNameEl.textContent = stepLabels[committedStep] ?? '';
        tipEl.textContent = stepLabels[committedStep] ?? '';

        if (!isFirst && !reducedMotion) {
          retriggerAnimationClass(pillEl, 'is-swap');
          retriggerAnimationClass(tipEl, 'is-swap');
        }

        dotButtons.forEach((btn, idx) => {
          if (!btn) return;
          if (idx === committedStep) {
            btn.setAttribute('aria-current', 'step');
          } else {
            btn.removeAttribute('aria-current');
          }
        });

        setActiveIdx(committedStep);
        if (!isFirst) {
          setExitingIdx(previousStep);
        }
      }

      const nextSide: 0 | 1 = labelFitsRight(committedStep) ? 0 : 1;
      if (nextSide !== labelSide) {
        labelSide = nextSide;
        sideFlipFrom = blendedSide;
        sideFlipStart = now;
      }
      blendedSide =
        snapImmediate || reducedMotion
          ? labelSide
          : sideFlipFrom +
            (labelSide - sideFlipFrom) *
              smoothStep(clamp((now - sideFlipStart) / FLIP_TRANSITION_MS));

      const widthDelta =
        (pillWidths[committedStep] - animatedPillW) * (1 - Math.pow(0.72, dt / 16.7));
      animatedPillW =
        snapImmediate || reducedMotion || !animatedPillW
          ? pillWidths[committedStep]
          : animatedPillW + clamp(widthDelta, -3.5, 3.5);

      const overflowFactor = Math.max(
        blendedSide,
        clamp(
          (activeCenterX - pillHalfH + animatedPillW - (metrics.width - TRACK_PAD_X)) /
            Math.max(1, animatedPillW - metrics.pillH)
        )
      );

      const clampCenter = (cx: number) =>
        clamp(cx, TRACK_PAD_X + animatedPillW / 2, metrics.width - TRACK_PAD_X - animatedPillW / 2);

      const shiftOffset = ((1 - 2 * overflowFactor) * (animatedPillW - metrics.pillH)) / 2;
      const headCenter = clampCenter(activeCenterX + shiftOffset);
      const tailCenter = clampCenter(laggedCenterX + shiftOffset);
      const pillLeft = headCenter - animatedPillW / 2;

      pillEl.style.width = `${animatedPillW.toFixed(2)}px`;
      pillEl.style.transform = `translate3d(${pillLeft.toFixed(2)}px,0,0)`;

      pillNumEl.style.transform = `translate3d(${(activeCenterX - metrics.dotSize / 2 - pillLeft).toFixed(2)}px,0,0)`;

      const nameOffsetX =
        (overflowFactor
          ? activeCenterX - pillHalfH - labelWidths[committedStep]
          : activeCenterX + pillHalfH) - pillLeft;
      pillNameEl.style.transform = `translate3d(${nameOffsetX.toFixed(2)}px,-50%,0)`;

      if (now < oldLabelUntil) {
        const oldOffsetX =
          (oldLabelSide
            ? activeCenterX - pillHalfH - oldLabelWidth
            : activeCenterX + pillHalfH) - pillLeft;
        pillOldNameEl.style.transform = `translate3d(${oldOffsetX.toFixed(2)}px,-50%,0)`;
      } else {
        pillOldNameEl.classList.remove('is-out');
      }

      const blobLeft = Math.min(headCenter, tailCenter) - animatedPillW / 2;
      const blobWidth = Math.abs(headCenter - tailCenter) + animatedPillW;
      blobEl.style.width = `${blobWidth.toFixed(2)}px`;
      blobEl.style.transform = `translate3d(${blobLeft.toFixed(2)}px,0,0)`;

      let anchorDotX = 0;
      let pillCenterJoinX = 0;
      let dotGap = Infinity;
      for (let i = total - 1; i >= 0; i--) {
        if (centers[i] + 0.5 + metrics.dotSize / 2 <= blobLeft) {
          anchorDotX = centers[i] + 0.5;
          pillCenterJoinX = blobLeft + animatedPillW / 2;
          dotGap = blobLeft - (anchorDotX + metrics.dotSize / 2);
          break;
        }
      }
      const effectiveNeckReach =
        metrics.neckReach +
        (Math.min(metrics.neckReach, metrics.flipGap) - metrics.neckReach) * overflowFactor;
      const neckThickness =
        dotGap <= 0 || reducedMotion
          ? 0
          : metrics.dotSize * 0.62 * Math.max(0, 1 - dotGap / effectiveNeckReach);
      neckEl.style.setProperty(
        '--nh',
        `${neckThickness < 3 ? 0 : neckThickness.toFixed(2)}px`
      );
      neckEl.style.width = `${Math.max(0, pillCenterJoinX - anchorDotX).toFixed(2)}px`;
      neckEl.style.transform = `translate3d(${anchorDotX.toFixed(2)}px,0,0)`;

      const progressHorizon = Math.max(activeCenterX, laggedCenterX);
      const coverRadius = metrics.dotSize / 2 - 2;

      dotButtons.forEach((btn, idx) => {
        if (!btn) return;
        const cx = centers[idx] + 0.5;
        btn.classList.toggle('is-past', cx <= progressHorizon + 0.5);
        btn.classList.toggle(
          'is-covered',
          cx + coverRadius > blobLeft && cx - coverRadius < blobLeft + blobWidth
        );
        btn.classList.toggle('is-here', idx === committedStep && cx <= activeCenterX + 0.5);
        btn.classList.toggle('is-ahead', idx === committedStep && cx > activeCenterX + 0.5);
      });

      gooDots.forEach((dot, idx) => {
        dot?.classList.toggle('is-past', centers[idx] + 0.5 <= progressHorizon + 0.5);
      });

      for (const tick of ticks) {
        const isPast = tick.x + 0.5 <= progressHorizon + 0.5;
        if (isPast !== tick.past) {
          tick.past = isPast;
          tick.el.setAttribute(
            'stroke',
            isPast ? 'var(--sm-primary)' : 'var(--sm-border-strong)'
          );
        }
        const dist = Math.max(0, blobLeft - tick.x, tick.x - (blobLeft + blobWidth));
        const swellH =
          Math.round(
            (TICK_SPEC.rest +
              (TICK_SPEC.peak - TICK_SPEC.rest) *
                smoothStep(clamp(1 - dist / TICK_SPEC.reach))) *
              2
          ) / 2;
        if (swellH !== tick.height) {
          tick.height = swellH;
          tick.el.setAttribute('y1', String(TICKS_HEIGHT + (swellH - TICK_SPEC.width) / 2));
          tick.el.setAttribute('y2', String(TICKS_HEIGHT - (swellH - TICK_SPEC.width) / 2));
        }
      }
    };

    const measure = () => {
      const width = trackEl.clientWidth;
      if (!width) return;

      rootEl.classList.remove('is-compact');
      metrics.width = width;
      metrics.pillH = pillEl.offsetHeight || 36;
      metrics.dotSize = dotButtons[0]?.offsetWidth ?? 24;

      const pillHalfH = metrics.pillH / 2;
      const probeChildren = Array.from(probeEl.children) as HTMLElement[];

      const computeCenters = () =>
        Array.from({ length: total }, (_, idx) =>
          Math.round(
            TRACK_PAD_X +
              pillHalfH +
              ((width - 2 * TRACK_PAD_X - metrics.pillH - 1) * idx) / (total - 1)
          )
        );

      const computeWidths = () =>
        probeChildren.map((el) => Math.ceil(el.getBoundingClientRect().width));

      centers = computeCenters();
      pillWidths = computeWidths();
      labelWidths = probeChildren.map((el) =>
        el.lastElementChild ? el.lastElementChild.getBoundingClientRect().width : 0
      );

      const overlaps =
        centers[total - 1] + pillHalfH - pillWidths[total - 1] - 6 <
          centers[total - 2] + metrics.dotSize / 2 ||
        pillWidths.some(
          (w, idx) =>
            idx < total - 1 &&
            centers[idx] - pillHalfH + w + 6 > centers[idx + 1] - metrics.dotSize / 2
        );

      if (overlaps) {
        rootEl.classList.add('is-compact');
        centers = computeCenters();
        pillWidths = computeWidths();
      }

      const stepGap = centers[1] - centers[0];
      metrics.neckReach = Math.min(
        (SCROLL_PHYSICS.neck * stepGap) / (1200 / total),
        stepGap - (metrics.pillH + metrics.dotSize) / 2
      );
      metrics.flipGap =
        centers[total - 1] +
        pillHalfH -
        pillWidths[total - 1] -
        (centers[total - 2] + metrics.dotSize / 2);

      dotButtons.forEach((btn, idx) => {
        if (btn) btn.style.left = `${centers[idx] + 0.5}px`;
      });
      gooDots.forEach((dot, idx) => {
        if (dot) dot.style.left = `${centers[idx] + 0.5}px`;
      });

      const tickXs: number[] = [];
      for (let i = 0; i < total - 1; i++) {
        const span = centers[i + 1] - centers[i];
        const count = Math.max(4, Math.round(span / 12));
        for (let k = 0; k < count; k++) {
          tickXs.push(centers[i] + Math.round((k * span) / count));
        }
      }
      tickXs.push(centers[total - 1]);

      ticksSvg.setAttribute('viewBox', `0 0 ${width} ${TICKS_HEIGHT}`);
      ticksSvg.replaceChildren();

      ticks = tickXs
        .filter((tx) => centers.every((cx) => Math.abs(tx - cx) >= metrics.dotSize / 2 + 4))
        .map((tx) => {
          const line = document.createElementNS(SVG_NS, 'line');
          line.setAttribute('stroke', 'var(--sm-border-strong)');
          line.setAttribute('x1', String(tx + 0.5));
          line.setAttribute('x2', String(tx + 0.5));
          line.setAttribute(
            'y1',
            String(TICKS_HEIGHT + (TICK_SPEC.rest - TICK_SPEC.width) / 2)
          );
          line.setAttribute(
            'y2',
            String(TICKS_HEIGHT - (TICK_SPEC.rest - TICK_SPEC.width) / 2)
          );
          ticksSvg.append(line);
          return { x: tx, el: line, past: false, height: TICK_SPEC.rest };
        });

      tickFrame(performance.now(), true);
    };

    let rafId = 0;
    let isIntersecting = false;

    const rafLoop = (ts: number) => {
      tickFrame(ts);
      rafId = isIntersecting ? window.requestAnimationFrame(rafLoop) : 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
      if (isIntersecting && !rafId) {
        prevTime = 0;
        rafId = window.requestAnimationFrame(rafLoop);
      }
    });
    observer.observe(rootEl);

    const resizeObserver = new ResizeObserver(() => {
      if (trackEl.clientWidth !== metrics.width) {
        measure();
      }
    });
    resizeObserver.observe(trackEl);

    measure();
    void document.fonts?.ready.then(measure);

    return () => {
      isIntersecting = false;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, [total, stepNamesKey]);

  const scrollToStep = useCallback(
    (stepIdx: number) => {
      const rootEl = rootRef.current;
      if (!rootEl) return;

      const clampedIdx = Math.max(0, Math.min(total - 1, stepIdx));
      const rect = rootEl.getBoundingClientRect();
      const scrollSpan = Math.max(1, rect.height - window.innerHeight);
      const deltaY = rect.top + scrollSpan * ((clampedIdx + 0.5) / total);
      const targetY = Math.max(0, window.scrollY + deltaY);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!reducedMotion && document.documentElement.classList.contains('lenis')) {
        window.dispatchEvent(
          new CustomEvent('sattvik:scroll-to', {
            detail: { target: targetY, duration: 0.68 },
          })
        );
        return;
      }

      const scroller = findScrollContainer(rootEl);
      if (scroller === window) {
        window.scrollTo({
          top: targetY,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      } else {
        (scroller as HTMLElement).scrollBy({
          top: deltaY,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [total]
  );

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-label={ariaLabel}
      className={`sm-ps-root scroll-mt-24 relative w-full ${bgClass} ${
        hideHeader ? '' : 'border-t border-site-border/75'
      }`}
      style={
        {
          height: `calc(100svh + ${(total - 1) * stepLength}svh)`,
          '--ps-k': Math.max(0.25, drawSpeed),
        } as CSSProperties
      }
    >
      {/* Hidden SVG goo filter */}
      <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden="true">
        <filter
          id={`${rawId}-goo`}
          x="-5%"
          y="-60%"
          width="110%"
          height="220%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="5" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -13" />
        </filter>
      </svg>

      {/* Sticky pinned full-viewport stage (entire component stays cleanly inside screen) */}
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-x-clip px-3.5 pt-[62px] pb-2 sm:px-8 sm:pt-[82px] sm:pb-5">
        <div className="mx-auto grid w-full max-w-[1160px] grid-cols-[minmax(0,1fr)] justify-items-center">
          {!hideHeader ? (
            <div className="mb-3 max-w-2xl text-center sm:mb-5">
              <div className="flex justify-center">
                <SectionKicker label={kicker} />
              </div>
              <BlurTextReveal
                as="h2"
                mode="word"
                text={headline}
                className="mt-2 sm-display text-[clamp(1.65rem,2.7vw,2.45rem)] text-site-ink text-balance"
              />
            </div>
          ) : leadText ? (
            <div className="mb-2.5 flex flex-wrap items-baseline justify-center gap-x-2 text-center sm:mb-5">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-site-accent tabular-nums">
                {total} stages
              </span>
              <span className="text-site-ink-subtle" aria-hidden="true">
                ·
              </span>
              <span className="text-[13.5px] font-normal text-site-ink-muted sm:text-[15px]">
                {leadText}
              </span>
            </div>
          ) : null}

          {/* Tactile Vernier Ruler Track + Gooey Liquid Pill */}
          <div
            ref={trackRef}
            className="relative h-[52px] w-full max-w-[920px] rounded-[28px] border border-site-border bg-white shadow-[0_6px_24px_-14px_rgba(22,50,79,0.12)] [.is-compact_&]:mt-[40px]"
          >
            <svg
              ref={ticksSvgRef}
              className="sm-ps-ticks pointer-events-none absolute left-0 top-0 h-[26px] w-full overflow-visible"
              strokeWidth={1}
              strokeLinecap="round"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute inset-x-0 -inset-y-6"
              style={{ filter: `url(#${rawId}-goo)` }}
              aria-hidden="true"
            >
              {steps.map((step, idx) => (
                <span
                  key={step.id}
                  ref={(el) => {
                    gooDotRefs.current[idx] = el;
                  }}
                  className="sm-ps-bdot absolute top-[38px] -ml-3 size-6 rounded-full bg-site-primary"
                />
              ))}
              <span
                ref={gooNeckRef}
                className="absolute left-0 top-[calc(50px-var(--nh,0px)/2)] h-[var(--nh,0px)] rounded-full bg-site-primary"
              />
              <span
                ref={gooBlobRef}
                className="absolute left-0 top-8 h-9 rounded-full bg-site-primary"
              />
            </div>

            <ol aria-label={`${kicker} steps`} className="absolute inset-0 m-0 list-none p-0">
              {steps.map((step, idx) => (
                <li key={step.id}>
                  <button
                    ref={(el) => {
                      dotButtonRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    aria-label={`Step ${idx + 1}: ${step.tabLabel}`}
                    className="absolute top-[14px] -ml-3 grid size-6 cursor-pointer place-items-center rounded-full border-0 bg-site-surface p-0 font-mono text-[11px] font-medium leading-[1.2] tracking-[0.02em] text-site-ink-muted ring-1 ring-inset ring-site-border-strong hover:text-site-ink hover:ring-site-primary focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-site-primary tabular-nums [&.is-ahead]:opacity-0 [&.is-covered]:opacity-0 [&.is-here.is-here]:!text-transparent [&.is-past]:!bg-transparent [&.is-past]:!text-white [&.is-past]:!ring-0"
                    style={{
                      transition: `background-color .28s ${STEPPER_DOT_EASE}, box-shadow .28s ${STEPPER_DOT_EASE}, color .28s ${STEPPER_DOT_EASE}, opacity .16s ${STEPPER_EASE}`,
                    }}
                  >
                    {idx + 1}
                  </button>
                </li>
              ))}
            </ol>

            <span
              ref={pillRef}
              aria-hidden="true"
              className="sm-ps-pill pointer-events-none absolute left-0 top-2 h-9 overflow-hidden whitespace-nowrap text-white"
            >
              <span
                ref={pillNumRef}
                className="sm-ps-num absolute left-0 top-[6px] grid size-6 place-items-center rounded-full bg-white/15 font-mono text-[11px] font-medium leading-[1.2] tracking-[0.02em] tabular-nums"
              />
              <span
                ref={pillNameRef}
                className="sm-ps-name absolute left-0 top-1/2 text-[14.5px] font-medium leading-[1.25] tracking-[-0.01em]"
              />
              <span
                ref={pillOldNameRef}
                className="sm-ps-name sm-ps-old absolute left-0 top-1/2 text-[14.5px] font-medium leading-[1.25] tracking-[-0.01em]"
              />
            </span>

            <span
              ref={compactTipRef}
              aria-hidden="true"
              className="sm-ps-tip absolute bottom-[calc(100%+10px)] left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-site-primary px-4 py-1.5 text-[13.5px] sm:text-[14px] font-medium leading-[1.3] text-white shadow-[0_8px_20px_-8px_rgba(22,50,79,0.35)] [.is-compact_&]:block"
            />

            <span
              ref={probeRef}
              aria-hidden="true"
              className="pointer-events-none invisible absolute left-0 top-0"
            >
              {steps.map((step) => (
                <span
                  key={`probe-${step.id}`}
                  className="absolute flex h-9 w-max items-center gap-1.5 whitespace-nowrap pl-[6px] pr-3 [.is-compact_&]:pr-[6px]"
                >
                  <span className="size-6 flex-none" />
                  <span className="sm-ps-name text-[14.5px] font-medium tracking-[-0.01em]">
                    {step.tabLabel}
                  </span>
                </span>
              ))}
            </span>
          </div>

          {/* Synchronized Step Content Card */}
          <div
            aria-live="polite"
            className="mt-3.5 grid w-full rounded-[24px] sm:rounded-[28px] border border-site-border bg-white p-2.5 shadow-[0_24px_60px_-30px_rgba(22,50,79,0.16)] sm:mt-5 sm:p-4"
          >
            {steps.map((step, idx) => {
              const isOn = idx === activeIdx;
              const isOut = !isOn && exitingIdx === idx;
              const state: 'on' | 'out' | 'off' = isOn ? 'on' : isOut ? 'out' : 'off';

              return (
                <article
                  key={step.id}
                  aria-hidden={!isOn}
                  className={`[grid-area:1/1] grid grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,4.6fr)_minmax(0,7.4fr)] md:gap-6 ${
                    isOn ? '' : 'pointer-events-none'
                  }`}
                >
                  <div
                    className="sm-ps-text flex flex-col justify-between p-1.5 sm:p-4 md:min-h-[380px] lg:min-h-[430px]"
                    data-on={isOn}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11.5px] sm:text-[12px] text-site-accent">
                        <span className="grid size-7 sm:size-8 shrink-0 place-items-center rounded-full border border-site-border bg-site-canvas font-mono text-[11px] sm:text-[11.5px] font-medium tracking-[0.04em] text-site-ink tabular-nums shadow-[0_2px_8px_-4px_rgba(22,50,79,0.14)]">
                          {step.index}
                        </span>
                        <span className="font-mono text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.12em]">
                          {step.metaLeft}
                        </span>
                        <span className="text-site-ink-subtle" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.1em] text-site-ink-muted">
                          {step.metaRight}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-[clamp(1.22rem,2.2vw,1.95rem)] font-medium leading-[1.16] tracking-[-0.02em] text-site-ink sm:mt-3 md:mt-5">
                        <SplitWords text={step.title} />
                      </h3>

                      <p className="mt-1.5 max-w-[38ch] text-pretty text-[13.5px] font-normal leading-[1.52] text-site-ink-muted sm:mt-3 sm:text-[15.5px] sm:leading-[1.6]">
                        {step.description}
                      </p>

                      <ul className="mt-2.5 space-y-1 border-t border-site-border pt-2.5 sm:mt-3.5 sm:space-y-1.5 sm:pt-3 md:mt-5 md:space-y-2 md:pt-4">
                        {step.takeaways.map((point) => (
                          <li
                            key={point}
                            className="flex items-center gap-2 text-[12px] font-normal text-site-ink-2 sm:gap-2.5 sm:text-[13.5px]"
                          >
                            <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-site-accent-soft text-site-accent">
                              <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2.5 pt-1 md:mt-6 md:pt-2">
                      <div className="flex w-full sm:w-auto items-center gap-2">
                        <button
                          type="button"
                          onClick={() => scrollToStep((idx - 1 + total) % total)}
                          aria-label="Previous step"
                          className="inline-flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-[6px] border border-site-border-strong bg-white text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollToStep((idx + 1) % total)}
                          aria-label="Next step"
                          className="inline-flex min-h-[36px] sm:min-h-[40px] flex-1 sm:flex-initial min-w-0 items-center justify-center gap-1.5 rounded-[6px] bg-site-primary px-3 sm:px-4 py-1.5 sm:py-2 text-[12px] sm:text-[12.5px] font-medium text-white transition-colors hover:bg-site-primary-hover cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary"
                        >
                          <span className="truncate">
                            {idx === total - 1
                              ? firstButtonLabel
                              : `${nextButtonPrefix}: ${steps[idx + 1]?.tabLabel}`}
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                        </button>
                      </div>

                      <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-site-ink-subtle sm:inline tabular-nums">
                        {step.index} / 0{total}
                      </span>
                    </div>
                  </div>

                  {/* Right/Bottom Media Showcase Frame — Subtle Tinted Studio Canvas + Dot Grid */}
                  <div
                    className={`relative aspect-[616/460] max-h-[28svh] min-[390px]:max-h-[31svh] sm:max-h-[38svh] w-full overflow-hidden rounded-[18px] sm:rounded-[22px] border text-site-primary md:h-full md:min-h-[380px] lg:min-h-[430px] md:max-h-[58svh] ${
                      isOn ? mediaFrameClass : 'bg-transparent border-transparent'
                    }`}
                    style={{
                      transform: isOn ? 'none' : 'scale(0.985)',
                      opacity: isOn ? 1 : 0,
                      transition: isOn
                        ? `transform .32s ${STEPPER_EASE}, opacity .24s ${STEPPER_EASE}`
                        : `transform .18s ${STEPPER_EASE}, opacity .14s ${STEPPER_EASE}`,
                      backgroundImage: isOn
                        ? 'radial-gradient(var(--sm-border-strong) 1px, transparent 1px)'
                        : undefined,
                      backgroundSize: '20px 20px',
                    }}
                  >
                    {isOn && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-site-border bg-white/92 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-[0.04em] text-site-ink shadow-xs backdrop-blur-xs"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-site-accent-spark" />
                        <span>
                          {step.index} · {step.metaLeft}
                        </span>
                      </div>
                    )}
                    {renderMedia({
                      step,
                      index: idx,
                      state,
                      uid: `${rawId}-step-${idx}`,
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
