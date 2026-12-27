import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  MessageSquare,
  RotateCcw,
  Search,
  Wind,
  X,
} from 'lucide-react';
import {
  CLINICAL_ENVIRONMENTS,
  HERO_VR_STUDIO_PORTRAIT_IMAGE,
} from '../data/sattvikData';
import { HOME_CTA_CLINICAL_VR_IMAGE } from '../data/pagesData';
import {
  ADDITIONAL_SUPPORT_TOPICS,
  getSpecialtyProfileById,
  SPECIALTY_FILTER_OPTIONS,
  SPECIALTY_PROFILES,
  type SpecialtyFilterCategory,
  type SpecialtyProfile,
} from '../data/specialtiesData';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import { EditorialImage } from './EditorialMedia';
import { EDITORIAL_EASE, SectionKicker } from './LuxuryPrimitives';
import type { PageRoute } from './SiteChrome';

export interface SpecialtyNavigationProps {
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
  onBackHome: () => void;
}

function getSpecialtyVisual(id: string): { src: string; alt: string } {
  const match = CLINICAL_ENVIRONMENTS.find((item) => item.id === id);
  return {
    src: match?.image ?? HERO_VR_STUDIO_PORTRAIT_IMAGE,
    alt: match?.imageAlt ?? `${id} calm editorial setting`,
  };
}

function getCategoryAccent(category: SpecialtyProfile['filterCategory']) {
  switch (category) {
    case 'anxiety-mood':
      return {
        dot: 'bg-[#2563EB]',
        tint: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
        bar: 'bg-[#2563EB]',
      };
    case 'exposure-erp':
      return {
        dot: 'bg-site-primary',
        tint: 'bg-[#F1F5F9] text-site-primary border-[#CBD5E1]',
        bar: 'bg-site-primary',
      };
    case 'recovery-focus':
      return {
        dot: 'bg-[#15803D]',
        tint: 'bg-[#ECFDF5] text-site-accent border-[#BBF7D0]',
        bar: 'bg-[#15803D]',
      };
    case 'calm':
      return {
        dot: 'bg-[#0F766E]',
        tint: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
        bar: 'bg-[#0F766E]',
      };
  }
}

/* ============================================================================
   INTERACTIVE BREATHE PACER PILL (4s IN / 6s OUT)
   ============================================================================ */
