import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { EDITORIAL_EASE } from './LuxuryPrimitives';
import type { PageRoute } from './SiteChrome';

interface ClinicalGapSectionProps {
  onNavigate: (
    route: PageRoute,
    options?: { vrArea?: string | null; sectionId?: string | null }
  ) => void;
  dark?: boolean;
  bgClass?: string;
  hideHeader?: boolean;
}

interface GapComparisonItem {
  id: string;
  index: string;
  topic: string;
  title: string;
  source: string;
  oldMetric: string;
  oldShort: string;
  oldDetail: string;
  vrMetric: string;
  vrShort: string;
  vrLabel: string;
  vrDetail: string;
}

const GAP_ITEMS: GapComparisonItem[] = [
  {
    id: 'treatment-gap',
    index: '01',
    topic: 'Starting Care',
    title: 'Most people never start care',
    source: 'NIMHANS Survey · Cyberpsychology Trials',
    oldMetric: '~20%',
    oldShort: 'reach clinic care',
    oldDetail:
      'Stigma, cost, and hesitation keep over 80% of individuals from ever walking into a clinic for exposure care.',
    vrMetric: '97%',
    vrShort: 'willing to start VR',
    vrLabel: 'Willingness to begin VR care',
    vrDetail:
      'Calm, private headset sessions lower early hesitation compared to stepping directly into real-world confrontation.',
  },
  {
    id: 'real-world-triggers',
    index: '02',
    topic: 'Fear Reduction',
    title: 'Real triggers do not fit a room',
    source: 'University of Oxford · The Lancet',
    oldMetric: '3%',
    oldShort: 'usual care drop',
    oldDetail:
      'Real-world triggers cannot be recreated safely or adjusted step by step inside a static consultation room.',
    vrMetric: '68%',
    vrShort: 'VRET symptom drop',
    vrLabel: 'Average fear reduction',
    vrDetail:
      'Clinicians control every virtual environment in real time, stepping exposure levels up or pausing into a calm room whenever needed.',
  },
  {
    id: 'session-dropoff',
    index: '03',
    topic: 'Course Completion',
    title: 'Passive care loses patients early',
    source: 'APA & NIH Outpatient Reviews',
    oldMetric: '60%',
    oldShort: 'outpatient finish',
    oldDetail:
      'When verbal sessions feel abstract across visits, 30 to 50% of outpatient participants drop off before completion.',
    vrMetric: '88.7%',
    vrShort: 'VRET completion',
    vrLabel: 'Therapy course completion',
    vrDetail:
      'Clear VR milestones help patients feel measurable progress every visit while clinicians pace each step.',
  },
  {
    id: 'clinician-shortage',
    index: '04',
    topic: 'OPD Capacity',
    title: 'Clinicians are outnumbered',
    source: 'WHO Mental Health Atlas',
    oldMetric: '< 1',
    oldShort: 'doctor per 100k',
    oldDetail:
      'Heavy caseloads leave psychiatrists and psychologists with very limited time for structured exposure work.',
    vrMetric: 'Faster',
    vrShort: 'structured sessions',
    vrLabel: 'Faster, more efficient OPD sessions',
    vrDetail:
      'Guided VR protocols let clinicians move patients into structured exposure quickly, making every consultation slot more efficient without extra setup time.',
  },
];

