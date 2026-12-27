import { useEffect, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  Play,
} from 'lucide-react';
import {
  AIC_GGSIPU_LOGO_IMAGE,
  BRAND_DETAILS,
  HERO_SECTION_POSTER,
  HERO_SECTION_VIDEO,
  RHOPE_LOGO_IMAGE,
  VIMHANS_LOGO_IMAGE,
  WBC_LOGO_IMAGE,
} from '../data/sattvikData';
import { CHAIR_HEADSET_CTA_IMAGE } from '../data/pagesData';
import {
  KeyFeaturesSection,
} from './ClinicalHighlightsSections';
import { ClinicalFaqSection } from './ClinicalFaqSection';
import { GlobalEvidenceBand } from './GlobalEvidenceBand';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import { EditorialImage } from './EditorialMedia';
import { HowItWorksSection } from './HowItWorksSection';
import { MeetHeadsetSection } from './MeetHeadsetSection';
import { SectionProgressRail } from './SectionProgressRail';
import { TherapeuticModulesSection } from './TherapeuticModulesSection';
import { WhoItsForSection } from './WhoItsForSection';
import { EDITORIAL_EASE } from './LuxuryPrimitives';
import type { PageRoute } from './SiteChrome';
import { ClinicalGapSection } from './ClinicalGapVariants';
import { ClinicalMicroIcon } from './svg/SattvikBrandAndIcons';

interface HomePageProps {
  onNavigate: (
    route: PageRoute,
    options?: {
      vrArea?: string | null;
      sectionId?: string | null;
      specialtyId?: string | null;
    }
  ) => void;
  onSelectContactAction: (
    intent: InquiryIntent,
    topic?: string | null,
    role?: string | null
  ) => void;
  initialVrArea?: string | null;
  onVrAreaConsumed?: () => void;
}

const ABOUT_VRET_ROOM_IMAGE = '/src/assets/images/about_vret_room_real.jpg';

/** Superorganism-style sticky-bottom chapter curtain revealed with scroll-linked depth bloom as the previous rounded sheet peels upward */
function CurtainPeelHeader({
  index,
  kicker,
  title,
  subtitle,
  bgClass,
  bgColor,
  zIndex,
  dark = false,
  compact = false,
}: {
  index: string;
  kicker: string;
  title: string;
  subtitle: string;
  bgClass: string;
  bgColor?: string;
  zIndex: number;
  dark?: boolean;
  compact?: boolean;
}) {
  const headerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ['start end', 'end end'],
  });

  const smoothReveal = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.28,
    restDelta: 0.001,
  });

  const contentY = useTransform(smoothReveal, [0, 0.88], [28, 0]);
  const contentScale = useTransform(smoothReveal, [0, 0.88], [0.962, 1]);
  const contentOpacity = useTransform(smoothReveal, [0, 0.52], [0.6, 1]);

  return (
    <div
      ref={headerRef}
      style={{ zIndex, ...(bgColor ? { backgroundColor: bgColor } : {}) }}
      data-header-dark={dark ? 'true' : undefined}
      className={`sm-peel-sticky-header ${compact ? 'sm-peel-compact ' : ''}${bgClass} ${
        dark ? 'text-white' : 'text-site-ink'
      }`}
    >
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: contentY,
                scale: contentScale,
                opacity: contentOpacity,
                willChange: 'transform, opacity',
              }
        }
        className="mx-auto flex max-w-[1160px] flex-col items-center justify-center px-5 py-2 text-center sm:px-8 sm:py-3 lg:py-4"
      >
        <p
          className={`ws-kicker inline-flex items-center gap-2 text-[13.5px] font-semibold leading-[1.4] tracking-[0.01em] tabular-nums ${
            dark ? 'text-site-dark-highlight' : 'text-site-accent'
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              dark ? 'bg-site-accent-spark' : 'bg-site-accent-spark ring-1 ring-site-primary/25'
            }`}
          />
          <span>{index} · {kicker}</span>
        </p>
        <h2
          className={`mt-2.5 sm:mt-3 font-display text-[clamp(2rem,3.3vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-balance ${
            dark ? 'text-white' : 'text-site-ink'
          }`}
        >
          {title}
        </h2>
        <p
          className={`ws-subheadline mt-2.5 sm:mt-3.5 max-w-[48ch] text-[clamp(1.03rem,1.32vw,1.2rem)] font-normal leading-[1.5] tracking-[-0.012em] ${
            dark ? 'text-site-dark-muted' : 'text-site-ink-muted'
          }`}
        >
          {subtitle}
        </p>
      </motion.div>
    </div>
  );
}

