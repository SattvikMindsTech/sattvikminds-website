import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { EDITORIAL_EASE } from './LuxuryPrimitives';

interface GlobalStudyItem {
  id: string;
  index: string;
  figure: string;
  shortLabel: string;
  institution: string;
  category: string;
  finding: string;
  benchmark: string;
}

const GLOBAL_STUDIES: GlobalStudyItem[] = [
  {
    id: 'pwc-focus',
    index: '01',
    figure: '3.75×',
    shortLabel: 'More focused during sessions',
    institution: 'PwC Global VR Study',
    category: 'Attention & Immersion',
    finding:
      'Participants in VR sessions stayed up to 3.75× more focused than classroom learners and 2.3× more focused than standard screen formats.',
    benchmark: 'Measured against traditional classroom & e-learning delivery',
  },
  {
    id: 'pwc-confidence',
    index: '02',
    figure: '275%',
    shortLabel: 'More confident applying skills',
    institution: 'PwC VR Benchmark',
    category: 'Real-World Transfer',
    finding:
      'Guided VR rehearsal improved participant confidence to apply coping skills in real-world situations by 275% over lecture-only training.',
    benchmark: 'Post-session real-world skill application benchmark',
  },
  {
    id: 'garcia-preference',
    index: '03',
    figure: '76%',
    shortLabel: 'Prefer VR over in-vivo exposure',
    institution: 'Garcia-Palacios · Cyberpsychology',
    category: 'Patient Acceptance',
    finding:
      'When offered a direct clinical choice, 76% of patients chose VR exposure therapy over traditional in-vivo confrontation (24%).',
    benchmark: 'Clinical format preference trial (76% VR vs 24% in-vivo)',
  },
  {
    id: 'stanford-anxiety',
    index: '04',
    figure: '~30%',
    shortLabel: 'Acute anxiety reduction',
    institution: 'Stanford Medicine',
    category: 'Calm De-Escalation',
    finding:
      'Clinician-paced VR relaxation and exposure interventions reduced acute procedural and state anxiety scores by approximately 30%.',
    benchmark: 'Stanford University School of Medicine clinical VR trial',
  },
];

/* ============================================================================
   STYLE 1: INTERACTIVE EDITORIAL STUDY SPOTLIGHT
   ============================================================================ */
function StudySpotlightView() {
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const activeStudy = GLOBAL_STUDIES[activeIdx] ?? GLOBAL_STUDIES[0];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch lg:gap-6">
      {/* Left 5 Cols: Deep Royal Cobalt Journal Plate */}
      <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#2B3CA8] bg-[#192682] p-6 text-white sm:p-8 lg:col-span-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-site-accent-spark"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeStudy.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="flex h-full flex-col justify-between gap-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-accent-spark">
                {activeStudy.index} · {activeStudy.category}
              </span>
              <span className="rounded-full border border-[#3648B5] bg-[#141F6E] px-3 py-1 text-[11px] font-medium text-[#CDD5F7]">
                Peer-Reviewed
              </span>
            </div>

            <div>
              <p className="font-display text-[clamp(3.2rem,5.4vw,4.5rem)] font-semibold leading-none tracking-[-0.035em] text-site-accent-spark tabular-nums">
                {activeStudy.figure}
              </p>
              <h3 className="mt-3 font-display text-[21px] font-semibold leading-snug text-white">
                {activeStudy.shortLabel}
              </h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.62] text-[#DCE1FA]">
                {activeStudy.finding}
              </p>
            </div>

            <div className="border-t border-[#2E3FA8] pt-4">
              <p className="text-[12.5px] font-semibold text-white">
                {activeStudy.institution}
              </p>
              <p className="mt-0.5 text-[11.5px] text-[#A4B0EB]">
                {activeStudy.benchmark}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Right 7 Cols: 4 Interactive Institution Proof Rows */}
      <div className="flex flex-col justify-between gap-2.5 lg:col-span-7">
        {GLOBAL_STUDIES.map((study, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={study.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-pressed={isActive}
              className={`group flex w-full items-center justify-between gap-4 rounded-[20px] border px-5 py-4 text-left transition-all duration-200 sm:px-6 sm:py-5 cursor-pointer ${
                isActive
                  ? 'border-site-primary bg-white shadow-[0_14px_32px_-20px_rgba(36,56,201,0.28)]'
                  : 'border-site-ink/10 bg-white/65 hover:border-site-primary/40 hover:bg-white'
              }`}
            >
              <div className="flex min-w-0 items-center gap-4">
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[11.5px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-site-primary text-white'
                      : 'bg-site-surface text-site-primary'
                  }`}
                >
                  {study.index}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-[16px] font-semibold leading-snug text-site-ink sm:text-[17px]">
                    {study.institution}
                  </p>
                  <p className="mt-0.5 truncate text-[13px] text-site-ink-muted">
                    {study.shortLabel}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`font-display text-[22px] font-semibold tabular-nums transition-colors sm:text-[26px] ${
                    isActive ? 'text-site-primary' : 'text-site-ink-2'
                  }`}
                >
                  {study.figure}
                </span>
                <ArrowUpRight
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isActive
                      ? 'translate-x-0.5 -translate-y-0.5 text-site-primary'
                      : 'text-site-ink-subtle group-hover:text-site-primary'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   COMPACT GLOBAL CLINICAL EVIDENCE BAND (LOCKED: INTERACTIVE STUDY SPOTLIGHT)
   ============================================================================ */
export function GlobalEvidenceBand() {
  return (
    <section
      id="global-vr-evidence"
      style={{ zIndex: 17 }}
      className="sm-peel-sheet scroll-mt-24 bg-[#FAF7F0] pt-24 pb-16 text-site-ink sm:pt-30 sm:pb-20 lg:pt-34 lg:pb-24"
    >
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
        {/* Header Row */}
        <div className="mb-8 flex flex-col gap-4 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
            VR Therapy, backed by{' '}
            <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
              global research.
            </em>
          </h2>

          <div className="inline-flex self-start items-center gap-2 rounded-full border border-site-ink/12 bg-white px-4 py-2 text-[12px] font-medium text-site-ink-2 lg:self-end">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
            />
            <span>Peer-reviewed: PwC · Stanford · Cyberpsychology</span>
          </div>
        </div>

        <StudySpotlightView />

        {/* Structured Meta-Analysis Callout Strip */}
        <div className="mt-7 flex flex-col gap-3 rounded-[18px] border border-site-ink/10 bg-white/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-site-surface text-site-primary">
              <BookOpen className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <p className="text-[13px] leading-[1.58] text-site-ink-2">
              <strong className="font-semibold text-site-ink">
                Meta-analysis consensus (Powers &amp; Emmelkamp; Carl et al.):
              </strong>{' '}
              VR exposure therapy matches traditional in-vivo recovery outcomes upon completion while improving patient willingness to start care.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
