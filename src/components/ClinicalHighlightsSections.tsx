import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  GLOBAL_VR_EFFECTIVENESS_DATA,
  LEARN_VR_THERAPY_DATA,
} from '../data/sattvikData';
import { LEARN_VR_TRAINING_IMAGE } from '../data/pagesData';
import evidenceFocusVrImg from '../assets/images/vr_deep_focus_1797500482233.jpg';
import evidenceConfidenceVrImg from '../assets/images/evidence_confidence_vr_1797077963261.jpg';
import evidenceCalmVrImg from '../assets/images/vr_calm_relief_1797500482191.jpg';
import evidenceAnxietyVrImg from '../assets/images/vr_anxiety_ease_1797500483756.jpg';
import featureOnboardingImg from '../assets/images/feature_onboarding_real.jpg';
import featureWorldsImg from '../assets/images/feature_library_real.jpg';
import featurePacingImg from '../assets/images/feature_step_live_pacing_1797508330204.jpg';
import featureCalmResetImg from '../assets/images/feature_calm_reset_real.jpg';
import featureProgressImg from '../assets/images/feature_step_progress_continuity_1797508330680.jpg';
import { EditorialImage } from './EditorialMedia';
import {
  BlurTextReveal,
  EDITORIAL_EASE,
  SectionFadeIn,
  SectionKicker,
} from './LuxuryPrimitives';
import {
  ClinicalMicroIcon,
  type ClinicalIconName,
} from './svg/SattvikBrandAndIcons';

const LEARN_OUTCOME_ICONS: ClinicalIconName[] = [
  'clinician-control',
  'sliders',
  'hygiene-wipe',
  'screening',
];

interface KeyFeaturesSectionProps {
  bandSurface?: 'canvas' | 'surface';
  bgClass?: string;
  hideHeader?: boolean;
}

interface PlatformFeatureItem {
  index: string;
  title: string;
  punch: string;
  lead: string;
  takeaways: [string, string];
  image: string;
  imageAlt: string;
}

const PLATFORM_FEATURES: PlatformFeatureItem[] = [
  {
    index: '01',
    title: 'Fast OPD Onboarding',
    punch: 'Start running sessions in week one.',
    lead: 'Practical screening checklists and hands-on training for your doctors and OPD staff.',
    takeaways: [
      'Simple pre-session screening checklist',
      'Practical OPD guides for doctors and staff',
    ],
    image: featureOnboardingImg,
    imageAlt:
      'Senior Indian psychiatrist at a wire-free outpatient desk reviewing VR session materials alongside a tablet and standalone wireless headset',
  },
  {
    index: '02',
    title: 'Expanding VR Library',
    punch: 'Real triggers and relaxation spaces on demand.',
    lead: 'Graded VRET, CBT, ERP, and CET rooms across anxiety, phobias, OCD, addiction, ADHD, and stress.',
    takeaways: [
      'Exposure rooms across 8 clinical areas',
      'Dedicated relaxation spaces for calm resets',
    ],
    image: featureWorldsImg,
    imageAlt:
      'Indian clinical psychologist reviewing calm VR module previews cleanly on a tablet beside a matte-white wireless headset',
  },
  {
    index: '03',
    title: 'Live Tablet Control',
    punch: 'You set the pace, second by second.',
    lead: 'Step exposure intensity up, hold steady, or adapt the scene live from a simple clinician tablet.',
    takeaways: [
      'Hold steady at any level before stepping up',
      "Adapt every scene live to the patient's comfort",
    ],
    image: featurePacingImg,
    imageAlt:
      'Indian clinician pacing live VR exposure intensity on a tablet while a seated patient wears a lightweight wireless headset',
  },
  {
    index: '04',
    title: 'Seated Safety & 1-Tap Calm',
    punch: 'Zero cables. Instant peace of mind.',
    lead: 'Glasses-friendly wireless comfort with a one-tap switch back to a quiet neutral room anytime.',
    takeaways: [
      'Zero cables, external PCs, or room sensors',
      'Instant one-tap transition to a neutral calm scene',
    ],
    image: featureCalmResetImg,
    imageAlt:
      'Relaxed Indian patient seated calmly in a wireless VR headset while a clinician taps a control tablet for instant calm reset',
  },
  {
    index: '05',
    title: 'Progress Dashboard & Statistics',
    punch: 'Measure recovery, not guesswork.',
    lead: 'Track completed levels, exposure milestones, and visual session statistics across every follow-up visit.',
    takeaways: [
      'Session statistics and milestone trends across visits',
      'Easy follow-up summary for every clinician on the team',
    ],
    image: featureProgressImg,
    imageAlt:
      'Indian psychiatrist and adult patient reviewing encouraging session progression trends and statistics together on a clinic tablet',
  },
];

