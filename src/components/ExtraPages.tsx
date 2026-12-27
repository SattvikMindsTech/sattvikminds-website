import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus } from 'lucide-react';
import { REHAB_CENTERS_HERO_IMAGE } from '../data/extraPagesData';
import envSubstanceCetImg from '../assets/images/env_substance_cet_real.jpg';
import envStressCedarImg from '../assets/images/env_stress_cedar_1796193373247.jpg';
import cutoutRehabRecovery from '../assets/images/cutout_rehab_recovery.jpg';
import {
  AIC_GGSIPU_LOGO_IMAGE,
  CLINIC_STEP_REVIEW_IMAGE,
  RHOPE_LOGO_IMAGE,
  SESSION_STEP_IMMERSION_IMAGE,
  VIMHANS_LOGO_IMAGE,
  WBC_LOGO_IMAGE,
} from '../data/sattvikData';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import { EditorialImage } from './EditorialMedia';
import { EDITORIAL_EASE } from './LuxuryPrimitives';
import { EditorialClosingCtaCard } from './ProductPages';
import type { PageRoute } from './SiteChrome';

interface ExtraPageProps {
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

/* ============================================================================
   4. FOR REHAB & DE-ADDICTION CENTERS PAGE (7-BAND RECOVERY BUYER STORY)
   ============================================================================ */
export function RehabCentersPage({
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: ExtraPageProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const readinessSpecs = [
    { label: 'Protocol', value: 'Supervised CET & CBT' },
    { label: 'Trigger Safety', value: 'Clinician-Gated' },
    { label: 'Calm Reset', value: '1-Tap Relaxation Space' },
    { label: 'Care Span', value: 'Ward to Aftercare' },
  ];

  const recoveryStages = [
    {
      id: 'detox-stabilization',
      index: '01',
      tabLabel: 'Detox Stabilization',
      settingBadge: 'Stage 01 · Zero-Trigger Calm',
      headline: 'Ease early restlessness without introducing cues.',
      summary:
        'Start patients inside quiet, breath-paced relaxation spaces designed to settle acute agitation and support early sleep routines.',
      image: envStressCedarImg,
      imageAlt: 'Calm sunlit mountain cedar clearing relaxation space inside VR',
      highlights: [
        'Trigger-free relaxation spaces strictly separated from CET scenes',
        'Supports early anxiety, tension, and sleep settling',
        'Seated, glasses-friendly comfort for recovering patients',
      ],
      modules: [
        { id: 'relaxation', label: 'Sleep & Relaxation' },
        { id: 'stress', label: 'Stress & Tension' },
        { id: 'anxiety', label: 'Anxiety' },
      ],
    },
    {
      id: 'cet-cue-coping',
      index: '02',
      tabLabel: 'Supervised CET Cue Coping',
      settingBadge: 'Stage 02 · Clinician-Gated',
      headline: 'Rehearse alcohol and smoking cues safely indoors.',
      summary:
        'Unlock Cue Exposure Therapy (CET) scenes only when the treating clinician decides the patient is ready, dialing intensity live from the tablet.',
      image: envSubstanceCetImg,
      imageAlt:
        'Realistic evening social lounge environment used for supervised Cue Exposure Therapy inside VR',
      highlights: [
        'PIN-protected access prevents unguided trigger exposure',
        'Live clinician control over pacing and cue intensity',
        'Pairs naturally with CBT coping coaching during sessions',
      ],
      modules: [
        { id: 'substance-abuse', label: 'Addiction Support' },
        { id: 'anxiety', label: 'Anxiety' },
      ],
    },
    {
      id: 'urge-refusal-rehearsal',
      index: '03',
      tabLabel: 'Urge & Refusal Rehearsal',
      settingBadge: 'Stage 03 · Relapse Prevention',
      headline: 'Practice staying steady before leaving the ward.',
      summary:
        'Coach urge-surfing and refusal responses inside lifelike social situations, with a one-tap return to a calm relaxation space if cravings spike.',
      image: SESSION_STEP_IMMERSION_IMAGE,
      imageAlt:
        'Clinician guiding a seated patient through a live-paced VR recovery session',
      highlights: [
        'Safe rehearsal of real-world peer and social triggers',
        'Instant 1-tap switch back to a calm relaxation space',
        'Structured debrief notes logged directly after every visit',
      ],
      modules: [
        { id: 'substance-abuse', label: 'Addiction Support' },
        { id: 'stress', label: 'Stress & Tension' },
        { id: 'depression', label: 'Depression' },
      ],
    },
    {
      id: 'post-discharge-aftercare',
      index: '04',
      tabLabel: 'Post-Discharge Aftercare',
      settingBadge: 'Stage 04 · Continuity & Boosters',
      headline: 'Keep recovery momentum strong after discharge.',
      summary:
        'Run short booster sessions during outpatient follow-up visits and review completed levels and craving progress together on one dashboard.',
      image: CLINIC_STEP_REVIEW_IMAGE,
      imageAlt:
        'Clinician and recovering patient reviewing VR session progress together on a tablet',
      highlights: [
        'Visit-to-visit session statistics track cue tolerance over time',
        'Portable wireless kit runs cleanly in both wards and OPDs',
        'Supports dual-diagnosis anxiety, mood, and sleep follow-up',
      ],
      modules: [
        { id: 'depression', label: 'Depression' },
        { id: 'relaxation', label: 'Sleep & Relaxation' },
        { id: 'substance-abuse', label: 'Addiction Support' },
      ],
    },
  ];

  const safeguards = [
    {
      index: '01',
      title: 'Clinician-Gated Craving Scenes',
      detail: 'CET triggers remain locked until unlocked live by the treating specialist.',
    },
    {
      index: '02',
      title: 'One-Tap Relaxation Space Reset',
      detail: 'Switch instantly to a calm, breath-paced room whenever cravings spike.',
    },
    {
      index: '03',
      title: 'Dual-Diagnosis Module Support',
      detail: 'Address co-occurring anxiety, low mood, stress, and sleep disruption together.',
    },
    {
      index: '04',
      title: 'Portable Ward & OPD Kit',
      detail: 'Standalone wireless headset moves cleanly between inpatient rooms and aftercare.',
    },
  ];

  const rolloutSteps = [
    {
      step: '01',
      timing: 'Day 1',
      title: 'Live Team Demo',
      detail: 'Doctors and counsellors test CET scenes and tablet controls firsthand.',
    },
    {
      step: '02',
      timing: 'Week 1',
      title: 'Pre-Configured Delivery',
      detail: 'Wireless kit arrives ready to run with zero ward wiring or IT setup.',
    },
    {
      step: '03',
      timing: 'Week 1',
      title: 'Counsellor & Doctor Training',
      detail: 'Hands-on onboarding covering gating, screening, and 2-min hygiene SOPs.',
    },
    {
      step: '04',
      timing: 'Ongoing',
      title: 'Support & New Modules',
      detail: 'Dedicated India-based support plus expanding recovery VR libraries.',
    },
  ];

  const rehabFaqs = [
    {
      id: 'trigger-gating',
      question: 'Can patients accidentally open craving scenes on their own?',
      answer:
        'No. All Cue Exposure Therapy (CET) scenes are clinician-gated and launched strictly from the doctor or counsellor tablet.',
    },
    {
      id: 'craving-spike',
      question: 'What happens if a patient experiences a sudden craving spike?',
      answer:
        'The clinician taps once on the tablet to switch immediately out of the trigger scene into a quiet, breath-paced relaxation space without removing the headset.',
    },
    {
      id: 'dual-diagnosis',
      question: 'Does it also help with anxiety, depression, and sleep during recovery?',
      answer:
        'Yes. Beyond addiction CET, the kit includes VRET, CBT, Behavioural Activation, and guided relaxation modules for co-occurring concerns.',
    },
    {
      id: 'aftercare-boosters',
      question: 'Can we continue using VR in outpatient follow-up after discharge?',
      answer:
        'Yes. The same portable kit supports brief booster sessions during OPD visits, with full continuity logged on the session dashboard.',
    },
  ];

  const otherCareSettings: { label: string; route: PageRoute }[] = [
    { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
    { label: 'Private Practices', route: 'private-practices' },
    { label: 'Corporate Wellness', route: 'corporate-wellness' },
  ];

  const activeStage = recoveryStages[activeStageIdx] ?? recoveryStages[0];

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
          <span>Products</span>
          <span aria-hidden="true">/</span>
          <span className="text-site-ink">Rehab Centers</span>
        </nav>
      </div>

      {/* Band 1: Full-Bleed Cinema Hero */}
      <div className="w-full">
        <div className="relative flex min-h-[72svh] sm:min-h-[76svh] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-900 sm:rounded-[32px]">
          <EditorialImage
            src={REHAB_CENTERS_HERO_IMAGE}
            alt="Indian clinical psychologist guiding a seated patient wearing a standalone VR headset inside a recovery center room"
            fallbackTitle="Rehab & Recovery VR Care"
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
              <span className="text-site-primary">For Rehab &amp; De-Addiction</span>
              <span aria-hidden="true" className="text-site-ink-subtle">
                ·
              </span>
              <span>Behavioural Recovery</span>
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="max-w-[740px]">
              <h1 className="font-display text-[clamp(2.35rem,5.4vw,4.25rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-white text-balance">
                Build trigger resistance
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-accent-spark">
                  before discharge.
                </em>
              </h1>

              <p className="mt-4 max-w-[50ch] text-[15.5px] leading-[1.6] text-white/86 sm:text-[17px]">
                Clinician-gated Cue Exposure Therapy (CET) and relaxation spaces for supervised inpatient wards and outpatient aftercare.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction(
                      'vr-demo',
                      'Rehab & De-Addiction Center VR Demo',
                      'Rehab / Behavioural Health Lead'
                    )
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
                >
                  <span>Schedule a rehab demo</span>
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

      {/* Band 2: Recovery Readiness Strip + Centered Partner Logos (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-10 sm:rounded-[32px] sm:py-12">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 border-y border-site-border py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-site-border">
            {readinessSpecs.map((item) => (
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

          <div className="mt-8 flex flex-col items-center justify-center text-center">
            <p className="text-[12.5px] font-medium tracking-[0.02em] text-site-ink-muted">
              Trusted by leading mental health institutions
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-14">
              <img
                src={WBC_LOGO_IMAGE}
                alt="World Brain Centre Hospital logo"
                loading="lazy"
                className="h-6 w-auto object-contain sm:h-8"
              />
              <img
                src={VIMHANS_LOGO_IMAGE}
                alt="VIMHANS official logo"
                loading="lazy"
                className="h-6 w-auto object-contain sm:h-8"
              />
              <img
                src={RHOPE_LOGO_IMAGE}
                alt="RHOPE Royal House of Psychiatry logo"
                loading="lazy"
                className="h-5 w-auto object-contain sm:h-7"
              />
              <img
                src={AIC_GGSIPU_LOGO_IMAGE}
                alt="Atal Incubation Centre GGSIPU official logo"
                loading="lazy"
                className="h-7 w-auto object-contain sm:h-9"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Interactive Editorial Index + Silky Crossfade Photo Stage (Canvas) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[680px]">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Four recovery stages,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                under clinician control.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="divide-y divide-site-border border-y border-site-border lg:col-span-6">
              {recoveryStages.map((stage, idx) => {
                const isActive = idx === activeStageIdx;
                return (
                  <div key={stage.id} className="py-5 sm:py-6">
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveStageIdx(idx)}
                      className="group flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-[12px] font-semibold tabular-nums transition-colors ${
                            isActive ? 'text-site-primary' : 'text-site-ink-subtle'
                          }`}
                        >
                          {stage.index}
                        </span>
                        <h3
                          className={`font-display text-[clamp(1.3rem,1.9vw,1.65rem)] font-semibold tracking-[-0.024em] transition-colors ${
                            isActive
                              ? 'text-site-primary'
                              : 'text-site-ink group-hover:text-site-primary'
                          }`}
                        >
                          {stage.tabLabel}
                        </h3>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
                          isActive
                            ? 'bg-site-accent-spark ring-2 ring-site-primary/30'
                            : 'bg-site-border-strong group-hover:bg-site-primary/40'
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1, height: 'auto' }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0, height: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pt-3 pl-8">
                            <p className="text-[15px] leading-[1.62] text-site-ink-2">
                              {stage.summary}
                            </p>
                            <ul className="mt-4 space-y-2">
                              {stage.highlights.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2 text-[13.5px] leading-[1.5] text-site-ink-2"
                                >
                                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-site-primary stroke-[2.5]" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {stage.modules.map((mod) => (
                                <button
                                  key={mod.id}
                                  type="button"
                                  onClick={() =>
                                    onNavigate('specialty-detail', {
                                      specialtyId: mod.id,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-full border border-site-border bg-white px-3 py-1 text-[12px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
                                >
                                  <span>{mod.label}</span>
                                  <ArrowUpRight className="h-3 w-3 text-site-ink-subtle" />
                                </button>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[24px] border border-site-border bg-site-surface shadow-[0_20px_50px_-28px_rgba(17,24,74,0.22)]">
                {recoveryStages.map((stage, idx) => {
                  const isActive = idx === activeStageIdx;
                  return (
                    <div
                      key={stage.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 h-full w-full transition-opacity duration-500 ease-out ${
                        isActive
                          ? 'z-10 opacity-100'
                          : 'pointer-events-none z-0 opacity-0'
                      }`}
                    >
                      <EditorialImage
                        src={stage.image}
                        alt={stage.imageAlt}
                        fallbackTitle={stage.tabLabel}
                        priority={idx === 0}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  );
                })}
                <span className="pointer-events-none absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/92 px-3.5 py-1.5 text-[11.5px] font-semibold text-site-ink backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
                  />
                  <span className="text-site-primary tabular-nums">
                    {activeStage.index}
                  </span>
                  <span aria-hidden="true" className="text-site-ink-subtle">
                    ·
                  </span>
                  <span>{activeStage.settingBadge}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Built for Wards & Aftercare (Lilac Surface — Top-Aligned, Clean Space) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[700px]">
            <h2 className="font-display text-[clamp(2rem,3.4vw,2.95rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Clinical safeguards built{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                for recovery units.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <div className="flex items-center justify-center py-2">
                <img
                  src={cutoutRehabRecovery}
                  alt="Indian male patient seated wearing a matte-white VR headset and wireless controllers beside a rehab counsellor holding a tablet showing a nature relaxation reset UI on a round floor mat"
                  loading="lazy"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 88% 88% at 50% 50%, #000 72%, transparent 99%)',
                    maskImage:
                      'radial-gradient(ellipse 88% 88% at 50% 50%, #000 72%, transparent 99%)',
                  }}
                  className="h-auto w-full max-w-[460px] select-none object-contain mix-blend-multiply brightness-[1.04] contrast-[1.04]"
                />
              </div>

              <div
                data-header-dark="true"
                className="mt-5 rounded-[22px] bg-[#192682] p-6 text-white shadow-[0_18px_44px_-26px_rgba(17,24,74,0.42)] sm:p-7"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-display text-[clamp(2.4rem,4.2vw,3.4rem)] font-semibold leading-none tracking-[-0.04em] text-site-accent-spark tabular-nums">
                    97%
                  </p>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white/70">
                    NIMHANS · Cyberpsychology
                  </span>
                </div>
                <p className="mt-3 text-[14.5px] leading-[1.58] text-white/88">
                  patient willingness to engage with structured VR-assisted therapy compared to standard outpatient uptake.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="divide-y divide-site-border border-y border-site-border">
                {safeguards.map((item) => (
                  <div
                    key={item.index}
                    className="flex items-start gap-4 py-4.5 sm:gap-5 sm:py-5"
                  >
                    <span className="mt-0.5 font-mono text-[12px] font-semibold tracking-[0.06em] text-site-primary tabular-nums">
                      {item.index}
                    </span>
                    <div>
                      <h3 className="font-display text-[18px] font-semibold leading-[1.25] tracking-[-0.018em] text-site-ink sm:text-[19.5px]">
                        {item.title}
                      </h3>
                      <p className="mt-1 max-w-[54ch] text-[14.5px] leading-[1.58] text-site-ink-2">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: 4-Step Connected Timeline (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end lg:gap-8">
            <h2 className="lg:col-span-7 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              From demo to active ward,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                fully supported.
              </em>
            </h2>
            <div className="lg:col-span-5 lg:border-l lg:border-site-border-strong/70 lg:pl-7 lg:pb-1">
              <p className="max-w-[40ch] text-[15px] leading-[1.6] text-site-ink-2">
                We handle setup, counsellor and doctor training, and ongoing VR module updates.
              </p>
            </div>
          </div>

          <div className="relative mt-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 right-6 top-[19px] hidden h-[2px] bg-site-border-strong/80 lg:block"
            />

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
              {rolloutSteps.map((stage) => (
                <div key={stage.step} className="relative flex flex-col">
                  <div className="relative z-10 flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-site-primary bg-site-primary font-mono text-[12px] font-semibold text-white tabular-nums">
                      {stage.step}
                    </span>
                    <span className="rounded-full border border-site-border bg-white px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-site-primary">
                      {stage.timing}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[19px] font-semibold leading-[1.24] tracking-[-0.018em] text-site-ink">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-site-ink-2">
                    {stage.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: Rehab & De-Addiction FAQ (Cobalt-Active Invert, All Closed on Load) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                Rehab &amp; recovery{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  questions.
                </em>
              </h2>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-[1.62] text-site-ink-2">
                Direct answers on trigger gating, sudden cravings, dual-diagnosis care, and aftercare boosters.
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-7">
              {rehabFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={`rounded-[20px] border transition-colors duration-250 ${
                      isOpen
                        ? 'border-[#192682] bg-[#192682] text-white shadow-[0_18px_42px_-24px_rgba(17,24,74,0.45)]'
                        : 'border-site-border bg-white text-site-ink hover:border-site-primary/35'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="group flex min-h-[64px] w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-7 sm:py-5 cursor-pointer"
                    >
                      <h3
                        className={`font-display text-[15.5px] font-semibold leading-[1.36] tracking-[-0.015em] sm:text-[17px] ${
                          isOpen
                            ? 'text-white'
                            : 'text-site-ink group-hover:text-site-primary'
                        }`}
                      >
                        {faq.question}
                      </h3>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.22, ease: EDITORIAL_EASE }
                        }
                        aria-hidden="true"
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isOpen
                            ? 'border-site-accent-spark bg-site-accent-spark text-site-ink'
                            : 'border-site-border bg-site-surface text-site-ink-muted group-hover:border-site-primary/35 group-hover:text-site-primary'
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1, height: 'auto' }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0, height: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-white/15 px-5 pt-4 pb-5 sm:px-7 sm:pb-6">
                            <p className="text-[14.5px] leading-[1.68] text-white/86 sm:text-[15px]">
                              {faq.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Band 7: Locked Serenity-Style Woven Linen Cobalt Closing CTA Card */}
      <EditorialClosingCtaCard
        buttonLabel="Book a free VR demo"
        onAction={() =>
          onSelectContactAction(
            'vr-demo',
            'Rehab & De-Addiction Center VR Demo',
            'Rehab / Behavioural Health Lead'
          )
        }
      />

      {/* Bottom: Explore Other Care Settings Bar */}
      <div className="overflow-clip rounded-[24px] bg-white py-8 sm:rounded-[32px] sm:py-10">
        <div className="mx-auto flex max-w-[1260px] flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
            Explore other care settings
          </p>
          <div className="flex flex-wrap gap-2">
            {otherCareSettings.map((setting) => (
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