/** Calm tonal side-by-side Standard OPD -> With VR boxes (same Cobalt shades) */
function BentoComparisonPair({
  item,
  featured = false,
}: {
  item: GapComparisonItem;
  featured?: boolean;
}) {
  return (
    <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 sm:gap-3.5">
      {/* Recessed Pure Deep Cobalt Box: Standard OPD */}
      <div className="rounded-2xl border border-[#2B3CA8] bg-[#121C66] p-3.5 sm:p-4">
        <span className="block text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#A4B0EB]">
          Standard OPD
        </span>
        <span className="mt-1.5 block font-display text-[clamp(1.65rem,2.8vw,2.3rem)] font-semibold leading-none tracking-[-0.03em] text-[#E3E7FC] tabular-nums">
          {item.oldMetric}
        </span>
        <span className="mt-1 block text-[12px] leading-snug text-[#B8C2F2]">
          {item.oldShort}
        </span>
      </div>

      {/* Clean Matte Arrow */}
      <span
        aria-hidden="true"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#3447BA] bg-[#1E2E94] text-site-accent-spark"
      >
        <ArrowRight className="h-4 w-4" strokeWidth={2} />
      </span>

      {/* Elevated Brand Cobalt Shade Box: With VR Therapy */}
      <div
        className={`rounded-2xl border p-3.5 sm:p-4 ${
          featured
            ? 'border-[#475CE0] bg-[#2438C9]'
            : 'border-[#3C50CC] bg-[#2438C9]'
        }`}
      >
        <span className="block text-[10.5px] font-semibold uppercase tracking-[0.1em] text-site-accent-spark">
          With VR Therapy
        </span>
        <span className="mt-1.5 block font-display text-[clamp(1.85rem,3.2vw,2.6rem)] font-bold leading-none tracking-[-0.03em] text-site-accent-spark tabular-nums">
          {item.vrMetric}
        </span>
        <span className="mt-1 block text-[12px] font-medium leading-snug text-white">
          {item.vrShort}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   OPTION 1: MONOCHROME TONAL COBALT KEYNOTE BENTO (ZERO REPETITION)
   ============================================================================ */
function KeynoteStatBentoView() {
  const prefersReducedMotion = useReducedMotion();
  const [access, staging, retention, capacity] = GAP_ITEMS;

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
      {/* Card 1: Wide 7-Col Pure Royal Cobalt Shade (#192682) */}
      <motion.article
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
        className="flex flex-col justify-between rounded-[24px] border border-[#2B3CA8] bg-[#192682] p-6 text-white sm:p-8 lg:col-span-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A4B0EB]">
              01 · {access.topic}
            </span>
            <h3 className="mt-1 font-display text-[21px] font-semibold leading-snug text-white sm:text-[23px]">
              {access.title}
            </h3>
          </div>
          <span className="rounded-full border border-[#2F41B3] bg-[#141F6E] px-3 py-1 text-[11px] font-medium text-[#CDD5F7]">
            {access.source}
          </span>
        </div>

        <BentoComparisonPair item={access} />

        <p className="text-[14.5px] leading-[1.6] text-[#D7DDF8]">
          {access.vrDetail}
        </p>
      </motion.article>

      {/* Card 2: 5-Col Richer Pure Cobalt Shade (#2030A3) — Oxford · The Lancet */}
      <motion.article
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, delay: 0.06, ease: EDITORIAL_EASE }}
        className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#384CC7] bg-[#2030A3] p-6 text-white sm:p-8 lg:col-span-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-site-accent-spark"
        />

        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-site-accent-spark">
            02 · {staging.topic} · {staging.source}
          </span>
          <h3 className="mt-1 font-display text-[21px] font-semibold leading-snug text-white sm:text-[23px]">
            {staging.title}
          </h3>
        </div>

        <BentoComparisonPair item={staging} featured />

        <p className="text-[14.5px] leading-[1.6] text-[#E4E8FC]">
          {staging.vrDetail}
        </p>
      </motion.article>

      {/* Card 3: 5-Col Pure Royal Cobalt Shade (#192682) — Course Completion */}
      <motion.article
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, delay: 0.1, ease: EDITORIAL_EASE }}
        className="flex flex-col justify-between rounded-[24px] border border-[#2B3CA8] bg-[#192682] p-6 text-white sm:p-8 lg:col-span-5"
      >
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A4B0EB]">
            03 · {retention.topic} · {retention.source}
          </span>
          <h3 className="mt-1 font-display text-[21px] font-semibold leading-snug text-white sm:text-[23px]">
            {retention.title}
          </h3>
        </div>

        <BentoComparisonPair item={retention} />

        <p className="text-[14.5px] leading-[1.6] text-[#D7DDF8]">
          {retention.vrDetail}
        </p>
      </motion.article>

      {/* Card 4: Wide 7-Col Pure Royal Cobalt Shade (#192682) — OPD Capacity */}
      <motion.article
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, delay: 0.14, ease: EDITORIAL_EASE }}
        className="flex flex-col justify-between rounded-[24px] border border-[#2B3CA8] bg-[#192682] p-6 text-white sm:p-8 lg:col-span-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A4B0EB]">
              04 · {capacity.topic}
            </span>
            <h3 className="mt-1 font-display text-[21px] font-semibold leading-snug text-white sm:text-[23px]">
              {capacity.title}
            </h3>
          </div>
          <span className="rounded-full border border-[#2F41B3] bg-[#141F6E] px-3 py-1 text-[11px] font-medium text-[#CDD5F7]">
            {capacity.source}
          </span>
        </div>

        <BentoComparisonPair item={capacity} />

        <p className="text-[14.5px] leading-[1.6] text-[#D7DDF8]">
          {capacity.vrDetail}
        </p>
      </motion.article>
    </div>
  );
}

/* ============================================================================
   SECTION 04 FINAL: WARM IVORY STAGE + KEYNOTE STAT BENTO
   ============================================================================ */
export function ClinicalGapSection({
  onNavigate,
  hideHeader = false,
}: ClinicalGapSectionProps) {
  return (
    <section
      id="clinical-gap"
      className="relative overflow-hidden scroll-mt-24 bg-[#FAF7F0] pt-24 pb-16 text-site-ink sm:pt-30 sm:pb-20 lg:pt-36 lg:pb-24"
    >
      <div className="relative z-10 mx-auto max-w-[1260px] px-5 sm:px-8">
        {/* Clean Editorial Header + Read The Challenge CTA */}
        {!hideHeader && (
          <div className="mb-8 flex flex-col gap-5 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-display text-[clamp(2.15rem,4vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              The care gap.
              <br />
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                And how VR closes it.
              </em>
            </h2>

            <button
              type="button"
              onClick={() => onNavigate('challenge')}
              className="inline-flex min-h-[44px] self-start items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-2.5 text-[13.5px] font-semibold tracking-[-0.01em] text-site-accent-spark-ink whitespace-nowrap transition-all hover:brightness-95 cursor-pointer lg:self-end"
            >
              <span>Read The Challenge</span>
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        )}

        <KeynoteStatBentoView />

        <p className="mt-6 text-[12px] text-site-ink-subtle">
          Sources: NIMHANS National Mental Health Survey, WHO Mental Health Atlas, APA &amp; NIH Outpatient Reviews, University of Oxford (The Lancet Psychiatry).
        </p>
      </div>
    </section>
  );
}