function InteractiveBreathePill() {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<'in' | 'out'>('in');

  useEffect(() => {
    if (!active) return;
    setPhase('in');
    let timer = window.setTimeout(() => setPhase('out'), 4000);
    const loop = window.setInterval(() => {
      setPhase('in');
      timer = window.setTimeout(() => setPhase('out'), 4000);
    }, 10000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(loop);
    };
  }, [active]);

  return (
    <button
      type="button"
      onClick={() => setActive((prev) => !prev)}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-medium shadow-sm transition-all cursor-pointer ${
        active
          ? 'border-[#4ADE80]/60 bg-[#15803D] text-white'
          : 'border-white/25 bg-site-primary/92 text-white hover:bg-site-primary'
      }`}
    >
      <motion.span
        animate={
          active
            ? { scale: phase === 'in' ? 1.3 : 0.85, opacity: 1 }
            : { scale: 1, opacity: 0.9 }
        }
        transition={{
          duration: active ? (phase === 'in' ? 4 : 6) : 0.25,
          ease: 'easeInOut',
        }}
        className="inline-flex h-2.5 w-2.5 rounded-full bg-[#4ADE80]"
      />
      <Wind className="h-3.5 w-3.5 shrink-0" />
      <span>
        {active
          ? phase === 'in'
            ? 'Breathe in (4s)...'
            : 'Breathe out (6s)...'
          : 'Try 4-6 calm breath'}
      </span>
    </button>
  );
}

/* ============================================================================
   1. COMPACT & INTERACTIVE SPECIALTIES HUB PAGE (/specialties)
   ============================================================================ */
export function SpecialtiesHubPage({
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: SpecialtyNavigationProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SpecialtyFilterCategory>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredSpecialties = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPECIALTY_PROFILES.filter((spec) => {
      if (category !== 'all' && spec.filterCategory !== category) return false;
      if (!q) return true;
      const hay = [
        spec.name,
        spec.shortName,
        spec.categoryLabel,
        spec.tagline,
        spec.cardSummary,
        ...spec.cardSigns,
        ...spec.oftenShowsUpAs,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, category]);

  const openSpecialty = (id: string) => {
    onNavigate('specialty-detail', { specialtyId: id });
  };

  return (
    <div className="bg-site-canvas">
      {/* Compact Editorial Hero + Search/Filter */}
      <section className="pt-24 pb-6 sm:pt-28 sm:pb-8">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-site-border pb-3">
            <button
              type="button"
              onClick={onBackHome}
              className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-site-ink-muted transition-colors hover:text-site-ink cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
              <span>Back to Home</span>
            </button>
            <span className="text-[13px] font-medium text-site-accent">
              Condition guides · More modules coming in upcoming updates
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionKicker label="What we help understand" className="mb-2" />
              <h1 className="font-display text-[clamp(2.15rem,4vw,3.35rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-site-ink text-balance">
                Clear guides to the challenges people face.
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] sm:text-[16px] font-medium leading-[1.5] tracking-[-0.01em] text-site-ink-muted text-pretty">
                Explore common signs, basics, and recovery paths step by step. Interested in how SattvikMinds supports any condition? Reach out to talk with our team directly.
              </p>
            </div>
          </div>

          {/* Tight Interactive Search + Category Bar */}
          <div className="mt-6 rounded-[18px] border border-site-border bg-site-surface p-3.5 sm:p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 lg:max-w-[380px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-site-ink-subtle" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search anxiety, OCD, phobias, ADHD..."
                  aria-label="Search VR therapy modules"
                  className="h-10 w-full rounded-full border border-site-border bg-white pl-10 pr-9 text-[13.5px] font-medium text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-site-ink-muted hover:bg-site-surface hover:text-site-ink cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div
                role="tablist"
                aria-label="Filter VR modules by category"
                className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {SPECIALTY_FILTER_OPTIONS.map((opt) => {
                  const active = category === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategory(opt.id)}
                      className={`inline-flex min-h-[36px] items-center rounded-full px-3.5 py-1 text-[12.5px] sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        active
                          ? 'bg-site-primary text-white shadow-xs'
                          : 'border border-site-border bg-white text-site-ink-muted hover:border-site-border-strong hover:text-site-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Color-Accented Cards Grid */}
      <section className="border-t border-site-border/75 bg-site-surface pt-7 pb-10 sm:pt-9 sm:pb-12">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          {filteredSpecialties.length === 0 ? (
            <div className="rounded-[20px] border border-site-border bg-site-surface px-6 py-9 text-center">
              <p className="font-display text-[19px] font-semibold text-site-ink">
                No exact match for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1.5 text-[14.5px] font-medium text-site-ink-muted">
                Reset filters or write to us directly so our team can hear what you are looking for.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
                  }}
                  className="inline-flex min-h-[38px] items-center rounded-full border border-site-border bg-white px-4 py-1.5 text-[13.5px] font-medium text-site-ink hover:bg-site-canvas cursor-pointer"
                >
                  Reset filters
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction('consultation', `Specialty Inquiry: ${query}`)
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-site-primary px-4 py-1.5 text-[13.5px] font-medium text-white hover:bg-site-primary-hover cursor-pointer"
                >
                  <span>Contact our team</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredSpecialties.map((spec) => {
                const visual = getSpecialtyVisual(spec.id);
                const accent = getCategoryAccent(spec.filterCategory);
                const isHovered = hoveredId === spec.id;
                return (
                  <article
                    key={spec.id}
                    onClick={() => openSpecialty(spec.id)}
                    onMouseEnter={() => setHoveredId(spec.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openSpecialty(spec.id);
                      }
                    }}
                    className={`group flex flex-col justify-between overflow-hidden rounded-[18px] border bg-white transition-all duration-200 cursor-pointer ${
                      isHovered
                        ? '-translate-y-0.5 border-site-primary/40 shadow-[0_14px_34px_-20px_rgba(22,50,79,0.22)]'
                        : 'border-site-border'
                    }`}
                  >
                    <div>
                      <div className="aspect-[16/9] w-full overflow-hidden bg-white">
                        <EditorialImage
                          src={visual.src}
                          alt={visual.alt}
                          fallbackTitle={spec.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-medium text-site-ink-subtle">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${accent.tint}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                            <span>{spec.categoryLabel}</span>
                          </span>
                          <span>{spec.overviewFacts.prevalence}</span>
                        </div>

                        <h2 className="mt-2 font-display text-[19px] font-semibold leading-[1.25] tracking-[-0.03em] text-site-ink group-hover:text-site-primary">
                          {spec.name}
                        </h2>

                        <p className="mt-1.5 text-[14px] font-medium leading-[1.48] text-site-ink-muted line-clamp-2">
                          {spec.cardSummary}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {spec.cardSigns.map((sign) => (
                            <span
                              key={sign}
                              className="rounded-full bg-site-surface px-2.5 py-0.5 text-[12px] font-medium text-site-ink-2"
                            >
                              {sign}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-site-border/75 bg-site-surface/65 px-4 py-2.5 sm:px-5">
                      <span className="text-[13.5px] font-medium text-site-ink group-hover:text-site-primary">
                        Read condition guide
                      </span>
                      <ArrowRight className="h-4 w-4 text-site-ink transition-transform duration-200 group-hover:translate-x-1 group-hover:text-site-primary" />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Compact Topics Matrix + Light Contact Card */}
      <section className="border-t border-site-border bg-site-surface py-9 sm:py-11">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <SectionKicker label="And plenty more" className="mb-2" />
              <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.2rem)] font-semibold leading-[1.12] tracking-[-0.04em] text-site-ink">
                Did not spot yours? Ask us directly.
              </h2>
              <p className="mt-2 text-[14.5px] font-medium leading-[1.5] text-site-ink-muted">
                Read through the closest topic or click any area on the right to start a private inquiry with our team.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction('consultation', 'Specialty & Care Inquiry')
                  }
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-site-primary px-5 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-site-primary-hover cursor-pointer"
                >
                  <span>Contact us</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('challenge')}
                  className="inline-flex min-h-[40px] items-center rounded-full border border-site-border bg-white px-4 py-2 text-[13.5px] font-medium text-site-ink hover:bg-site-canvas cursor-pointer"
                >
                  Read The Challenge
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 sm:gap-x-6">
                {ADDITIONAL_SUPPORT_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() =>
                      onSelectContactAction('consultation', `Topic Inquiry: ${topic}`)
                    }
                    className="group flex items-center justify-between gap-2 border-b border-site-border py-2.5 text-left text-[12.5px] sm:text-[13.5px] font-medium text-site-ink transition-colors hover:text-site-primary cursor-pointer"
                  >
                    <span className="truncate">{topic}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-site-ink-subtle opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-site-primary group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Crisp White Contact Card over Warm Linen Band */}
          <div className="mt-7 sm:mt-8 rounded-[20px] border border-site-border bg-white p-4 text-site-ink shadow-[0_14px_34px_-18px_rgba(22,50,79,0.12)] sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:gap-5 lg:flex-row lg:items-center">
              <div className="max-w-[650px]">
                <p className="text-[12.5px] sm:text-[13px] font-semibold text-site-accent">
                  Interested in knowing how SattvikMinds helps?
                </p>
                <h3 className="mt-1 font-display text-[19px] sm:text-[22px] font-semibold leading-[1.2] tracking-[-0.03em] text-site-ink">
                  We discuss how we support each condition directly in conversation.
                </h3>
                <p className="mt-1.5 text-[13.5px] sm:text-[14.5px] font-medium leading-[1.5] text-site-ink-muted">
                  Leave your inquiry with our team after reading, and we will walk you through everything one-to-one.
                </p>
              </div>
              <div className="flex flex-wrap items-center shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction('consultation', 'Specialty Conversation Inquiry')
                  }
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-site-primary px-5 py-2 text-[13px] sm:text-[13.5px] font-medium text-white whitespace-nowrap transition-colors hover:bg-site-primary-hover cursor-pointer"
                >
                  <span>Contact us</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}


