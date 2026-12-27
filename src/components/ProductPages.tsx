import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus } from 'lucide-react';
import { HEALTHCARE_FACILITIES_HERO_IMAGE } from '../data/pagesData';
import whoPrivateClinicImg from '../assets/images/who_private_clinic_v2.jpg';
import whoCorporateVrImg from '../assets/images/who_corporate_vr_real.jpg';
import envStressCedarImg from '../assets/images/env_stress_cedar_1796193373247.jpg';
import cutoutHospitalOpd from '../assets/images/cutout_hospital_opd.jpg';
import cutoutPrivatePractice from '../assets/images/cutout_private_practice.jpg';
import cutoutCorporateWellness from '../assets/images/cutout_corporate_wellness.jpg';
import {
  CLINIC_STEP_REVIEW_IMAGE,
  FAQ_CONSULTATION_IMAGE,
  AIC_GGSIPU_LOGO_IMAGE,
  RHOPE_LOGO_IMAGE,
  SESSION_STEP_IMMERSION_IMAGE,
  VIMHANS_LOGO_IMAGE,
  WBC_LOGO_IMAGE,
} from '../data/sattvikData';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import { EditorialImage } from './EditorialMedia';
import { EDITORIAL_EASE } from './LuxuryPrimitives';
import type { PageRoute } from './SiteChrome';
import cobaltLinenCtaBg from '../assets/images/cobalt_linen_watercolor_cta.jpg';