export function HomePage({
  onNavigate,
  onSelectContactAction,
  initialVrArea = null,
  onVrAreaConsumed,
}: HomePageProps) {
  const prefersReducedMotion = useReducedMotion();

  const ctaSectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress: ctaEnterProgress } = useScroll({
    target: ctaSectionRef,
    offset: ['start end', 'center center'],
  });
  const { scrollYProgress: ctaPeelProgress } = useScroll({
    target: ctaSectionRef,
    offset: ['end end', 'end start'],
  });
  const smoothCtaEnter = useSpring(ctaEnterProgress, {
    stiffness: 190,
    damping: 30,
    mass: 0.3,
    restDelta: 0.001,
  });
  const smoothCtaPeel = useSpring(ctaPeelProgress, {
    stiffness: 185,
    damping: 30,
    mass: 0.32,
    restDelta: 0.001,
  });
  const ctaMediaScale = useTransform(smoothCtaEnter, [0, 1], [1.06, 1]);
  const ctaMediaY = useTransform(smoothCtaPeel, [0, 1], [0, -36]);
  const ctaContentY = useTransform(smoothCtaEnter, [0, 1], [44, 0]);
  const ctaContentScale = useTransform(smoothCtaEnter, [0, 1], [0.95, 1]);
  const ctaContentOpacity = useTransform(smoothCtaEnter, [0, 0.55, 1], [0.3, 0.85, 1]);

  // Route deep-linked condition focus directly to its readable specialty page
  useEffect(() => {
    if (!initialVrArea) return;
    onVrAreaConsumed?.();
    onNavigate('specialty-detail', { specialtyId: initialVrArea });
  }, [initialVrArea, onNavigate, onVrAreaConsumed]);

  return (
    <div className="flex w-full flex-col gap-3 overflow-x-clip bg-[#EDF1F6] p-2.5 sm:p-3">
      <SectionProgressRail />

      {/* =====================================================================
          1. HERO — FLOATING 32PX CARD · FULL-BLEED CLINICAL VR VIDEO
          ===================================================================== */}
      <section
        data-header-dark="true"
        className="relative flex min-h-[calc(100svh-96px)] w-full flex-col justify-end overflow-hidden rounded-[24px] sm:rounded-[32px] bg-black pt-12 pb-16 sm:pt-16 sm:pb-18 lg:pb-20"
      >
        {/* Full-Bleed Pure HD Video */}
        <div className="pointer-events-none absolute inset-0">
          <motion.video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={HERO_SECTION_POSTER}
            aria-label="Clinician-led VR therapy sessions showing participant engagement, live pacing adjustments, and post-session review"
            initial={prefersReducedMotion ? false : { scale: 1.035 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.35, ease: EDITORIAL_EASE }}
            className="h-full w-full object-cover object-[30%_20%] sm:object-[center_18%] will-change-transform"
          >
            <source src={HERO_SECTION_VIDEO} type="video/mp4" />
          </motion.video>
        </div>

        {/* Localized Neutral Scrims ONLY behind Header & Bottom-Left Text — leaves main HD video 100% clear & untinted */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/80 via-black/38 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 14% 88%, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.22) 52%, transparent 80%)',
          }}
        />

        {/* Bottom-Left Editorial Content */}
        <div className="relative z-10 mx-auto w-full max-w-[1380px] px-4 sm:px-8 lg:px-12">
            <div className="max-w-[680px]">
              <h1 className="font-editorial text-[clamp(2rem,6vw,2.65rem)] font-medium leading-[1.1] tracking-[-0.015em] text-white text-balance drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-[clamp(2.2rem,3.45vw,3.25rem)] sm:leading-[1.08]">
                <motion.span
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.06, ease: EDITORIAL_EASE }}
                  className="inline"
                >
                  Immersive VR exposure therapy{' '}
                </motion.span>
                <motion.span
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.14, ease: EDITORIAL_EASE }}
                  className="inline"
                >
                  for modern{' '}
                  <em className="relative inline-block pb-1.5 italic font-medium tracking-[-0.01em] text-site-accent-spark whitespace-nowrap">
                    mental healthcare
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 240 18"
                      fill="none"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute -bottom-0.5 left-0 h-[0.26em] w-full overflow-visible"
                    >
                      <motion.path
                        d="M3 13.5C58 4.2 146 2.8 237 10.2"
                        stroke="var(--sm-accent-spark)"
                        strokeWidth="3.4"
                        strokeLinecap="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.75, delay: 0.28, ease: EDITORIAL_EASE }}
                      />
                    </svg>
                  </em>
                </motion.span>
              </h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22, ease: EDITORIAL_EASE }}
                className="mt-5 max-w-[58ch] text-[14.5px] font-normal leading-[1.62] text-white/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.62)] sm:text-[16.5px]"
              >
                Clinical VRET protocols across OCD, addictions, ADHD, stress, depression, and many more. Help patients overcome challenges safely while your team delivers structured care in every session.
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28, ease: EDITORIAL_EASE }}
                className="mt-7 flex flex-wrap items-center gap-3.5"
              >
                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  onClick={() =>
                    onSelectContactAction('vr-demo', 'Live VR Walkthrough')
                  }
                  className="group inline-flex h-[50px] items-center justify-between gap-3.5 rounded-full bg-site-accent-spark pr-1.5 pl-6 text-[14px] font-semibold tracking-[-0.01em] text-site-accent-spark-ink shadow-[0_14px_34px_-8px_rgba(0,0,0,0.5)] whitespace-nowrap transition-all hover:brightness-105 cursor-pointer sm:h-[52px] sm:text-[14.5px]"
                >
                  <span>Book a free VR demo</span>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-site-accent-spark-ink text-white transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10">
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.75} />
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  onClick={() => {
                    const target = document.getElementById('environments-preview');
                    if (!target) return;
                    if (document.documentElement.classList.contains('lenis-smooth')) {
                      window.dispatchEvent(
                        new CustomEvent('sattvik:scroll-to', {
                          detail: { target, offset: 0, duration: 0.95 },
                        })
                      );
                    } else {
                      target.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="group inline-flex h-[50px] items-center justify-between gap-3.5 rounded-full border border-white/50 bg-black/45 pr-1.5 pl-6 text-[14px] font-medium tracking-[-0.01em] text-white backdrop-blur-md whitespace-nowrap transition-colors hover:border-white/85 hover:bg-black/65 cursor-pointer sm:h-[52px] sm:text-[14.5px]"
                >
                  <span>Explore modules</span>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/18 text-white transition-transform duration-300 group-hover:scale-105 group-hover:bg-white/28 sm:h-10 sm:w-10">
                    <Play className="h-3.5 w-3.5 translate-x-[0.5px] fill-current" />
                  </span>
                </motion.button>
              </motion.div>
            </div>
        </div>
      </section>

      {/* =====================================================================
          MODULAR 32PX FLOATING SECTION CARDS OVER #EDF1F6 CANVAS
          ===================================================================== */}
      {/* 2A. TRUSTED BY & SEEN IN — FLOATING BRIDGE CARD JOINING HERO VIDEO & ABOUT US */}
      <div className="relative z-20 mx-auto -mt-6 -mb-6 w-[calc(100%-24px)] max-w-[960px] rounded-[24px] border border-site-border bg-white px-6 py-6 text-center shadow-[0_24px_60px_-24px_rgba(17,24,74,0.22)] sm:-mt-8 sm:-mb-8 sm:rounded-[28px] sm:px-10 sm:py-7">
        <p className="ws-kicker text-[13.5px] font-medium text-site-ink-subtle">
          Trusted by &amp; Seen in
        </p>

        {/* 4 Centered Optically Balanced Partner Logos */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-12 lg:gap-x-16">
          <img
            src={WBC_LOGO_IMAGE}
            alt="World Brain Centre Hospital official logo"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-7 w-auto object-contain sm:h-9"
          />
          <img
            src={VIMHANS_LOGO_IMAGE}
            alt="VIMHANS official logo"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-7 w-auto object-contain sm:h-9"
          />
          <img
            src={RHOPE_LOGO_IMAGE}
            alt="RHOPE Royal House of Psychiatry official logo"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-6 w-auto max-w-[104px] object-contain sm:h-[30px] sm:max-w-[120px]"
          />
          <img
            src={AIC_GGSIPU_LOGO_IMAGE}
            alt="Atal Incubation Centre GGSIPU official logo"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-8 w-auto object-contain sm:h-10"
          />
        </div>

        {/* Subtle Single-Line Foundations Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-site-border/70 pt-3 text-[11px] font-normal tracking-[0.01em] text-site-ink-muted sm:gap-x-5 sm:text-[12px]">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <ClinicalMicroIcon
              name="clinician-control"
              className="h-3.5 w-3.5 text-site-accent"
            />
            <span>Clinician-designed</span>
          </span>
          <span
            aria-hidden="true"
            className="h-3 w-px bg-site-border-strong/75"
          />
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <ClinicalMicroIcon
              name="evidence"
              className="h-3.5 w-3.5 text-site-accent"
            />
            <span>Clinician-controlled</span>
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-site-border-strong/75 min-[375px]:inline-block"
          />
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <ClinicalMicroIcon
              name="privacy-lock"
              className="h-3.5 w-3.5 text-site-accent"
            />
            <span>Privacy-first</span>
          </span>
        </div>
      </div>

      {/* 2B. ABOUT US — 50/50 SPLIT FLOATING WHITE CARD */}
      <section
        id="about-manifesto"
        className="scroll-mt-20 overflow-clip rounded-[24px] bg-white pt-14 pb-12 sm:rounded-[32px] sm:pt-18 sm:pb-16 lg:pt-22 lg:pb-20"
      >
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Left 6 Cols: Kicker, Balanced 2-Line Headline, Two Crisp Paragraphs & About CTA */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-site-surface px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-primary">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-site-primary"
                />
                <span>About Us</span>
              </span>

              <h2 className="mt-5 font-display text-[clamp(2.15rem,3.6vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink">
                <span className="block">Wireless VR therapy,</span>
                <em className="block font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  guided by clinicians.
                </em>
              </h2>

              <p className="mt-5 max-w-[54ch] text-[15.5px] leading-[1.68] text-site-ink-2 sm:text-[16px]">
                SattvikMinds brings standalone wireless VR into everyday consultation rooms, making guided exposure and calm part of care patients actually connect with.
              </p>

              <p className="mt-3.5 max-w-[54ch] text-[15.5px] leading-[1.68] text-site-ink-2 sm:text-[16px]">
                Patients stop trying to imagine their triggers alone and start practising step by step, while you stay in complete live control of every level and relaxation reset.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-site-border-strong bg-white px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_8px_20px_-14px_rgba(17,24,74,0.28)] transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
                >
                  <span>More about SattvikMinds</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={1.85} />
                </button>
              </div>
            </div>

            {/* Right 6 Cols: Borderless Full-Body Indian Clinician & Patient Cutout on Round Floor Mat */}
            <div className="flex items-center justify-center lg:col-span-6">
              <img
                src={ABOUT_VRET_ROOM_IMAGE}
                alt="Full head-to-toe Indian patient wearing a cable-free matte-white VR headset and controllers standing on a round floor mat while an Indian psychologist guides the session on a wireless tablet showing live VR exposure controls"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 88% 88% at 50% 50%, #000 72%, transparent 99%)',
                  maskImage:
                    'radial-gradient(ellipse 88% 88% at 50% 50%, #000 72%, transparent 99%)',
                }}
                className="h-auto w-full max-w-[540px] select-none object-contain mix-blend-multiply brightness-[1.04] contrast-[1.04]"
              />
            </div>
          </div>
        </div>
      </section>

        {/* 3. WHO IT'S FOR — FLOATING WHITE CARD */}
        <div className="overflow-clip rounded-[24px] bg-white pt-14 pb-6 sm:rounded-[32px] sm:pt-20 sm:pb-10 lg:pt-24 lg:pb-12">
          <WhoItsForSection
            onNavigate={onNavigate}
            onSelectContactAction={onSelectContactAction}
            bgClass="bg-transparent"
          />
        </div>

        {/* 4. THE CLINICAL GAP — FLOATING WARM IVORY CARD */}
        <div className="overflow-clip rounded-[24px] bg-[#FAF7F0] sm:rounded-[32px]">
          <ClinicalGapSection
            onNavigate={onNavigate}
          />
        </div>

        {/* 5. VR MODULES — FLOATING WHITE CARD (overflow-clip preserves inner sticky 3D hallway) */}
        <div className="relative overflow-clip rounded-[24px] bg-white pt-16 pb-0 sm:rounded-[32px] sm:pt-22 lg:pt-26">
          <div className="mx-auto max-w-[1260px] px-5 pb-6 text-center sm:px-8 sm:pb-8">
            <h2 className="font-display text-[clamp(2.15rem,4vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Step inside our{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                VR environments.
              </em>
            </h2>
            <p className="mx-auto mt-3 max-w-[54ch] text-[15px] leading-[1.6] text-site-ink-2 sm:text-[16px]">
              Scroll through clinician-controlled exposure rooms and relaxation spaces, then step through the doorway to inspect the wireless headset.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[12px] font-medium text-site-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25" />
                <span>Clinician-paced levels</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25" />
                <span>One-tap calm reset</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25" />
                <span>Standalone wireless kit</span>
              </span>
            </div>
          </div>
          <TherapeuticModulesSection
            onSelectEnvironment={(env) =>
              onNavigate('specialty-detail', { specialtyId: env.id })
            }
            bgClass="bg-white"
            hideHeader
            doorwayDestination={
              <MeetHeadsetSection
                bandSurface="canvas"
                doorwayStage
                eagerInit
                onRequestDemo={() =>
                  onSelectContactAction('vr-demo', 'Standalone VR Headset Demo')
                }
              />
            }
          />
        </div>

        {/* 6. KEY PLATFORM FEATURES — FLOATING WARM IVORY CARD */}
        <div className="overflow-clip rounded-[24px] bg-[#FAF7F0] pt-14 pb-16 sm:rounded-[32px] sm:pt-18 sm:pb-20 lg:pt-20 lg:pb-24">
          <div className="mx-auto max-w-[1260px] px-5 pb-8 sm:px-8 sm:pb-10 lg:pb-12">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end lg:gap-8">
              <h2 className="lg:col-span-7 font-display text-[clamp(2.15rem,4vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                What you get
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  with SattvikMinds.
                </em>
              </h2>
              <div className="lg:col-span-5 lg:border-l lg:border-site-border-strong/70 lg:pl-7 lg:pb-1">
                <p className="max-w-[40ch] text-[15px] leading-[1.62] text-site-ink-2">
                  One standalone wireless kit with clinician controls, graded protocols, and visit-to-visit session statistics.
                </p>
              </div>
            </div>
          </div>
          <KeyFeaturesSection bgClass="bg-transparent" hideHeader />
        </div>

        {/* 7. HOW IT WORKS — FLOATING WHITE CARD (overflow-clip preserves inner sticky stepper) */}
        <div
          id="how-it-works"
          className="scroll-mt-20 overflow-clip rounded-[24px] bg-white pt-16 pb-6 sm:rounded-[32px] sm:pt-20 sm:pb-8 lg:pt-24 lg:pb-10"
        >
          <div className="mx-auto max-w-[1260px] px-5 pb-6 text-center sm:px-8 sm:pb-8">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-site-ink text-balance">
              How a VR session{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                flows.
              </em>
            </h2>
          </div>
          <HowItWorksSection bgClass="bg-transparent" hideHeader />
        </div>

        {/* 8. GLOBAL CLINICAL EVIDENCE — FLOATING WARM IVORY CARD */}
        <div className="overflow-clip rounded-[24px] bg-[#FAF7F0] sm:rounded-[32px]">
          <GlobalEvidenceBand />
        </div>

        {/* 9. CLINICAL & TECHNICAL FAQ — FLOATING WHITE CARD */}
        <div className="overflow-clip rounded-[24px] bg-white py-10 sm:rounded-[32px] sm:py-12 lg:py-14">
          <ClinicalFaqSection
            bgClass="bg-transparent"
            onContactClick={() =>
              onSelectContactAction(
                'consultation',
                'FAQ Question & VR Demo Inquiry'
              )
            }
          />
        </div>

        {/* 10. FINAL CHAIR CTA — FLOATING 32PX PHOTO CARD */}
        <section
          ref={ctaSectionRef}
          id="see-it-in-vr"
          className="scroll-mt-24 relative flex min-h-[78svh] sm:min-h-[82svh] lg:min-h-[86svh] w-full items-start sm:items-center overflow-hidden rounded-[24px] bg-site-surface-muted sm:rounded-[32px]"
        >
          {/* Full-Bleed Sunlit Room Backdrop with VR Headset on Table */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : {
                    y: ctaMediaY,
                    scale: ctaMediaScale,
                    willChange: 'transform',
                  }
            }
            className="pointer-events-none absolute -inset-y-12 inset-x-0"
          >
            <EditorialImage
              src={CHAIR_HEADSET_CTA_IMAGE}
              alt="Sunlit consultation room with two armchairs, indoor plant, warm window light, and a matte-white standalone wireless VR headset on the wooden side table"
              fallbackTitle="The chair will still be here when you’re ready."
              priority
              className="h-full w-full object-cover object-[72%_82%] sm:object-center"
            />
            {/* Mobile top scrim + Desktop left-side soft legibility scrim so subtitle over sunlit chair stays 100% crisp */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-site-canvas/92 via-site-canvas/55 to-transparent sm:hidden"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 hidden w-[62%] bg-gradient-to-r from-site-canvas/90 via-site-canvas/62 to-transparent sm:block"
            />
          </motion.div>

          {/* Left-Aligned Headline, SattvikMinds Copy & Action Buttons */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : {
                    y: ctaContentY,
                    scale: ctaContentScale,
                    opacity: ctaContentOpacity,
                    willChange: 'transform, opacity',
                  }
            }
            className="relative z-10 mx-auto w-full max-w-[1180px] px-5 pt-10 pb-6 sm:px-8 sm:py-24"
          >
            <div className="max-w-[490px]">
              <h2 className="font-display text-[clamp(2.15rem,5vw,3.45rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-site-ink text-balance">
                Ready to see it{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  in your own room?
                </em>
              </h2>

              <p className="mt-3 sm:mt-4 max-w-[42ch] text-[14.5px] sm:text-[17px] font-normal leading-[1.55] tracking-[-0.008em] text-site-ink-2 text-pretty">
                Schedule a live VR walkthrough with our team, or write to us directly. We reply within {BRAND_DETAILS.replyWindow}.
              </p>

              <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction('vr-demo', 'Live VR Walkthrough')
                  }
                  className="inline-flex min-h-[44px] sm:min-h-[48px] items-center justify-center rounded-full bg-site-accent-spark px-5 py-2.5 sm:px-6 sm:py-3 text-[13.5px] sm:text-[14px] font-semibold leading-none tracking-[-0.01em] text-site-ink shadow-[0_12px_28px_-10px_rgba(17,24,74,0.28)] whitespace-nowrap shrink-0 transition-all duration-200 hover:scale-[1.02] hover:bg-[#FFD35C] cursor-pointer"
                >
                  Book a free VR demo
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction('consultation', 'Direct Inquiry')
                  }
                  className="group inline-flex min-h-[44px] sm:min-h-[48px] items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-site-border-strong bg-white/95 px-4 py-2.5 sm:px-5 sm:py-3 text-[13px] sm:text-[14px] font-medium leading-none text-site-ink shadow-xs backdrop-blur-sm whitespace-nowrap shrink-0 transition-all duration-200 hover:border-site-primary hover:bg-white hover:text-site-primary cursor-pointer"
                >
                  <span>{BRAND_DETAILS.email}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </motion.div>

        </section>
    </div>
  );
}
