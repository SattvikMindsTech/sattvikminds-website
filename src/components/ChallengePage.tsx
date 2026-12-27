import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Minus } from 'lucide-react';
import {
  CHALLENGE_HEADLINE_STATS,
  CHALLENGE_HERO_CLINIC_IMAGE,
  CHALLENGE_PARADIGM_SHIFTS,
  CHALLENGE_VR_FUTURE_IMAGE,
  CRISIS_LENSES,
  type CrisisLensId,
} from '../data/challengeData';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import { EditorialImage } from './EditorialMedia';
import { EDITORIAL_EASE } from './LuxuryPrimitives';
import { EditorialClosingCtaCard } from './ProductPages';
import type { PageRoute } from './SiteChrome';
import { AnimatedMetricValue } from './ui/ExperienceToolkit';

interface ChallengePageProps {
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

const STANDARD_CARE_GAPS = [
  {
    title: 'Overstretched outpatient time',
    detail:
      'High patient volume leaves limited room inside standard consults for structured exposure or skills practice.',
  },
  {
    title: 'Real triggers cannot fit a room',
    detail:
      'Staging crowds, heights, or social settings outside the clinic is expensive and hard to control.',
  },
  {
    title: 'Early treatment drop-offs',
    detail:
      'Imaginal talk exercises alone can feel abstract or daunting, causing patients to stall mid-course.',
  },
  {
    title: 'Legacy hardware friction',
    detail:
      'Heavy PCs, sensor stands, and slow setup kept older VR systems out of daily clinic schedules.',
  },
];

const VR_THERAPY_ADVANTAGES = [
  {
    title: 'VRET, CBT, ERP & CET indoors',
    detail:
      'Deliver graded exposure, ERP, CET craving rehearsal, and calm resets right from your regular chair.',
  },
  {
    title: '100% live clinician pacing control',
    detail:
      'Step triggers up or down live from a tablet and return to a relaxation space in one tap.',
  },
  {
    title: 'Stronger focus and completion',
    detail:
      'Structured immersion helps more patients start therapy and finish their planned care course.',
  },
  {
    title: 'Zero-cable standalone kit',
    detail:
      'Wireless headset with wipe-clean cushions ready for back-to-back hospital, clinic, and recovery visits.',
  },
];

const CARE_SETTING_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
  { label: 'Private Practices', route: 'private-practices' },
  { label: 'Rehab Centers', route: 'rehab-centers' },
  { label: 'Corporate Wellness', route: 'corporate-wellness' },
];