/* ============================================================================
   2. UNIFIED B2B CINEMA STAGE MODULE PAGE (#/specialties/<id>)
   ============================================================================ */
interface VrModuleShowcaseConfig {
  protocol: string;
  headline: string;
  scope: string;
  valueHeadingAccent: string;
  stat: {
    figure: string;
    text: string;
    source: string;
  };
  points: readonly [
    { index: '01'; title: string; detail: string },
    { index: '02'; title: string; detail: string },
    { index: '03'; title: string; detail: string },
  ];
  deployedIn: readonly { label: string; route: PageRoute }[];
}

const DEMO_PREVIEW_STEPS = [
  { step: '01', label: 'Experience the headset' },
  { step: '02', label: 'Test live tablet pacing' },
  { step: '03', label: 'Review clinic fit & pricing' },
] as const;

const VR_MODULE_SHOWCASE_BY_ID: Record<string, VrModuleShowcaseConfig> = {
  anxiety: {
    protocol: 'VRET & CBT',
    headline: 'Face triggers. Stay in control.',
    scope:
      'Bring real-world anxiety triggers into seated, clinician-paced sessions without leaving your chair.',
    valueHeadingAccent: 'with standard care.',
    stat: {
      figure: '76%',
      text: 'of patients choose VR exposure over traditional in-vivo confrontation when offered a direct choice.',
      source: 'Garcia-Palacios · Cyberpsychology',
    },
    points: [
      {
        index: '01',
        title: 'Controlled triggers indoors',
        detail:
          'Bring real-world social and situational cues into regular sessions without leaving the room.',
      },
      {
        index: '02',
        title: 'Lower first-session hesitation',
        detail:
          'Seated immersion helps avoidant patients begin exposure and stay committed to care.',
      },
      {
        index: '03',
        title: 'Repeatable across visits',
        detail:
          'Step intensity up or repeat the same scenario across visits with logged continuity.',
      },
    ],
    deployedIn: [
      { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
      { label: 'Private Practices', route: 'private-practices' },
      { label: 'Corporate Wellness', route: 'corporate-wellness' },
    ],
  },
  ocd: {
    protocol: 'VRET · ERP & CBT',
    headline: 'Face OCD triggers safely in session.',
    scope:
      'Guide patients through contamination, checking, and symmetry cues safely without leaving your consultation chair.',
    valueHeadingAccent: 'with ERP therapy.',
    stat: {
      figure: '88.7%',
      text: 'average course completion rate across structured VR exposure therapy protocols.',
      source: 'APA & NIH',
    },
    points: [
      {
        index: '01',
        title: 'Realistic home & daily triggers',
        detail:
          'Practice contamination, stove-checking, and lock cues indoors without risky real-world staging.',
      },
      {
        index: '02',
        title: 'Controlled response prevention',
        detail:
          'Hold the trigger steady while coaching the patient through urge tolerance in real time.',
      },
      {
        index: '03',
        title: 'Measurable habituation logs',
        detail:
          'Track exposure levels completed and anxiety curves across follow-up visits.',
      },
    ],
    deployedIn: [
      { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
      { label: 'Private Practices', route: 'private-practices' },
      { label: 'Rehab Centers', route: 'rehab-centers' },
    ],
  },
  phobias: {
    protocol: 'VRET',
    headline: 'Graded exposure, one level at a time.',
    scope:
      'Rehearse heights, crowds, and enclosed spaces indoors at the exact intensity each patient can tolerate.',
    valueHeadingAccent: 'for phobia care.',
    stat: {
      figure: '68%',
      text: 'average fear reduction achieved through guided virtual reality exposure therapy vs 3% in standard care.',
      source: 'Oxford · The Lancet Psychiatry',
    },
    points: [
      {
        index: '01',
        title: 'Impossible triggers made practical',
        detail:
          'Stage heights, bridges, crowds, and enclosed spaces directly inside a regular consultation room.',
      },
      {
        index: '02',
        title: 'Real-time intensity control',
        detail:
          'Raise or lower exposure levels live from your tablet based on the patient’s comfort.',
      },
      {
        index: '03',
        title: 'Zero real-world safety risk',
        detail:
          'Seated sessions include a one-tap return to a relaxation space whenever needed.',
      },
    ],
    deployedIn: [
      { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
      { label: 'Private Practices', route: 'private-practices' },
    ],
  },
  depression: {
    protocol: 'Behavioural Activation & CBT',
    headline: 'Restart engagement, one step at a time.',
    scope:
      'Support low-motivation patients with structured, uplifting virtual environments that gently rebuild daily momentum.',
    valueHeadingAccent: 'with behavioural activation.',
    stat: {
      figure: '275%',
      text: 'higher learner confidence applying guided skills in real-world situations after VR rehearsal.',
      source: 'PwC Global VR Study',
    },
    points: [
      {
        index: '01',
        title: 'Gentle graded activation',
        detail:
          'Introduce calm, inviting outdoor and social spaces when real-world outings still feel overwhelming.',
      },
      {
        index: '02',
        title: 'Safe rehearsal before real outings',
        detail:
          'Build familiarity and emotional readiness inside session before setting between-visit goals.',
      },
      {
        index: '03',
        title: 'Clear visit-to-visit engagement logs',
        detail:
          'Review completed environments and session continuity together on one dashboard.',
      },
    ],
    deployedIn: [
      { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
      { label: 'Private Practices', route: 'private-practices' },
      { label: 'Rehab Centers', route: 'rehab-centers' },
    ],
  },
  stress: {
    protocol: 'Guided Relaxation & Breathwork',
    headline: 'Calm the nervous system on cue.',
    scope:
      'Deliver structured VR decompression and breath-paced relaxation inside any quiet clinical or workplace room.',
    valueHeadingAccent: 'for stress relief.',
    stat: {
      figure: '~30%',
      text: 'reduction in acute procedural and state anxiety scores using clinician-paced VR relaxation.',
      source: 'Stanford Medicine',
    },
    points: [
      {
        index: '01',
        title: 'Fast physiological down-regulation',
        detail:
          'Pair immersive natural relaxation spaces with steady audio-guided breathing.',
      },
      {
        index: '02',
        title: 'Works in any quiet room',
        detail:
          'Standalone wireless kit sets up in minutes with zero cables, sensors, or external PCs.',
      },
      {
        index: '03',
        title: 'Zero stigma for workplace wellness',
        detail:
          'Gives employees a practical, restorative reset they actually attend and finish.',
      },
    ],
    deployedIn: [
      { label: 'Corporate Wellness', route: 'corporate-wellness' },
      { label: 'Private Practices', route: 'private-practices' },
      { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
    ],
  },
  'substance-abuse': {
    protocol: 'CET & CBT',
    headline: 'Build craving control under supervision.',
    scope:
      'Help recovery patients rehearse alcohol, smoking, and social triggers safely before facing them outside the ward.',
    valueHeadingAccent: 'for relapse prevention.',
    stat: {
      figure: '97%',
      text: 'patient willingness to engage with structured VR-assisted therapy compared to standard outpatient uptake.',
      source: 'NIMHANS · Cyberpsychology',
    },
    points: [
      {
        index: '01',
        title: 'Supervised cue exposure',
        detail:
          'Rehearse high-risk lounge, social, and smoking cues inside a protected recovery setting.',
      },
      {
        index: '02',
        title: 'One-tap calm reset when cravings spike',
        detail:
          'Switch instantly to a relaxation space while coaching refusal and coping strategies.',
      },
      {
        index: '03',
        title: 'Recovery milestone tracking',
        detail:
          'Log cue tolerance and completed levels across inpatient and follow-up care.',
      },
    ],
    deployedIn: [
      { label: 'Rehab Centers', route: 'rehab-centers' },
      { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
      { label: 'Private Practices', route: 'private-practices' },
    ],
  },
  adhd: {
    protocol: 'Attention Training & CBT',
    headline: 'Practice attention where it breaks down.',
    scope:
      'Run structured focus and impulse-control exercises inside distraction-graded virtual classrooms and study rooms.',
    valueHeadingAccent: 'for attention training.',
    stat: {
      figure: '3.75×',
      text: 'higher focus sustained during VR-guided sessions compared to traditional classroom instruction.',
      source: 'PwC Global VR Study',
    },
    points: [
      {
        index: '01',
        title: 'Graded auditory & visual distractions',
        detail:
          'Adjust background noise and room activity live to match each patient’s threshold.',
      },
      {
        index: '02',
        title: 'Engaging active practice',
        detail:
          'Keep attention-training drills interactive and repeatable instead of worksheet-heavy.',
      },
      {
        index: '03',
        title: 'Measurable session attention logs',
        detail:
          'Review completed tasks and progress statistics across follow-up appointments.',
      },
    ],
    deployedIn: [
      { label: 'Private Practices', route: 'private-practices' },
      { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
    ],
  },
  relaxation: {
    protocol: 'Guided Relaxation & Down-Regulation',
    headline: 'Unwind racing thoughts before rest.',
    scope:
      'Guide patients through calming audio-visual relaxation spaces designed to ease hyperarousal and support restorative sleep.',
    valueHeadingAccent: 'for restorative calm.',
    stat: {
      figure: '~30%',
      text: 'reduction in acute state anxiety and arousal during guided VR relaxation protocols.',
      source: 'Stanford Medicine',
    },
    points: [
      {
        index: '01',
        title: 'Dedicated relaxation spaces',
        detail:
          'Immerse patients in quiet, sunlit environments built to reduce mental and sensory overload.',
      },
      {
        index: '02',
        title: 'Breath-paced wind-down routines',
        detail:
          'Deliver steady, clinician-controlled pacing tailored to each patient’s tension level.',
      },
      {
        index: '03',
        title: 'Fits naturally alongside CBT-I',
        detail:
          'Pair restorative VR resets cleanly with sleep hygiene and behavioural sleep plans.',
      },
    ],
    deployedIn: [
      { label: 'Private Practices', route: 'private-practices' },
      { label: 'Corporate Wellness', route: 'corporate-wellness' },
      { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
    ],
  },
};

export function SpecialtyDetailPage({
  specialtyId,
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: SpecialtyNavigationProps & { specialtyId: string }) {
  const spec = getSpecialtyProfileById(specialtyId);
  const visual = getSpecialtyVisual(spec.id);
  const config =
    VR_MODULE_SHOWCASE_BY_ID[spec.id] ?? VR_MODULE_SHOWCASE_BY_ID.anxiety;
  const otherModules = SPECIALTY_PROFILES.filter((item) => item.id !== spec.id);

  const specStrip = [
    { label: 'Protocol', value: config.protocol },
    { label: 'Setup', value: 'Standalone Wireless' },
    { label: 'Safety', value: 'Seated · 1-Tap Reset' },
    { label: 'Tracking', value: 'Session Statistics' },
  ];

  return (
    <div className="flex min-h-screen w-full flex-col gap-3 overflow-x-clip bg-[#EDF1F6] px-2.5 pt-3 pb-3 sm:px-3 sm:pt-3 sm:pb-3">
      {/* Top Utility Bar + Breadcrumb */}
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-3 py-1 sm:px-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-site-ink-2 transition-colors hover:text-site-primary cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[12.5px] font-medium text-site-ink-muted"
        >
          <button
            type="button"
            onClick={onBackHome}
            className="transition-colors hover:text-site-ink cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() =>
              onNavigate('home', { sectionId: 'environments-preview' })
            }
            className="transition-colors hover:text-site-ink cursor-pointer"
          >
            VR Modules
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-site-ink">{spec.shortName}</span>
        </nav>
      </div>

      {/* Full-Bleed Cinema Stage Hero */}
      <div className="w-full">
        <div className="relative flex min-h-[70svh] sm:min-h-[74svh] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-900 sm:rounded-[32px]">
          <EditorialImage
            src={visual.src}
            alt={visual.alt || spec.shortName}
            fallbackTitle={`${spec.shortName} VR Module`}
            priority
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Localized Neutral Black Scrim (Zero Blue Wash) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/86 via-black/40 to-black/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-[780px] bg-gradient-to-r from-black/68 via-black/26 to-transparent"
          />

          {/* Top-Left Frosted-White Protocol Badge (No Hardcoded Count) */}
          <div className="relative z-10 p-5 sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/92 px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.02em] text-site-ink backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
              />
              <span className="text-site-primary">VR Therapy Module</span>
              <span aria-hidden="true" className="text-site-ink-subtle">
                ·
              </span>
              <span>{config.protocol}</span>
            </span>
          </div>

          {/* Bottom-Left Monumental Typography + Actions */}
          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="max-w-[720px]">
              <h1 className="font-display text-[clamp(2.4rem,5.6vw,4.3rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-white text-balance">
                {spec.shortName}.
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-accent-spark">
                  {config.headline}
                </em>
              </h1>

              <p className="mt-4 max-w-[48ch] text-[15.5px] leading-[1.6] text-white/86 sm:text-[17px]">
                {config.scope}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction(
                      'vr-demo',
                      `${spec.shortName} VR Module Demo`
                    )
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
                >
                  <span>Book a free VR demo</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onNavigate('home', { sectionId: 'environments-preview' })
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-white/30 bg-black/42 px-5 py-3 text-[14px] font-medium leading-none text-white backdrop-blur-md transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <span>View all VR environments</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Block 1: Clean 4-Column Warm Ivory Spec Strip (No Micro-Lines) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-10 sm:rounded-[32px] sm:py-12">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 border-y border-site-border py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-site-border">
            {specStrip.map((item) => (
              <div
                key={item.label}
                className="lg:px-8 first:lg:pl-0 last:lg:pr-0"
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
                  {item.label}
                </p>
                <p className="mt-2 font-display text-[19px] font-semibold tracking-[-0.02em] text-site-ink">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Block 2: Clinical Value Split */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                Why clinicians pair VR{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  {config.valueHeadingAccent}
                </em>
              </h2>

              <div
                data-header-dark="true"
                className="mt-7 rounded-[24px] bg-[#192682] p-6 text-white shadow-[0_20px_48px_-26px_rgba(17,24,74,0.42)] sm:p-8"
              >
                <p className="font-display text-[clamp(2.8rem,5vw,4rem)] font-semibold leading-none tracking-[-0.04em] text-site-accent-spark tabular-nums">
                  {config.stat.figure}
                </p>
                <p className="mt-3 max-w-[34ch] text-[15px] leading-[1.58] text-white/90">
                  {config.stat.text}
                </p>
                <p className="mt-4 border-t border-white/15 pt-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white/70">
                  {config.stat.source}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-7">
              {config.points.map((point) => (
                <article
                  key={point.index}
                  className="rounded-[22px] border border-site-border bg-white p-6 transition-colors hover:border-site-primary/35 sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-site-surface font-mono text-[12px] font-semibold text-site-primary tabular-nums">
                      {point.index}
                    </span>
                    <div>
                      <h3 className="font-display text-[19px] font-semibold leading-[1.25] tracking-[-0.018em] text-site-ink sm:text-[21px]">
                        {point.title}
                      </h3>
                      <p className="mt-2 max-w-[52ch] text-[15px] leading-[1.6] text-site-ink-2">
                        {point.detail}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Block 3: Deployment Pills + Royal Cobalt Walkthrough Bar with 3-Step Demo Preview */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-10 sm:rounded-[32px] sm:py-12">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <span className="text-[13px] font-medium text-site-ink-muted">
              Commonly deployed in:
            </span>
            {config.deployedIn.map((setting) => (
              <button
                key={setting.route}
                type="button"
                onClick={() => onNavigate(setting.route)}
                className="inline-flex items-center gap-1.5 rounded-full border border-site-border bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
              >
                <span>{setting.label}</span>
                <ArrowUpRight className="h-3 w-3 text-site-ink-subtle" />
              </button>
            ))}
          </div>

          <div
            data-header-dark="true"
            className="flex flex-col gap-6 rounded-[26px] bg-[#192682] p-7 text-white shadow-[0_22px_50px_-28px_rgba(17,24,74,0.45)] sm:p-9 lg:flex-row lg:items-center lg:justify-between lg:p-11"
          >
            <div>
              <h2 className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-semibold leading-[1.16] tracking-[-0.025em] text-white text-balance">
                Want to test the {spec.shortName} module live?
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {DEMO_PREVIEW_STEPS.map((item) => (
                  <span
                    key={item.step}
                    className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/10 px-3.5 py-1.5 text-[12.5px] font-medium text-white/92"
                  >
                    <span className="font-mono text-[11px] font-semibold text-site-accent-spark tabular-nums">
                      {item.step}
                    </span>
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onSelectContactAction(
                  'vr-demo',
                  `${spec.shortName} VR Module Demo`
                )
              }
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-12px_rgba(0,0,0,0.35)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
            >
              <span>Book a free VR demo</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </section>

      {/* Explore Other VR Modules Bar */}
      <div className="overflow-clip rounded-[24px] bg-white py-8 sm:rounded-[32px] sm:py-10">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
              Explore other VR modules
            </p>
            <button
              type="button"
              onClick={() =>
                onNavigate('home', { sectionId: 'environments-preview' })
              }
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-primary underline-offset-4 hover:underline cursor-pointer"
            >
              <span>Back to 3D Hallway</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {otherModules.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() =>
                  onNavigate('specialty-detail', { specialtyId: mod.id })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-site-border bg-white px-4 py-2 text-[13px] font-medium text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
              >
                <span>{mod.shortName}</span>
                <ArrowUpRight className="h-3 w-3 text-site-ink-subtle" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