interface DedicatedPageProps {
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
   SHARED CLOSING CTA: SERENITY-STYLE WOVEN LINEN COBALT CARD
   ============================================================================ */
export function EditorialClosingCtaCard({
  headlineLine1 = 'Better care for every mind begins',
  headlineLine2 = (
    <>
      with one small step —{' '}
      <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-accent-spark">
        reaching out.
      </em>
    </>
  ),
  buttonLabel = 'Book a free VR demo',
  onAction,
}: {
  headlineLine1?: ReactNode;
  headlineLine2?: ReactNode;
  buttonLabel?: string;
  onAction: () => void;
}) {
  return (
    <section
      data-header-dark="true"
      className="relative flex min-h-[440px] w-full flex-col items-center justify-center overflow-hidden rounded-[24px] bg-[#3B4FBF] px-7 py-16 text-center text-white sm:min-h-[500px] sm:rounded-[32px] sm:px-14 sm:py-22 lg:min-h-[530px]"
        >
          {/* Authentic Matte Watercolor-Dyed Woven Linen Texture */}
          <img
            src={cobaltLinenCtaBg}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />

          {/* Subtle Neutral Matte Scrim for Crisp White Headline Contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black/10"
          />

          {/* Top-Right 2×2 Dot Mark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-8 top-8 grid grid-cols-2 gap-2 sm:right-11 sm:top-11"
          >
            <span className="h-3 w-3 rounded-full bg-white sm:h-3.5 sm:w-3.5" />
            <span className="h-3 w-3 rounded-full bg-white/40 sm:h-3.5 sm:w-3.5" />
            <span className="h-3 w-3 rounded-full bg-white/40 sm:h-3.5 sm:w-3.5" />
            <span className="h-3 w-3 rounded-full bg-white/40 sm:h-3.5 sm:w-3.5" />
          </div>

          {/* Bottom-Left 2×2 Dot Mark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-8 left-8 grid grid-cols-2 gap-2 sm:bottom-11 sm:left-11"
          >
            <span className="h-3 w-3 rounded-full bg-white sm:h-3.5 sm:w-3.5" />
            <span className="h-3 w-3 rounded-full bg-white/40 sm:h-3.5 sm:w-3.5" />
            <span className="h-3 w-3 rounded-full bg-white/40 sm:h-3.5 sm:w-3.5" />
            <span className="h-3 w-3 rounded-full bg-white/40 sm:h-3.5 sm:w-3.5" />
          </div>

          {/* Centered Clean Lockup + 2-Line Serif Headline + Single Sunflower Pill */}
          <div className="relative z-10 mx-auto flex max-w-[1140px] flex-col items-center">
            <div className="inline-flex items-center">
              <span className="font-editorial text-[21px] font-medium tracking-[-0.01em] text-white">
                SattvikMinds
              </span>
            </div>

            <h2 className="mt-6 font-display text-[clamp(1.85rem,3.6vw,3.3rem)] font-semibold leading-[1.12] tracking-[-0.028em] text-white text-balance">
              <span className="block sm:whitespace-nowrap">{headlineLine1}</span>
              <span className="block sm:whitespace-nowrap">{headlineLine2}</span>
            </h2>

            <div className="mt-10">
              <button
                type="button"
                onClick={onAction}
                className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-site-accent-spark px-9 py-3.5 text-[15px] font-semibold leading-none text-site-ink shadow-[0_14px_30px_-12px_rgba(16,24,78,0.42)] transition-colors duration-200 hover:bg-[#FFD35C] cursor-pointer"
              >
                {buttonLabel}
              </button>
            </div>
          </div>
    </section>
  );
}

/* ============================================================================
   1. FOR HEALTHCARE FACILITIES PAGE (7-BAND INTERACTIVE HOSPITAL BUYER STORY)
   ============================================================================ */
export function HealthcareFacilitiesPage({
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: DedicatedPageProps) {
  const [activeWingIdx, setActiveWingIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const readinessSpecs = [
    { label: 'Hardware', value: 'Standalone Wireless' },
    { label: 'Room Need', value: 'Standard OPD Cabin' },
    { label: 'Hygiene', value: '2-Min Wipe Reset' },
    { label: 'IT Load', value: 'Zero Hospital IT' },
  ];

  const hospitalWings = [
    {
      id: 'psychiatry-opd',
      index: '01',
      tabLabel: 'Psychiatry OPD',
      settingBadge: 'Outpatient Psychiatry',
      headline: 'Structured VRET & ERP inside regular OPD slots.',
      summary:
        'Stage anxiety, phobia, and OCD triggers right inside standard consultation cabins with live tablet control.',
      image: SESSION_STEP_IMMERSION_IMAGE,
      imageAlt:
        'Clinician guiding a seated patient through a clinician-paced VR exposure session in an outpatient room',
      highlights: [
        'Fits standard 20 to 30 minute OPD slots',
        'Live intensity pacing with 1-tap relaxation reset',
        'Seated, glasses-friendly comfort for all ages',
      ],
      modules: [
        { id: 'anxiety', label: 'Anxiety' },
        { id: 'ocd', label: 'OCD' },
        { id: 'phobias', label: 'Phobias' },
        { id: 'adhd', label: 'ADHD' },
      ],
    },
    {
      id: 'psychology-wing',
      index: '02',
      tabLabel: 'Psychology Wing',
      settingBadge: 'Clinical Psychology',
      headline: 'Active CBT, Behavioural Activation & calm regulation.',
      summary:
        'Help hesitant patients engage faster alongside talk therapy, with visit-to-visit session statistics logged automatically.',
      image: FAQ_CONSULTATION_IMAGE,
      imageAlt:
        'Clinical psychologist planning VR therapy levels together with a patient beside a standalone wireless headset',
      highlights: [
        'Pairs graded exposure with breath-paced relaxation',
        'Shared profiles across department psychologists',
        'Clear progress statistics for follow-up reviews',
      ],
      modules: [
        { id: 'depression', label: 'Depression' },
        { id: 'stress', label: 'Stress & Tension' },
        { id: 'relaxation', label: 'Sleep & Relaxation' },
        { id: 'anxiety', label: 'Anxiety' },
      ],
    },
    {
      id: 'inpatient-teaching',
      index: '03',
      tabLabel: 'Inpatient & Teaching',
      settingBadge: 'Wards & Residency Units',
      headline: 'Calm ward stabilization and supervised resident practice.',
      summary:
        'Portable wireless sessions for inpatient recovery, de-addiction wards, and postgraduate teaching units.',
      image: CLINIC_STEP_REVIEW_IMAGE,
      imageAlt:
        'Clinician and patient reviewing VR session milestones together on a tablet inside a bright clinical room',
      highlights: [
        'Moves cleanly between inpatient rooms with zero wiring',
        'Standardized protocols for resident supervision',
        'Zero identifiable patient data stored on headset',
      ],
      modules: [
        { id: 'substance-abuse', label: 'Addiction Support' },
        { id: 'relaxation', label: 'Sleep & Relaxation' },
        { id: 'stress', label: 'Stress & Tension' },
        { id: 'ocd', label: 'OCD' },
      ],
    },
  ];

  const kitComponents = [
    {
      index: '01',
      title: 'Standalone Wireless VR Headset',
      detail: 'Zero external PCs, cables, or wall sensors. Runs in any regular OPD room.',
    },
    {
      index: '02',
      title: 'Clinician Control Tablet',
      detail: 'Start sessions, pace triggers live, and reset to a relaxation space in one tap.',
    },
    {
      index: '03',
      title: 'Medical-Grade Wipeable Cushions',
      detail: 'Non-porous silicone cushions sanitize between patients in about two minutes.',
    },
    {
      index: '04',
      title: 'Multi-Doctor Session Dashboard',
      detail: 'Track completed levels and visit-to-visit session statistics across your team.',
    },
  ];

  const rolloutStages = [
    {
      step: '01',
      timing: 'Day 1',
      title: 'Live Department Demo',
      detail: 'Your HOD and doctors test the headset and tablet controls firsthand.',
    },
    {
      step: '02',
      timing: 'Week 1',
      title: 'Turnkey Kit Delivery',
      detail: 'Pre-configured wireless kit arrives ready with zero hospital IT work.',
    },
    {
      step: '03',
      timing: 'Week 1',
      title: 'On-Site Clinician Training',
      detail: 'Hands-on onboarding, screening checklists, and hygiene SOPs for your team.',
    },
    {
      step: '04',
      timing: 'Ongoing',
      title: 'Support & Module Updates',
      detail: 'Dedicated India-based support plus new VR modules rolled out continuously.',
    },
  ];

  const hospitalFaqs = [
    {
      id: 'multi-doctor-sharing',
      question: 'Can multiple doctors and psychologists share one VR kit?',
      answer:
        'Yes. One kit can be shared across psychiatrists, psychologists, and residents, with separate session logs tracked on the dashboard.',
    },
    {
      id: 'hospital-it-wifi',
      question: 'Does it require hospital Wi-Fi, servers, or HIS integration?',
      answer:
        'No. Core VR sessions run locally on the standalone wireless kit without hospital server access, wall sensors, or HIS integration.',
    },
    {
      id: 'infection-control',
      question: 'How is infection control handled between OPD patients?',
      answer:
        'Headsets use wipe-clean, non-porous medical silicone cushions that sanitize with standard clinical wipes in about two minutes.',
    },
    {
      id: 'single-dept-pilot',
      question: 'Can our hospital start with a single-department pilot?',
      answer:
        'Yes. Most hospitals start with one kit in Psychiatry or Psychology OPD and expand to additional wings after evaluating workflow fit.',
    },
  ];

  const otherCareSettings: { label: string; route: PageRoute }[] = [
    { label: 'Private Practices', route: 'private-practices' },
    { label: 'Rehab Centers', route: 'rehab-centers' },
    { label: 'Corporate Wellness', route: 'corporate-wellness' },
  ];

  const activeWing = hospitalWings[activeWingIdx] ?? hospitalWings[0];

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
          <span className="text-site-ink">Healthcare Facilities</span>
        </nav>
      </div>

      {/* Band 1: Full-Bleed Cinema Hero */}
      <div className="w-full">
        <div className="relative flex min-h-[72svh] sm:min-h-[76svh] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-900 sm:rounded-[32px]">
          <EditorialImage
            src={HEALTHCARE_FACILITIES_HERO_IMAGE}
            alt="Indian psychiatrist and clinical psychologist reviewing a standalone VR headset and tablet inside a hospital OPD room"
            fallbackTitle="Healthcare Facilities VR Therapy"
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
              <span className="text-site-primary">For Healthcare Facilities</span>
              <span aria-hidden="true" className="text-site-ink-subtle">
                ·
              </span>
              <span>Hospitals &amp; Psychiatry Wings</span>
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="max-w-[740px]">
              <h1 className="font-display text-[clamp(2.35rem,5.4vw,4.25rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-white text-balance">
                VR Therapy built for
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-accent-spark">
                  hospital departments.
                </em>
              </h1>

              <p className="mt-4 max-w-[48ch] text-[15.5px] leading-[1.6] text-white/86 sm:text-[17px]">
                Standalone wireless VR sessions for psychiatry OPDs, psychology wings, and inpatient wards with zero IT setup.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction(
                      'vr-demo',
                      'Healthcare Facility VR Demo',
                      'Hospital / Department Representative'
                    )
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
                >
                  <span>Schedule a hospital demo</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('challenge')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-white/30 bg-black/42 px-5 py-3 text-[14px] font-medium leading-none text-white backdrop-blur-md transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <span>Read The Challenge</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Band 2: Hospital Readiness Strip + Centered Partner Logos (Warm Ivory) */}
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

      {/* Band 3: Where It Fits Across Your Hospital (Locked: Interactive Editorial Index + Live Photo Stage) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[680px]">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Where it fits across{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                your hospital.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="divide-y divide-site-border border-y border-site-border lg:col-span-6">
              {hospitalWings.map((wing, idx) => {
                const isActive = idx === activeWingIdx;
                return (
                  <div key={wing.id} className="py-5 sm:py-6">
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveWingIdx(idx)}
                      className="group flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-[12px] font-semibold tabular-nums transition-colors ${
                            isActive ? 'text-site-primary' : 'text-site-ink-subtle'
                          }`}
                        >
                          {wing.index}
                        </span>
                        <h3
                          className={`font-display text-[clamp(1.35rem,2vw,1.75rem)] font-semibold tracking-[-0.024em] transition-colors ${
                            isActive
                              ? 'text-site-primary'
                              : 'text-site-ink group-hover:text-site-primary'
                          }`}
                        >
                          {wing.tabLabel}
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
                              {wing.summary}
                            </p>
                            <ul className="mt-4 space-y-2">
                              {wing.highlights.map((item) => (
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
                              {wing.modules.map((mod) => (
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
                {hospitalWings.map((wing, idx) => {
                  const isActive = idx === activeWingIdx;
                  return (
                    <div
                      key={wing.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 h-full w-full transition-opacity duration-500 ease-out ${
                        isActive
                          ? 'z-10 opacity-100'
                          : 'pointer-events-none z-0 opacity-0'
                      }`}
                    >
                      <EditorialImage
                        src={wing.image}
                        alt={wing.imageAlt}
                        fallbackTitle={wing.tabLabel}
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
                    {activeWing.index}
                  </span>
                  <span aria-hidden="true" className="text-site-ink-subtle">
                    ·
                  </span>
                  <span>{activeWing.settingBadge}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Inside the Hospital Kit (Lilac Surface) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[700px]">
            <h2 className="font-display text-[clamp(2rem,3.4vw,2.95rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Everything your OPD needs,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                in one wireless kit.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left 5 Cols: Borderless Hospital OPD Team Cutout + Royal Cobalt Evidence Plate */}
            <div className="lg:col-span-5">
              <div className="flex items-center justify-center py-2">
                <img
                  src={cutoutHospitalOpd}
                  alt="Senior Indian psychiatrist, psychologist holding a wireless tablet with live VR controls, and seated patient wearing a matte-white VR headset and controllers on a round floor mat"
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
                    88.7%
                  </p>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white/70">
                    APA &amp; NIH
                  </span>
                </div>
                <p className="mt-3 text-[14.5px] leading-[1.58] text-white/88">
                  average course completion in structured VR protocols vs 60% in standard outpatient care.
                </p>
              </div>
            </div>

            {/* Right 7 Cols: Hardware & Dashboard Spec Rows (Top-Aligned with Kit Photo) */}
            <div className="lg:col-span-7">
              <div className="divide-y divide-site-border border-y border-site-border">
                {kitComponents.map((item) => (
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

      {/* Band 5: From Demo to Active OPD — 4-Step Connected Rollout & Support Timeline (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end lg:gap-8">
            <h2 className="lg:col-span-7 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              From live demo to active OPD,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                fully supported.
              </em>
            </h2>
            <div className="lg:col-span-5 lg:border-l lg:border-site-border-strong/70 lg:pl-7 lg:pb-1">
              <p className="max-w-[40ch] text-[15px] leading-[1.6] text-site-ink-2">
                We handle setup, on-site clinician training, and ongoing VR module updates from day one.
              </p>
            </div>
          </div>

          <div className="relative mt-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 right-6 top-[19px] hidden h-[2px] bg-site-border-strong/80 lg:block"
            />

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
              {rolloutStages.map((stage) => (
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

      {/* Band 6: Hospital Admin & Procurement FAQ (Cobalt-Active Invert, All Closed on Load) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                Hospital admin &amp;{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  procurement FAQ.
                </em>
              </h2>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-[1.62] text-site-ink-2">
                Direct answers on kit sharing, hospital IT, hygiene, and department pilots.
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-7">
              {hospitalFaqs.map((faq) => {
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
            'Healthcare Facility VR Demo',
            'Hospital / Department Representative'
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

/* ============================================================================
   2. FOR PRIVATE PRACTICES PAGE (7-BAND INDEPENDENT CLINIC STORY)
   ============================================================================ */
export function PrivatePracticesPage({
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: DedicatedPageProps) {
  const [activeFlowIdx, setActiveFlowIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const readinessSpecs = [
    { label: 'Room Need', value: 'One Seated Chair' },
    { label: 'Slot Fit', value: '30–50 Min Visits' },
    { label: 'Hygiene', value: '2-Min Wipe Reset' },
    { label: 'Extra Staff', value: 'None Needed' },
  ];

  const clinicFlows = [
    {
      id: 'stubborn-exposure',
      index: '01',
      tabLabel: 'Stubborn Exposure Cases',
      settingBadge: 'VRET, CBT & ERP',
      headline: 'Handle tough phobias, OCD, and social anxiety indoors.',
      summary:
        'Stage real-world triggers straight from your consultation chair with live tablet pacing, without canceling sessions for logistics or safety.',
      image: SESSION_STEP_IMMERSION_IMAGE,
      imageAlt:
        'Psychiatrist guiding a seated patient through a calm clinician-paced VR exposure session',
      highlights: [
        'Graded exposure levels tailored to each patient’s comfort',
        'Hold triggers steady or return to a relaxation space in one tap',
        'Repeat identical scenarios reliably until anxiety drops',
      ],
      modules: [
        { id: 'anxiety', label: 'Anxiety' },
        { id: 'ocd', label: 'OCD' },
        { id: 'phobias', label: 'Phobias' },
        { id: 'adhd', label: 'ADHD' },
      ],
    },
    {
      id: 'first-visit-grounding',
      index: '02',
      tabLabel: 'First-Visit Grounding',
      settingBadge: 'Intake & Calm Reset',
      headline: 'Help guarded patients settle in faster.',
      summary:
        'Introduce a short, breath-paced relaxation space early in treatment to lower hesitation and make talk therapy easier to begin.',
      image: FAQ_CONSULTATION_IMAGE,
      imageAlt:
        'Independent clinician reviewing VR session comfort options with a patient beside a wireless headset',
      highlights: [
        'Gentle non-invasive start for anxious first-time visitors',
        'Pair calm audio-visual environments with CBT reframing',
        'Builds visible trust and momentum from session one',
      ],
      modules: [
        { id: 'stress', label: 'Stress & Tension' },
        { id: 'relaxation', label: 'Sleep & Relaxation' },
        { id: 'depression', label: 'Depression' },
        { id: 'anxiety', label: 'Anxiety' },
      ],
    },
    {
      id: 'structured-followups',
      index: '03',
      tabLabel: 'Structured Follow-Ups',
      settingBadge: 'Progress & Continuity',
      headline: 'Keep long-term plans clear across every visit.',
      summary:
        'Review completed environments and visit-to-visit session statistics together on the tablet so patients feel tangible progress.',
      image: CLINIC_STEP_REVIEW_IMAGE,
      imageAlt:
        'Clinician and smiling patient reviewing session statistics together on a tablet',
      highlights: [
        'Clear visit-to-visit session log on one simple dashboard',
        'Clear visual progress helps patients stay committed instead of dropping out mid-course',
        'Differentiate your private practice with evidence-backed VR care',
      ],
      modules: [
        { id: 'ocd', label: 'OCD' },
        { id: 'depression', label: 'Depression' },
        { id: 'substance-abuse', label: 'Addiction Support' },
        { id: 'phobias', label: 'Phobias' },
      ],
    },
  ];

  const kitComponents = [
    {
      index: '01',
      title: 'Standalone Wireless VR Headset',
      detail: 'No PC, wall sensors, or floor cables. Rests neatly on a desk or side tray.',
    },
    {
      index: '02',
      title: 'Clinician Control Tablet',
      detail: 'Launch scenes, step intensity up or down live, and tap once for calm reset.',
    },
    {
      index: '03',
      title: 'Wipe-Clean Silicone Cushions',
      detail: 'Medical-grade non-porous interfaces sanitize cleanly in about two minutes.',
    },
    {
      index: '04',
      title: 'Session Progress Dashboard',
      detail: 'Track completed levels and visit-to-visit statistics for every patient.',
    },
  ];

  const onboardingSteps = [
    {
      step: '01',
      timing: 'Day 1',
      title: '1-on-1 Live Demo',
      detail: 'Try the wireless headset and tablet controls firsthand in your own clinic.',
    },
    {
      step: '02',
      timing: 'Week 1',
      title: 'Pre-Loaded Delivery',
      detail: 'Kit arrives configured and ready to use from your regular chair.',
    },
    {
      step: '03',
      timing: 'Week 1',
      title: 'Hands-On Walkthrough',
      detail: 'Practical onboarding, screening checklist, and 2-minute hygiene SOP.',
    },
    {
      step: '04',
      timing: 'Ongoing',
      title: 'Support & New Modules',
      detail: 'Direct India-based support plus expanding VR environments over time.',
    },
  ];

  const clinicFaqs = [
    {
      id: 'slot-fit',
      question: 'Does VR therapy fit inside a regular 30 to 50 minute appointment?',
      answer:
        'Yes. Clinicians control exact start, pacing, and debrief timing from the tablet so VR integrates naturally inside your normal consultation hour.',
    },
    {
      id: 'room-and-staff',
      question: 'Do I need a larger room or an assistant to operate it?',
      answer:
        'No. Everything runs seated inside a regular consultation cabin, and a single clinician runs both the headset and tablet comfortably.',
    },
    {
      id: 'glasses-friendly',
      question: 'Can patients wear their regular prescription glasses?',
      answer:
        'Yes. The standalone headset fits comfortably over most everyday spectacle frames with soft, wipe-clean cushions.',
    },
    {
      id: 'hygiene-reset',
      question: 'How fast is cleaning between back-to-back patients?',
      answer:
        'Non-porous silicone facial cushions wipe clean with standard clinical disinfectant wipes in roughly two minutes between appointments.',
    },
  ];

  const otherCareSettings: { label: string; route: PageRoute }[] = [
    { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
    { label: 'Rehab Centers', route: 'rehab-centers' },
    { label: 'Corporate Wellness', route: 'corporate-wellness' },
  ];

  const activeFlow = clinicFlows[activeFlowIdx] ?? clinicFlows[0];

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
          <span className="text-site-ink">Private Practices</span>
        </nav>
      </div>

      {/* Band 1: Full-Bleed Cinema Hero */}
      <div className="w-full">
        <div className="relative flex min-h-[72svh] sm:min-h-[76svh] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-900 sm:rounded-[32px]">
          <EditorialImage
            src={whoPrivateClinicImg}
            alt="Indian psychiatrist guiding a seated patient wearing a standalone wireless VR headset inside a bright private clinic"
            fallbackTitle="Private Practice VR Studio"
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
              <span className="text-site-primary">For Private Practices</span>
              <span aria-hidden="true" className="text-site-ink-subtle">
                ·
              </span>
              <span>Psychiatrists &amp; Psychologists</span>
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="max-w-[740px]">
              <h1 className="font-display text-[clamp(2.35rem,5.4vw,4.25rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-white text-balance">
                Bring real-world exposure
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-accent-spark">
                  into your private clinic.
                </em>
              </h1>

              <p className="mt-4 max-w-[48ch] text-[15.5px] leading-[1.6] text-white/86 sm:text-[17px]">
                Give your clinic a distinct clinical edge with graded VRET, ERP, and relaxation right from your consultation chair.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction(
                      'vr-demo',
                      'Private Practice VR Demo',
                      'Psychiatrist / Clinical Psychologist'
                    )
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
                >
                  <span>Book a clinic demo</span>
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

      {/* Band 2: Clinic Readiness Strip + Centered Partner Logos (Warm Ivory) */}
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

      {/* Band 3: Interactive Editorial Index + Live Photo Stage (Canvas) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[680px]">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Three moments VR transforms{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                a private session.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="divide-y divide-site-border border-y border-site-border lg:col-span-6">
              {clinicFlows.map((flow, idx) => {
                const isActive = idx === activeFlowIdx;
                return (
                  <div key={flow.id} className="py-5 sm:py-6">
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveFlowIdx(idx)}
                      className="group flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-[12px] font-semibold tabular-nums transition-colors ${
                            isActive ? 'text-site-primary' : 'text-site-ink-subtle'
                          }`}
                        >
                          {flow.index}
                        </span>
                        <h3
                          className={`font-display text-[clamp(1.35rem,2vw,1.75rem)] font-semibold tracking-[-0.024em] transition-colors ${
                            isActive
                              ? 'text-site-primary'
                              : 'text-site-ink group-hover:text-site-primary'
                          }`}
                        >
                          {flow.tabLabel}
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
                              {flow.summary}
                            </p>
                            <ul className="mt-4 space-y-2">
                              {flow.highlights.map((item) => (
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
                              {flow.modules.map((mod) => (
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
                {clinicFlows.map((flow, idx) => {
                  const isActive = idx === activeFlowIdx;
                  return (
                    <div
                      key={flow.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 h-full w-full transition-opacity duration-500 ease-out ${
                        isActive
                          ? 'z-10 opacity-100'
                          : 'pointer-events-none z-0 opacity-0'
                      }`}
                    >
                      <EditorialImage
                        src={flow.image}
                        alt={flow.imageAlt}
                        fallbackTitle={flow.tabLabel}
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
                    {activeFlow.index}
                  </span>
                  <span aria-hidden="true" className="text-site-ink-subtle">
                    ·
                  </span>
                  <span>{activeFlow.settingBadge}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Inside Your Clinic Kit (Lilac Surface — Top-Aligned, Clean Space) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[700px]">
            <h2 className="font-display text-[clamp(2rem,3.4vw,2.95rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              A full VR therapy studio,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                on one side table.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <div className="flex items-center justify-center py-2">
                <img
                  src={cutoutPrivatePractice}
                  alt="Indian female client seated in a single armchair wearing a matte-white VR headset and wireless controllers beside a therapist holding a live VR control tablet on a round woven mat"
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
                    76%
                  </p>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white/70">
                    Garcia-Palacios · Cyberpsychology
                  </span>
                </div>
                <p className="mt-3 text-[14.5px] leading-[1.58] text-white/88">
                  of patients choose VR exposure over traditional in-vivo confrontation when offered a direct choice.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="divide-y divide-site-border border-y border-site-border">
                {kitComponents.map((item) => (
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

      {/* Band 5: From Live Demo to First Session — 4-Step Connected Timeline (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end lg:gap-8">
            <h2 className="lg:col-span-7 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              From live demo to first session,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                in week one.
              </em>
            </h2>
            <div className="lg:col-span-5 lg:border-l lg:border-site-border-strong/70 lg:pl-7 lg:pb-1">
              <p className="max-w-[40ch] text-[15px] leading-[1.6] text-site-ink-2">
                No technical background required. We handle setup, onboarding, and ongoing VR module updates.
              </p>
            </div>
          </div>

          <div className="relative mt-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 right-6 top-[19px] hidden h-[2px] bg-site-border-strong/80 lg:block"
            />

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
              {onboardingSteps.map((stage) => (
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

      {/* Band 6: Private Practice FAQ (Cobalt-Active Invert, All Closed on Load) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                Private practice{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  questions.
                </em>
              </h2>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-[1.62] text-site-ink-2">
                Direct answers on slot timing, room setup, glasses comfort, and hygiene between patients.
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-7">
              {clinicFaqs.map((faq) => {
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
            'Private Practice VR Demo',
            'Psychiatrist / Clinical Psychologist'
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


/* ============================================================================
   3. FOR CORPORATE WELLNESS PAGE (7-BAND WORKPLACE BUYER STORY)
   ============================================================================ */
export function CorporateWellnessPage({
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: DedicatedPageProps) {
  const [activeFormatIdx, setActiveFormatIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const readinessSpecs = [
    { label: 'Space Needed', value: 'Any Quiet Room' },
    { label: 'Session Length', value: '15–20 Min Resets' },
    { label: 'Privacy', value: 'Zero HR Tracking' },
    { label: 'Deeper Care', value: 'Private Clinic Referral' },
  ];

  const campusFormats = [
    {
      id: 'half-day-camp',
      index: '01',
      tabLabel: 'Half-Day Decompression Camp',
      settingBadge: 'Wellness Weeks & Offsites',
      headline: 'Turn any quiet meeting room into a calm recovery lounge.',
      summary:
        'Give engineering, ops, and leadership teams quick 15 to 20 minute guided VR breath resets they genuinely finish and appreciate.',
      image: whoCorporateVrImg,
      imageAlt:
        'Modern Indian office wellness room with an employee in a standalone wireless VR headset guided by a facilitator',
      highlights: [
        'Fast rotating slots designed for busy office calendars',
        'Standalone wireless kits with zero office IT or Wi-Fi work',
        '2-minute silicone cushion sanitization between every session',
      ],
      modules: [
        { id: 'stress', label: 'Stress & Tension' },
        { id: 'relaxation', label: 'Sleep & Relaxation' },
        { id: 'anxiety', label: 'Anxiety' },
      ],
    },
    {
      id: 'monthly-resilience',
      index: '02',
      tabLabel: 'Monthly Resilience Days',
      settingBadge: 'Recurring Burnout Prevention',
      headline: 'Consistent on-site resets that beat unused apps.',
      summary:
        'Replace passive webinars with monthly psychologist-facilitated VR stress recovery days that build real participation without stigma.',
      image: envStressCedarImg,
      imageAlt: 'Calm sunlit mountain cedar clearing VR relaxation space',
      highlights: [
        'High repeat attendance across high-pressure business teams',
        'Aggregate attendance summary only, zero personal data shared',
        'Optional confidential referral path for employees needing clinical care',
      ],
      modules: [
        { id: 'stress', label: 'Stress & Tension' },
        { id: 'adhd', label: 'ADHD' },
        { id: 'relaxation', label: 'Sleep & Relaxation' },
      ],
    },
    {
      id: 'leadership-reset',
      index: '03',
      tabLabel: 'Leadership Reset Workshops',
      settingBadge: 'Small-Group Executive Sessions',
      headline: 'Quiet, private decompression for decision-makers.',
      summary:
        'Combine immersive breath-paced VR relaxation with grounded focus coaching inside your boardroom or private executive lounge.',
      image: FAQ_CONSULTATION_IMAGE,
      imageAlt:
        'Facilitator guiding a quiet seated VR grounding session inside a serene room',
      highlights: [
        'Discreet 1-on-1 or small-group scheduling',
        'Practical stress down-regulation without clinical stigma',
        'No external software installs or personal accounts required',
      ],
      modules: [
        { id: 'stress', label: 'Stress & Tension' },
        { id: 'anxiety', label: 'Anxiety' },
        { id: 'relaxation', label: 'Sleep & Relaxation' },
      ],
    },
  ];

  const workplaceKit = [
    {
      index: '01',
      title: 'Standalone Wireless Headsets',
      detail: 'Zero laptops, floor sensors, or tangled wires. Sets up inside any quiet room.',
    },
    {
      index: '02',
      title: 'Psychologist-Led Facilitation',
      detail: 'Trained professionals guide comfort, breathing, and pacing throughout the day.',
    },
    {
      index: '03',
      title: '2-Min Hygiene Turnaround',
      detail: 'Wipe-clean medical silicone cushions sanitize smoothly between employees.',
    },
    {
      index: '04',
      title: 'Private Clinic Referral Path',
      detail: 'Confidential connection to partner clinics for anyone seeking deeper care.',
    },
  ];

  const launchSteps = [
    {
      step: '01',
      timing: 'Day 1',
      title: 'HR & Wellness Briefing',
      detail: 'Align on team size, stress goals, and privacy requirements in a quick call.',
    },
    {
      step: '02',
      timing: 'Week 1',
      title: 'Format & Room Plan',
      detail: 'Pick a half-day camp, monthly cadence, or leadership workshop for your campus.',
    },
    {
      step: '03',
      timing: 'Launch',
      title: 'On-Site Guided Sessions',
      detail: 'Our team arrives with sanitized wireless kits and runs every slot smoothly.',
    },
    {
      step: '04',
      timing: 'Ongoing',
      title: 'Aggregate Summary & Care Path',
      detail: 'Receive anonymous attendance counts while deeper needs stay strictly private.',
    },
  ];

  const corporateFaqs = [
    {
      id: 'employee-privacy',
      question: 'Does HR receive individual employee stress or session data?',
      answer:
        'No. HR receives only aggregate participation counts. No individual health scores, notes, or personal details are collected or shared.',
    },
    {
      id: 'office-it',
      question: 'Do we need office Wi-Fi access, IT approval, or room changes?',
      answer:
        'No. Our standalone wireless kits operate completely independently inside any quiet meeting room or wellness space.',
    },
    {
      id: 'employee-hygiene',
      question: 'How is hygiene managed between back-to-back employee slots?',
      answer:
        'Every headset uses wipe-clean, non-porous silicone cushions sanitized with clinical disinfectant wipes in roughly two minutes between participants.',
    },
    {
      id: 'deeper-support',
      question: 'What if an employee asks for deeper mental health support?',
      answer:
        'SattvikMinds does not run direct corporate counselling. Instead, we privately connect them with a nearby partner clinic offering care.',
    },
  ];

  const otherCareSettings: { label: string; route: PageRoute }[] = [
    { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
    { label: 'Private Practices', route: 'private-practices' },
    { label: 'Rehab Centers', route: 'rehab-centers' },
  ];

  const activeFormat = campusFormats[activeFormatIdx] ?? campusFormats[0];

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
          <span className="text-site-ink">Corporate Wellness</span>
        </nav>
      </div>

      {/* Band 1: Full-Bleed Cinema Hero */}
      <div className="w-full">
        <div className="relative flex min-h-[72svh] sm:min-h-[76svh] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-900 sm:rounded-[32px]">
          <EditorialImage
            src={whoCorporateVrImg}
            alt="Modern Indian office wellness room with an employee using a standalone wireless VR headset alongside a facilitator"
            fallbackTitle="Corporate Wellness VR Programmes"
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
              <span className="text-site-primary">For Corporate Wellness</span>
              <span aria-hidden="true" className="text-site-ink-subtle">
                ·
              </span>
              <span>HR &amp; Workplace Teams</span>
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="max-w-[760px]">
              <h1 className="font-display text-[clamp(2.35rem,5.4vw,4.25rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-white text-balance">
                Wellness sessions employees
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-accent-spark">
                  actually attend.
                </em>
              </h1>

              <p className="mt-4 max-w-[52ch] text-[15.5px] leading-[1.6] text-white/86 sm:text-[17px]">
                Replace ignored apps with psychologist-facilitated VR decompression in any quiet office room, with strict employee privacy.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction(
                      'partnership',
                      'Corporate Wellness VR Programme',
                      'Corporate HR / Wellness Lead'
                    )
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
                >
                  <span>Request a corporate briefing</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-white/30 bg-black/42 px-5 py-3 text-[14px] font-medium leading-none text-white backdrop-blur-md transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <span>About SattvikMinds</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Band 2: Workplace Readiness Strip + Centered Partner Logos (Warm Ivory) */}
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
              Three ways to run{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                SattvikMinds on campus.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="divide-y divide-site-border border-y border-site-border lg:col-span-6">
              {campusFormats.map((format, idx) => {
                const isActive = idx === activeFormatIdx;
                return (
                  <div key={format.id} className="py-5 sm:py-6">
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveFormatIdx(idx)}
                      className="group flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-[12px] font-semibold tabular-nums transition-colors ${
                            isActive ? 'text-site-primary' : 'text-site-ink-subtle'
                          }`}
                        >
                          {format.index}
                        </span>
                        <h3
                          className={`font-display text-[clamp(1.3rem,1.9vw,1.65rem)] font-semibold tracking-[-0.024em] transition-colors ${
                            isActive
                              ? 'text-site-primary'
                              : 'text-site-ink group-hover:text-site-primary'
                          }`}
                        >
                          {format.tabLabel}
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
                              {format.summary}
                            </p>
                            <ul className="mt-4 space-y-2">
                              {format.highlights.map((item) => (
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
                              {format.modules.map((mod) => (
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
                {campusFormats.map((format, idx) => {
                  const isActive = idx === activeFormatIdx;
                  return (
                    <div
                      key={format.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 h-full w-full transition-opacity duration-500 ease-out ${
                        isActive
                          ? 'z-10 opacity-100'
                          : 'pointer-events-none z-0 opacity-0'
                      }`}
                    >
                      <EditorialImage
                        src={format.image}
                        alt={format.imageAlt}
                        fallbackTitle={format.tabLabel}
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
                    {activeFormat.index}
                  </span>
                  <span aria-hidden="true" className="text-site-ink-subtle">
                    ·
                  </span>
                  <span>{activeFormat.settingBadge}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Turnkey Workplace Kit (Lilac Surface — Top-Aligned, Clean Space) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[700px]">
            <h2 className="font-display text-[clamp(2rem,3.4vw,2.95rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              A calm decompression lounge,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                with zero office IT.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <div className="flex items-center justify-center py-2">
                <img
                  src={cutoutCorporateWellness}
                  alt="Indian corporate professional relaxing in a swivel chair wearing a matte-white VR headset and wireless controllers beside a wellness facilitator holding a tablet with a coastal relaxation preview on a round mat"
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
                    ~30%
                  </p>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white/70">
                    Stanford Medicine
                  </span>
                </div>
                <p className="mt-3 text-[14.5px] leading-[1.58] text-white/88">
                  reduction in acute stress and state anxiety scores using guided VR relaxation interventions.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="divide-y divide-site-border border-y border-site-border">
                {workplaceKit.map((item) => (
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
              From briefing to campus launch,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                effortlessly handled.
              </em>
            </h2>
            <div className="lg:col-span-5 lg:border-l lg:border-site-border-strong/70 lg:pl-7 lg:pb-1">
              <p className="max-w-[40ch] text-[15px] leading-[1.6] text-site-ink-2">
                Our psychologists and facilitators manage hardware, room setup, hygiene, and scheduling end to end.
              </p>
            </div>
          </div>

          <div className="relative mt-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 right-6 top-[19px] hidden h-[2px] bg-site-border-strong/80 lg:block"
            />

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
              {launchSteps.map((stage) => (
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

      {/* Band 6: Corporate Wellness FAQ (Cobalt-Active Invert, All Closed on Load) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                HR &amp; workplace{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  questions.
                </em>
              </h2>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-[1.62] text-site-ink-2">
                Direct answers on employee privacy, office IT setup, hygiene, and private clinic referrals.
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-7">
              {corporateFaqs.map((faq) => {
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
        buttonLabel="Request a corporate briefing"
        onAction={() =>
          onSelectContactAction(
            'partnership',
            'Corporate Wellness VR Programme',
            'Corporate HR / Wellness Lead'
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