export function ChallengePage({
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: ChallengePageProps) {
  const [activeLensId, setActiveLensId] = useState<CrisisLensId>('india');
  const prefersReducedMotion = useReducedMotion();

  const activeLens =
    CRISIS_LENSES.find((lens) => lens.id === activeLensId) ?? CRISIS_LENSES[0];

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
          <span className="text-site-ink">The Challenge</span>
        </nav>
      </div>

      {/* Band 1: Full-Bleed Cinema Hero */}
      <div className="w-full">
        <div className="relative flex min-h-[70svh] sm:min-h-[74svh] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-900 sm:rounded-[32px]">
          <EditorialImage
            src={CHALLENGE_HERO_CLINIC_IMAGE}
            alt="Sunlit modern Indian hospital mental healthcare wing"
            fallbackTitle="Modern Mental Healthcare"
            priority
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/86 via-black/40 to-black/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-[820px] bg-gradient-to-r from-black/70 via-black/28 to-transparent"
          />

          <div className="relative z-10 p-5 sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/92 px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.02em] text-site-ink backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
              />
              <span className="text-site-primary">The Challenge</span>
              <span aria-hidden="true" className="text-site-ink-subtle">
                ·
              </span>
              <span>India &amp; Global Context</span>
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="max-w-[780px]">
              <h1 className="font-display text-[clamp(2.3rem,5.2vw,4.15rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-white text-balance">
                Mental healthcare faces a
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-accent-spark">
                  structural capacity gap.
                </em>
              </h1>

              <p className="mt-4 max-w-[52ch] text-[15.5px] leading-[1.6] text-white/86 sm:text-[17px]">
                Demand for structured care has outpaced crowded schedules alone, calling for clinician-led VR Therapy built for everyday practice.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction(
                      'vr-demo',
                      'The Challenge: Free VR Demo'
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
                  <span>Explore VR environments</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Band 2: 4-Column Verified Scale Strip (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-12 sm:rounded-[32px] sm:py-14">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 border-y border-site-border py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-site-border">
            {CHALLENGE_HEADLINE_STATS.map((stat) => (
              <div
                key={stat.id}
                className="flex flex-col justify-between lg:px-7 first:lg:pl-0 last:lg:pr-0"
              >
                <div>
                  <p className="font-display text-[clamp(2rem,3.4vw,2.85rem)] font-semibold leading-none tracking-[-0.035em] text-site-ink tabular-nums">
                    <AnimatedMetricValue value={stat.figure} />
                  </p>
                  <h2 className="mt-3 text-[15px] font-semibold leading-snug text-site-ink">
                    {stat.label}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-site-ink-2">
                    {stat.detail}
                  </p>
                </div>
                <p className="mt-4 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                  {stat.source}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Standard Care vs VR Therapy Contrast (Canvas) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[700px]">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Where standard care stalls,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                and how VR closes the gap.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7">
            {/* Left: Standard Care Bottlenecks */}
            <article className="rounded-[26px] border border-site-border bg-white p-6 shadow-[0_14px_34px_-26px_rgba(17,24,74,0.14)] sm:p-8">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
                Where standard pathways stall
              </p>
              <ul className="mt-5 divide-y divide-site-border border-t border-site-border">
                {STANDARD_CARE_GAPS.map((item) => (
                  <li key={item.title} className="flex items-start gap-3.5 py-4.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-site-surface text-site-ink-muted"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <h3 className="font-display text-[17px] font-semibold leading-[1.28] text-site-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[14px] leading-[1.58] text-site-ink-2">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>

            {/* Right: Matte Royal Cobalt VR Advantages */}
            <article
              data-header-dark="true"
              className="rounded-[26px] bg-[#192682] p-6 text-white shadow-[0_22px_50px_-28px_rgba(17,24,74,0.45)] sm:p-8"
            >
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-accent-spark">
                How clinician-led VR Therapy helps
              </p>
              <ul className="mt-5 divide-y divide-white/15 border-t border-white/15">
                {VR_THERAPY_ADVANTAGES.map((item) => (
                  <li key={item.title} className="flex items-start gap-3.5 py-4.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-site-accent-spark text-site-ink"
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                    </span>
                    <div>
                      <h3 className="font-display text-[17px] font-semibold leading-[1.28] text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[14px] leading-[1.58] text-white/84">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* Band 4: Interactive Crisis Lens (Lilac Surface) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Explore the data{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                by lens.
              </em>
            </h2>

            <div
              role="tablist"
              aria-label="Crisis data perspectives"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-site-border bg-white p-1 shadow-[0_8px_22px_-16px_rgba(17,24,74,0.16)]"
            >
              {CRISIS_LENSES.map((lens) => {
                const isSelected = lens.id === activeLensId;
                return (
                  <button
                    key={lens.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveLensId(lens.id)}
                    className={`rounded-full px-4 py-2 text-[12.5px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer sm:px-5 ${
                      isSelected
                        ? 'bg-site-primary text-white shadow-xs'
                        : 'text-site-ink-2 hover:bg-site-surface hover:text-site-primary'
                    }`}
                  >
                    {lens.label}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeLens.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className="mt-9 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10"
            >
              {/* Left 5 Cols: Narrative + Royal Cobalt Key Takeaway */}
              <div className="lg:col-span-5">
                <h3 className="font-display text-[clamp(1.55rem,2.4vw,2.15rem)] font-semibold leading-[1.16] tracking-[-0.025em] text-site-ink text-balance">
                  {activeLens.headline}
                </h3>
                <p className="mt-3.5 text-[15px] leading-[1.64] text-site-ink-2">
                  {activeLens.summary}
                </p>

                <div
                  data-header-dark="true"
                  className="mt-7 rounded-[22px] bg-[#192682] p-6 text-white shadow-[0_18px_42px_-26px_rgba(17,24,74,0.42)] sm:p-7"
                >
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-accent-spark">
                    Key takeaway
                  </p>
                  <p className="mt-2.5 text-[16px] font-medium leading-[1.55] text-white/94">
                    {activeLens.keyTakeaway}
                  </p>
                </div>
              </div>

              {/* Right 7 Cols: 4 Animated Metric Bars */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {activeLens.metrics.map((metric) => (
                  <article
                    key={metric.id}
                    className="flex flex-col justify-between rounded-[22px] border border-site-border bg-white p-5 shadow-[0_10px_28px_-22px_rgba(17,24,74,0.14)] sm:p-6"
                  >
                    <div>
                      <p className="font-display text-[clamp(1.75rem,2.8vw,2.35rem)] font-semibold leading-none tracking-[-0.03em] text-site-primary tabular-nums">
                        {metric.stat}
                      </p>
                      <h4 className="mt-2.5 text-[14.5px] font-semibold leading-snug text-site-ink">
                        {metric.title}
                      </h4>

                      <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-site-surface">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, metric.fillPercent)}%` }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { duration: 0.65, ease: EDITORIAL_EASE }
                          }
                          className="h-full rounded-full bg-site-primary"
                        />
                      </div>

                      <p className="mt-3 text-[13px] leading-[1.55] text-site-ink-2">
                        {metric.explanation}
                      </p>
                    </div>

                    <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-site-ink-muted">
                      {metric.source}
                    </p>
                  </article>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Band 5: The Path Forward Split (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-5">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[24px] border border-site-border bg-site-surface shadow-[0_18px_44px_-28px_rgba(17,24,74,0.22)]">
                <EditorialImage
                  src={CHALLENGE_VR_FUTURE_IMAGE}
                  alt="Indian clinical psychologist using a tablet to guide a seated patient in a standalone VR headset"
                  fallbackTitle="Clinician-Led VR Therapy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.028em] text-site-ink text-balance">
                Not replacing clinicians,{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  multiplying what each session achieves.
                </em>
              </h2>

              <ul className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {CHALLENGE_PARADIGM_SHIFTS.map((item) => (
                  <li
                    key={item.title}
                    className="rounded-[20px] border border-site-border bg-white p-5"
                  >
                    <p className="font-display text-[26px] font-semibold leading-none tracking-[-0.03em] text-site-primary tabular-nums">
                      <AnimatedMetricValue value={item.figure} />
                    </p>
                    <h3 className="mt-2.5 text-[15px] font-semibold leading-snug text-site-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.54] text-site-ink-2">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: Locked Serenity-Style Woven Linen Cobalt Closing CTA Card */}
      <div className="w-full">
        <EditorialClosingCtaCard
          buttonLabel="Book a free VR demo"
          onAction={() =>
            onSelectContactAction('vr-demo', 'The Challenge: Free VR Demo')
          }
        />
      </div>

      {/* Bottom: Explore Care Settings Bar */}
      <div className="overflow-clip rounded-[24px] bg-white py-8 sm:rounded-[32px] sm:py-10">
        <div className="mx-auto flex max-w-[1260px] flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
            Explore care settings
          </p>
          <div className="flex flex-wrap gap-2">
            {CARE_SETTING_LINKS.map((setting) => (
              <button
                key={setting.route}
                type="button"
                onClick={() => onNavigate(setting.route)}
                className="inline-flex items-center gap-1.5 rounded-full border border-site-border bg-white px-4 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
              >
                <span>{setting.label}</span>
                <ArrowUpRight className="h-3 w-3 text-site-ink-subtle" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