export function KeyFeaturesSection({
  bandSurface = 'canvas',
  bgClass,
  hideHeader = false,
}: KeyFeaturesSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const sectionBg =
    bgClass ?? (bandSurface === 'surface' ? 'bg-site-surface' : 'bg-site-canvas');
  const activeFeature = PLATFORM_FEATURES[activeIdx] ?? PLATFORM_FEATURES[0];

  const stepDeck = (delta: -1 | 1) => {
    setActiveIdx(
      (prev) => (prev + delta + PLATFORM_FEATURES.length) % PLATFORM_FEATURES.length
    );
  };

  return (
    <section
      id="key-features"
      className={`scroll-mt-24 ${sectionBg} ${hideHeader ? '' : 'py-14 sm:py-20'}`}
    >
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
        {!hideHeader && (
          <div className="mb-8 sm:mb-10 lg:mb-12">
            <h2 className="font-display text-[clamp(2.15rem,4vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              What you get
              <br />
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                with SattvikMinds.
              </em>
            </h2>
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left 5 Cols: Active Feature Editorial Copy + Deck Controls */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-site-primary tabular-nums">
                0{activeIdx + 1} / 0{PLATFORM_FEATURES.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepDeck(-1)}
                  aria-label="Previous feature card"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-site-border-strong bg-white text-site-ink shadow-xs transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={() => stepDeck(1)}
                  aria-label="Next feature card"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-site-border-strong bg-white text-site-ink shadow-xs transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeFeature.index}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className="mt-5"
              >
                <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-site-primary">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
                  />
                  <span>{activeFeature.title}</span>
                </p>
                <h3 className="mt-2.5 font-display text-[clamp(1.65rem,2.6vw,2.25rem)] font-semibold leading-[1.14] tracking-[-0.025em] text-site-ink text-balance">
                  {activeFeature.punch}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.62] text-site-ink-2">
                  {activeFeature.lead}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-site-border pt-4">
                  {activeFeature.takeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[14px] leading-[1.48] text-site-ink-2"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-site-primary text-white"
                      >
                        <Check className="h-2.5 w-2.5 stroke-[2.75]" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* Compact Progress Dots */}
            <div className="mt-6 flex items-center gap-1.5">
              {PLATFORM_FEATURES.map((feature, idx) => (
                <button
                  key={feature.index}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`View ${feature.title}`}
                  className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                    idx === activeIdx
                      ? 'w-7 bg-site-primary'
                      : 'w-2 bg-site-border-strong hover:bg-site-primary/50'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right 7 Cols: Physical Stacked Photo Deck (Click to Advance) */}
          <div className="pb-2 lg:col-span-7 lg:pr-14">
            <div
              role="button"
              tabIndex={0}
              onClick={() => stepDeck(1)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  stepDeck(1);
                } else if (e.key === 'ArrowRight') {
                  stepDeck(1);
                } else if (e.key === 'ArrowLeft') {
                  stepDeck(-1);
                }
              }}
              aria-label="Stacked feature photo deck. Click to view next capability."
              className="relative mx-auto h-[300px] w-full max-w-[580px] pr-4 sm:h-[380px] sm:pr-0 lg:h-[430px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-primary/40 rounded-[26px]"
            >
              {[2, 1, 0].map((depth) => {
                const featureIdx = (activeIdx + depth) % PLATFORM_FEATURES.length;
                const card = PLATFORM_FEATURES[featureIdx];
                const transformStyle =
                  depth === 0
                    ? { rotate: 0, scale: 1, x: 0, y: 0, opacity: 1 }
                    : depth === 1
                    ? { rotate: 3.5, scale: 0.95, x: 24, y: 10, opacity: 0.92 }
                    : { rotate: 7, scale: 0.9, x: 46, y: 20, opacity: 0.78 };
                const zIndex = depth === 0 ? 30 : depth === 1 ? 20 : 10;

                return (
                  <motion.div
                    key={card.index}
                    initial={false}
                    animate={
                      prefersReducedMotion
                        ? { opacity: depth === 0 ? 1 : 0.7 }
                        : transformStyle
                    }
                    transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                    style={{ zIndex, transformOrigin: 'center center' }}
                    className="absolute inset-0 overflow-hidden rounded-[26px] border border-site-border bg-white p-2 shadow-[0_24px_56px_-24px_rgba(17,24,74,0.28)]"
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[18px] bg-neutral-900">
                      <EditorialImage
                        src={card.image}
                        alt={card.imageAlt}
                        fallbackTitle={card.title}
                        priority={depth === 0}
                        className="h-full w-full object-cover"
                      />
                      {depth === 0 && (
                        <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/94 px-3.5 py-1.5 text-[11.5px] font-medium text-site-ink shadow-sm backdrop-blur-md">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
                          />
                          <span className="font-semibold text-site-primary">
                            {card.index}
                          </span>
                          <span aria-hidden="true" className="text-site-ink-subtle">
                            ·
                          </span>
                          <span>{card.title}</span>
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <p className="mt-7 text-center text-[12px] font-medium text-site-ink-muted">
              Click the deck or use arrows to browse capabilities
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

interface LearnVrTherapySectionProps {
  bandSurface?: 'canvas' | 'surface';
  onBookDemo: () => void;
}

export function LearnVrTherapySection({
  bandSurface = 'canvas',
  onBookDemo,
}: LearnVrTherapySectionProps) {
  const sectionBg =
    bandSurface === 'surface' ? 'bg-site-surface' : 'bg-site-canvas';

  return (
    <section
      id="learn-vr-therapy"
      className={`scroll-mt-20 border-t border-site-border/75 ${sectionBg} py-6 sm:py-7 lg:py-9`}
    >
      <SectionFadeIn className="mx-auto max-w-[1260px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-11">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[24px] border border-site-border bg-white shadow-[0_14px_34px_-18px_rgba(22,50,79,0.12)]">
              <div className="aspect-[4/3] w-full">
                <EditorialImage
                  src={LEARN_VR_TRAINING_IMAGE}
                  alt="Indian psychiatrists and psychologists attending a hands-on physical VR onboarding workshop"
                  fallbackTitle="VR Staff Onboarding"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <SectionKicker label={LEARN_VR_THERAPY_DATA.kicker} />
            <BlurTextReveal
              as="h2"
              mode="word"
              text={LEARN_VR_THERAPY_DATA.headline}
              className="mt-2 sm-display text-[clamp(1.75rem,2.65vw,2.35rem)] text-site-ink text-balance"
            />
            <p className="mt-2.5 max-w-[48ch] text-[14px] font-normal leading-[1.58] text-site-ink-muted">
              Every deployment includes hands-on physical training for your
              psychiatrists, psychologists, and OPD staff so your team feels
              confident from day one.
            </p>

            <div className="mt-5 grid grid-cols-1 divide-y divide-site-border border-y border-site-border sm:grid-cols-2 sm:divide-y-0">
              {LEARN_VR_THERAPY_DATA.outcomes.map((item, idx) => (
                <div
                  key={item.title}
                  className={`flex items-start gap-3 py-3.5 ${
                    idx % 2 === 1 ? 'sm:pl-5' : 'sm:pr-5'
                  } ${idx >= 2 ? 'sm:border-t sm:border-site-border' : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-site-tint text-site-accent"
                  >
                    <ClinicalMicroIcon
                      name={LEARN_OUTCOME_ICONS[idx % LEARN_OUTCOME_ICONS.length]}
                      className="h-4 w-4"
                    />
                  </span>
                  <span className="font-display text-[14.5px] font-medium leading-[1.34] tracking-[-0.012em] text-site-ink">
                    {item.title}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBookDemo}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-site-primary px-6 py-3 text-[14px] font-medium tracking-[-0.01em] text-white whitespace-nowrap shrink-0 transition-colors hover:bg-site-primary-hover cursor-pointer"
              >
                <span>{LEARN_VR_THERAPY_DATA.ctaLabel}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <span className="text-[12px] text-site-ink-muted">
                30-min live walkthrough · On-site staff workshops available
              </span>
            </div>
          </div>
        </div>
      </SectionFadeIn>
    </section>
  );
}

const STUDIO_EVIDENCE_CARDS = [
  {
    id: 'pwc-concentration',
    leadIn: 'PwC Global Study',
    figure: '3.75',
    unit: '×',
    metricLabel: 'more concentrated',
    citationTitle: 'PwC Global VR Study',
    studyNote:
      'Participants in VR sessions stayed up to 3.75× more focused than classroom learners and 2.3× more focused than e-learning formats.',
    image: evidenceFocusVrImg,
    imageAlt:
      'Indian adult seated in calm upright concentration wearing a matte-white wireless VR headset with hands poised mid-air',
    accentColor: 'text-site-primary',
  },
  {
    id: 'pwc-confidence',
    leadIn: 'PwC VR Benchmark',
    figure: '275',
    unit: '%',
    metricLabel: 'more confident',
    citationTitle: 'PwC VR Confidence Benchmark',
    studyNote:
      'Structured VR rehearsal improved confidence to apply coping skills in real-world situations by 275% over lecture-only training.',
    image: evidenceConfidenceVrImg,
    imageAlt:
      'Confident smiling Indian clinician in a bright white studio wearing a matte-white standalone VR headset on her forehead',
    accentColor: 'text-site-accent',
  },
  {
    id: 'oxford-lancet',
    leadIn: 'Oxford · The Lancet',
    figure: '68',
    unit: '%',
    metricLabel: 'average fear reduction',
    citationTitle: 'University of Oxford · The Lancet Psychiatry',
    studyNote:
      'Automated VRET cognitive exposure trials recorded 68% average reduction in clinical phobia symptoms vs. 3% in usual care.',
    image: evidenceCalmVrImg,
    imageAlt:
      'Relaxed young woman wearing a matte-white standalone VR headset smiling serenely in a calm pure white studio',
    accentColor: 'text-site-primary',
  },
  {
    id: 'stanford-medicine',
    leadIn: 'Stanford Medicine',
    figure: '~30',
    unit: '%',
    metricLabel: 'acute anxiety drop',
    citationTitle: 'Stanford Medicine Clinical VR Trial',
    studyNote:
      'Clinician-paced VR relaxation and exposure interventions reduced acute procedural and state anxiety scores by ~30%.',
    image: evidenceAnxietyVrImg,
    imageAlt:
      'Calm adult practicing slow grounded breathing with one hand over chest while wearing a matte-white standalone VR headset',
    accentColor: 'text-site-accent',
  },
];

const COMPARATIVE_RECOVERY_METRICS = [
  {
    id: 'fear-reduction',
    metric: 'Fear & phobia symptom reduction',
    citation: 'Oxford · The Lancet Psychiatry RCT',
    vretValue: 68,
    traditionalValue: 3,
    vretLabel: '68%',
    traditionalLabel: '3% (Waitlist / Usual Care)',
  },
  {
    id: 'course-completion',
    metric: 'Treatment course completion rate',
    citation: 'APA & NIH Outpatient Systematic Reviews',
    vretValue: 88.7,
    traditionalValue: 60,
    vretLabel: '88.7%',
    traditionalLabel: '60% (Avg. Outpatient Care)',
  },
  {
    id: 'treatment-acceptance',
    metric: 'Willingness to begin exposure therapy',
    citation: 'Garcia-Palacios et al., Cyberpsychology',
    vretValue: 97,
    traditionalValue: 73,
    vretLabel: '97%',
    traditionalLabel: '73% (In-Vivo Exposure)',
  },
  {
    id: 'patient-preference',
    metric: 'Patient format preference for recovery',
    citation: 'Garcia-Palacios et al., Clinical Choice Study',
    vretValue: 76,
    traditionalValue: 24,
    vretLabel: '76%',
    traditionalLabel: '24% (In-Vivo Exposure)',
  },
];

interface GlobalVrEffectivenessSectionProps {
  bandSurface?: 'canvas' | 'surface';
  bgClass?: string;
  hideHeader?: boolean;
  splitLayout?: boolean;
  kicker?: string;
  headline?: string;
  subtitle?: string;
}

export function GlobalVrEffectivenessSection({
  bandSurface = 'surface',
  bgClass,
  hideHeader = false,
  splitLayout = false,
  kicker,
  headline,
  subtitle,
}: GlobalVrEffectivenessSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionBg =
    bgClass ?? (bandSurface === 'surface' ? 'bg-site-surface' : 'bg-site-canvas');

  const cardsGrid = (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
      {STUDIO_EVIDENCE_CARDS.map((card, index) => (
        <motion.article
          key={card.id}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: 0.42,
            delay: index * 0.05,
            ease: EDITORIAL_EASE,
          }}
          className="group relative h-[245px] min-[400px]:h-[268px] sm:h-[295px] w-full overflow-hidden rounded-[20px] border border-site-border bg-white shadow-[0_12px_28px_-16px_rgba(17,24,74,0.12)] transition-[border-color,box-shadow] duration-300 hover:border-site-primary/30 hover:shadow-[0_18px_36px_-18px_rgba(17,24,74,0.18)]"
        >
          <img
            src={card.image}
            alt={card.imageAlt}
            loading={index <= 1 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover object-bottom"
          />

          {/* Subtle top-edge legibility wash on narrow phones only */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/75 via-white/30 to-transparent sm:hidden"
          />

          {/* Uniform Source Eyebrow + Big Tabular Figure + Metric Label */}
          <div className="absolute inset-x-0 top-0 z-10 px-3 pt-3 sm:px-5 sm:pt-4">
            <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold leading-tight tracking-[0.01em] text-site-ink-muted sm:text-[12px]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-site-accent-spark" />
              <span>{card.leadIn}</span>
            </p>
            <div className="mt-1 flex items-baseline gap-0.5">
              <span className="font-display text-[clamp(1.6rem,3vw,2.35rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-site-ink tabular-nums">
                {card.figure}
              </span>
              {card.unit && (
                <span
                  className={`font-display text-[clamp(1.05rem,2vw,1.6rem)] font-medium leading-none tracking-[-0.025em] ${card.accentColor}`}
                >
                  {card.unit}
                </span>
              )}
            </div>
            <p className="mt-1 font-display text-[11.5px] font-semibold leading-[1.2] tracking-[-0.015em] text-site-ink sm:text-[14px]">
              {card.metricLabel}
            </p>
          </div>
        </motion.article>
      ))}
    </div>
  );

  const comparisonPanel = (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
      className="mt-4 rounded-[20px] border border-site-border bg-white p-4 shadow-[0_16px_40px_-24px_rgba(17,24,74,0.12)] sm:mt-5 sm:rounded-[22px] sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3.5 border-b border-site-border pb-4 sm:gap-4 sm:pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.14em] text-site-accent">
            Published international comparison
          </p>
          <h3 className="mt-1.5 font-display text-[clamp(1.25rem,2.1vw,1.75rem)] font-semibold leading-[1.22] tracking-[-0.02em] text-site-ink">
            Recovery, retention &amp; patient acceptance: VRET vs. traditional therapy
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] sm:text-[12.5px] font-medium">
          <span className="inline-flex items-center gap-2 text-site-ink">
            <span className="h-2.5 w-2.5 rounded-full bg-site-primary" />
            <span>VRET (VR Exposure Therapy)</span>
          </span>
          <span className="inline-flex items-center gap-2 text-site-ink-muted">
            <span className="h-2.5 w-2.5 rounded-full bg-site-border-strong" />
            <span>Traditional / Standard Care</span>
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-5 md:grid-cols-2">
        {COMPARATIVE_RECOVERY_METRICS.map((row, idx) => (
          <div
            key={row.id}
            className="rounded-2xl border border-site-border bg-site-surface/65 p-3.5 sm:p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-1.5 sm:gap-2">
              <p className="font-display text-[14.5px] font-semibold text-site-ink sm:text-[15.5px]">
                {row.metric}
              </p>
              <span className="text-[10.5px] sm:text-[11px] text-site-ink-subtle">
                {row.citation}
              </span>
            </div>

            {/* VRET Bar — Compositor-only scaleX from exact target width (zero 100% flash) */}
            <div className="mt-3.5">
              <div className="flex items-center justify-between text-[12px] font-medium">
                <span className="text-site-primary">VRET</span>
                <span className="font-mono font-semibold text-site-primary tabular-nums">
                  {row.vretLabel}
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-site-border">
                <motion.div
                  style={{
                    width: `${row.vretValue}%`,
                    transformOrigin: 'left center',
                  }}
                  initial={prefersReducedMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.05,
                    ease: EDITORIAL_EASE,
                  }}
                  className="h-full rounded-full bg-site-primary will-change-transform"
                />
              </div>
            </div>

            {/* Traditional Care Bar */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-site-ink-muted">Traditional Care</span>
                <span className="font-mono font-medium text-site-ink-muted tabular-nums">
                  {row.traditionalLabel}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-site-border/70">
                <motion.div
                  style={{
                    width: `${row.traditionalValue}%`,
                    transformOrigin: 'left center',
                  }}
                  initial={prefersReducedMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.08 + idx * 0.05,
                    ease: EDITORIAL_EASE,
                  }}
                  className="h-full rounded-full bg-site-ink-subtle/55 will-change-transform"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-5 text-[11.5px] leading-[1.55] text-site-ink-subtle">
        Meta-analyses (Powers &amp; Emmelkamp; Carl et al.) confirm VRET matches traditional in-vivo exposure recovery outcomes once treatment is completed, while expanding patient willingness to initiate care and lowering outpatient drop-off.
      </p>
    </motion.div>
  );

  return (
    <section
      id="global-vr-evidence"
      className={`scroll-mt-24 ${sectionBg} ${
        hideHeader
          ? 'pt-2 pb-8 sm:pt-3 sm:pb-10 lg:pb-12'
          : splitLayout
          ? 'py-4 sm:py-6 lg:py-8'
          : 'border-t border-site-border/75 py-8 sm:py-10 lg:py-12'
      }`}
    >
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
        {splitLayout ? (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <SectionKicker label={kicker ?? '03 · Published global literature'} />
              <BlurTextReveal
                as="h2"
                mode="word"
                text={headline ?? 'Global VR research.'}
                className="mt-2.5 sm-display text-[clamp(2rem,3.1vw,2.75rem)] leading-[1.08] tracking-[-0.03em] text-site-ink text-balance"
              />
              {subtitle && (
                <p className="mt-3.5 max-w-[38ch] text-[15px] font-normal leading-[1.62] text-site-ink-2">
                  {subtitle}
                </p>
              )}
              <p className="mt-6 border-t border-site-border pt-4 text-[12px] font-normal leading-[1.55] text-site-ink-muted">
                Sources: PwC Global Study, University of Oxford (The Lancet), Stanford Medicine.
              </p>
            </div>

            <div className="lg:col-span-8">
              {cardsGrid}
              {comparisonPanel}
            </div>
          </div>
        ) : (
          <>
            {!hideHeader && (
              <div className="mb-7 flex flex-col justify-between gap-4 border-b border-site-border pb-5 sm:mb-8 lg:flex-row lg:items-end">
                <BlurTextReveal
                  as="h2"
                  mode="word"
                  text={headline ?? 'Global VR research.'}
                  className="sm-display text-[clamp(2rem,3.3vw,2.85rem)] leading-[1.06] tracking-[-0.03em] text-site-ink text-balance"
                />

                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-site-border bg-white px-4 py-2 text-[12px] font-medium text-site-ink-2 shadow-xs">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-site-accent-spark" />
                  <span>Peer-reviewed: PwC · Oxford (The Lancet) · Stanford</span>
                </div>
              </div>
            )}

            {cardsGrid}
            {comparisonPanel}
          </>
        )}
      </div>
    </section>
  );
}
