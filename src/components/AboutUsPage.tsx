import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { ABOUT_FOUNDER_STUDIO_IMAGE } from '../data/pagesData';
import cutoutAboutPrinciples from '../assets/images/cutout_about_principles.jpg';
import {
  AIC_GGSIPU_LOGO_IMAGE,
  AUDIENCE_CLINICIANS_IMAGE,
  BRAND_DETAILS,
  CLINIC_STEP_REVIEW_IMAGE,
  FOUNDER_NOTE,
  RHOPE_LOGO_IMAGE,
  SESSION_STEP_IMMERSION_IMAGE,
  VIMHANS_LOGO_IMAGE,
  WBC_LOGO_IMAGE,
  WHO_HOSPITAL_DEPARTMENT_IMAGE,
  WHO_PRIVATE_CLINIC_IMAGE,
} from '../data/sattvikData';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import { EditorialImage } from './EditorialMedia';
import { EditorialClosingCtaCard } from './ProductPages';
import type { PageRoute } from './SiteChrome';

interface AboutUsPageProps {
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

const CARE_SETTING_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
  { label: 'Private Practices', route: 'private-practices' },
  { label: 'Rehab Centers', route: 'rehab-centers' },
  { label: 'Corporate Wellness', route: 'corporate-wellness' },
];

const JOURNEY_TIMELINE = [
  {
    year: '2022',
    phase: 'Clinical Origin',
    milestone: 'Spotted the care gap during clinical practice and began shaping the idea.',
  },
  {
    year: '2023',
    phase: 'Foundation',
    milestone: 'SattvikMinds founded in New Delhi.',
  },
  {
    year: '2024',
    phase: 'Clinical Co-Design',
    milestone: 'Refined alongside psychiatrists and psychologists.',
  },
  {
    year: '2025',
    phase: 'Standalone Kit',
    milestone: 'Wireless hardware, hygiene SOPs, and team onboarding.',
  },
  {
    year: '2026',
    phase: 'Growing Access',
    milestone: 'Expanding VR environments across care settings in India.',
  },
];

const CRAFT_GALLERY = [
  {
    colSpan: 'lg:col-span-6',
    image: WHO_PRIVATE_CLINIC_IMAGE,
    alt: 'Clinician guiding a patient with a standalone VR headset inside a private consultation room',
    title: 'Clinical room fit',
    caption: 'Designed to sit naturally inside everyday consultation rooms.',
    imagePosition: 'object-center',
  },
  {
    colSpan: 'lg:col-span-3',
    image: SESSION_STEP_IMMERSION_IMAGE,
    alt: 'Patient wearing a standalone wireless VR headset during a guided exposure session',
    title: 'Guided exposure',
    caption: 'Step-by-step trigger practice with a clinician beside the patient.',
    imagePosition: 'object-center',
  },
  {
    colSpan: 'lg:col-span-3',
    image: WHO_HOSPITAL_DEPARTMENT_IMAGE,
    alt: 'Hospital psychiatry department clinicians reviewing VR therapy setup together',
    title: 'Hospital collaboration',
    caption: 'Shaped with ongoing feedback from practising psychiatry teams.',
    imagePosition: 'object-[center_20%]',
  },
];

const INDIA_PILLARS = [
  {
    index: '01',
    title: 'Real-World Contexts',
    detail:
      'Environments grounded in familiar streets, crowds, homes, and everyday social settings that patients immediately recognize.',
  },
  {
    index: '02',
    title: 'Standalone Wireless Fit',
    detail:
      'No gaming PCs, tangled cables, or room renovations. Fits on any clinic side table and sanitizes quickly between sessions.',
  },
  {
    index: '03',
    title: 'Built for Every Care Setting',
    detail:
      'Works across hospital psychiatry wings, private consultation rooms, rehab centers, and corporate wellness spaces alike.',
  },
];

const DESIGN_PRINCIPLES = [
  {
    index: '01',
    title: 'Clinicians Always Hold the Wheel',
    detail:
      'Technology never diagnoses or replaces human care. Every level step, pause, and debrief stays in the clinician’s hands.',
  },
  {
    index: '02',
    title: 'Graded Step-by-Step Pacing',
    detail:
      'Every environment is structured in controlled intensity tiers with a one-tap relaxation space whenever a patient needs to reset.',
  },
  {
    index: '03',
    title: 'Grounded in Established Protocols',
    detail:
      'Built around proven clinical methods including VRET, CBT, ERP, CET, and guided down-regulation.',
  },
  {
    index: '04',
    title: 'Dignity and Privacy First',
    detail:
      'Calm, non-stigmatizing experiences designed to lower patient hesitation and respect clinical confidentiality.',
  },
];

const CO_DESIGN_TRACKS = [
  {
    index: '01',
    title: 'New VR Scenarios',
    detail: 'Propose condition-specific triggers grounded in your daily caseload.',
  },
  {
    index: '02',
    title: 'Hospital & Clinic Pilots',
    detail: 'Evaluate workflow fit with your clinical team on real schedules.',
  },
  {
    index: '03',
    title: 'Clinical & Academic Studies',
    detail: 'Collaborate on structured, real-world outcome documentation.',
  },
];

const COLLABORATORS = [
  {
    name: 'World Brain Centre Hospital',
    logo: WBC_LOGO_IMAGE,
    alt: 'World Brain Centre Hospital logo',
    logoClass: 'h-8 sm:h-9',
  },
  {
    name: 'VIMHANS',
    logo: VIMHANS_LOGO_IMAGE,
    alt: 'VIMHANS official logo',
    logoClass: 'h-8 sm:h-9',
  },
  {
    name: 'RHOPE Royal House of Psychiatry',
    logo: RHOPE_LOGO_IMAGE,
    alt: 'RHOPE Royal House of Psychiatry logo',
    logoClass: 'h-7 sm:h-8',
  },
  {
    name: 'Atal Incubation Centre — GGSIPU',
    logo: AIC_GGSIPU_LOGO_IMAGE,
    alt: 'Atal Incubation Centre GGSIPU official logo',
    logoClass: 'h-8 sm:h-9',
  },
];

export function AboutUsPage({
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: AboutUsPageProps) {
  const companyFacts = [
    {
      label: 'Founded',
      value: `${BRAND_DETAILS.foundedYear} (R&D since ${BRAND_DETAILS.rdStarted})`,
    },
    { label: 'Headquarters', value: BRAND_DETAILS.location },
    { label: 'Founder', value: BRAND_DETAILS.founder },
    { label: 'Focus', value: 'Clinician-Led VR Therapy' },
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
          <span className="text-site-ink">About Us</span>
        </nav>
      </div>

      {/* Band 1: Full-Bleed Cinema Hero */}
      <div className="w-full">
        <div className="relative flex min-h-[70svh] sm:min-h-[74svh] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-900 sm:rounded-[32px]">
          <EditorialImage
            src={ABOUT_FOUNDER_STUDIO_IMAGE}
            alt="Practising psychologist founder collaborating with designers and a standalone VR headset in New Delhi"
            fallbackTitle="SattvikMinds Team"
            priority
            className="absolute inset-0 h-full w-full object-cover object-[76%_16%] sm:object-[80%_18%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/86 via-black/40 to-black/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-[820px] bg-gradient-to-r from-black/72 via-black/30 to-transparent"
          />

          <div className="relative z-10 p-5 sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/92 px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.02em] text-site-ink backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
              />
              <span className="text-site-primary">About SattvikMinds</span>
              <span aria-hidden="true" className="text-site-ink-subtle">
                ·
              </span>
              <span>
                Founded {BRAND_DETAILS.foundedYear} · {BRAND_DETAILS.location}
              </span>
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="max-w-[760px]">
              <h1 className="font-display text-[clamp(2.3rem,5.2vw,4.15rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-white text-balance">
                Started inside clinical practice.
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-accent-spark">
                  Shaped alongside hospitals.
                </em>
              </h1>

              <p className="mt-4 max-w-[52ch] text-[15.5px] leading-[1.6] text-white/86 sm:text-[17px]">
                Built in New Delhi to bring practical, clinician-led VR Therapy into everyday hospitals, clinics, rehab centers, and workplaces.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectContactAction(
                      'partnership',
                      'About Us: Partnership Inquiry'
                    )
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
                >
                  <span>Partner with us</span>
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

      {/* Band 2: Company Facts Strip (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-10 sm:rounded-[32px] sm:py-12">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 border-y border-site-border py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-site-border">
            {companyFacts.map((fact) => (
              <div
                key={fact.label}
                className="lg:px-8 first:lg:pl-0 last:lg:pr-0"
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
                  {fact.label}
                </p>
                <p className="mt-2 font-display text-[18px] font-semibold leading-snug tracking-[-0.02em] text-site-ink tabular-nums">
                  {fact.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: The Founder's Story (Canvas — 12-Col Photo-Rich Split) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left 7 Cols: Founder's Story, Quote & Signature */}
            <div className="lg:col-span-7">
              <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                Why I started{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  SattvikMinds.
                </em>
              </h2>

              <blockquote className="mt-7 border-l-2 border-site-primary pl-6 font-editorial text-[clamp(1.35rem,2.3vw,1.85rem)] font-medium italic leading-[1.35] text-site-ink">
                “People don’t avoid mental health support because they don’t want to get better. They avoid it because getting help still feels awkward, expensive, or hard to connect with.”
              </blockquote>

              <div className="mt-6 max-w-[60ch] space-y-4 text-[15.5px] leading-[1.7] text-site-ink-2">
                <p>
                  Across India, I saw too many people quietly carrying anxiety, fear, and stubborn habits alone. Even when someone finally found the courage to sit down and talk, trying to fight a fear or a craving purely inside their own head often felt exhausting.
                </p>
                <p>
                  That frustration pushed me to start building in 2022, and it became SattvikMinds in 2023. With virtual reality, patients no longer have to just imagine their triggers. Inside a safe, guided space, they can face them step by step with a qualified clinician right beside them.
                </p>
                <p>
                  What began as a personal conviction now guides every room we enter: making care easier to trust, easier to reach, and genuinely helpful, so people can rebuild confidence and return to a calmer everyday life.
                </p>
              </div>

              <div className="mt-8 border-t border-site-border pt-5">
                <p className="font-display text-[17px] font-semibold text-site-ink">
                  {FOUNDER_NOTE.signatureName}
                </p>
                <p className="text-[13.5px] text-site-ink-muted">
                  {FOUNDER_NOTE.signatureRole}
                </p>
              </div>
            </div>

            {/* Right 5 Cols: Stacked Editorial Clinical Photos */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[22px] border border-site-border bg-site-surface shadow-[0_18px_44px_-28px_rgba(17,24,74,0.2)]">
                <EditorialImage
                  src={AUDIENCE_CLINICIANS_IMAGE}
                  alt="Clinicians collaborating inside a hospital psychiatry department with standalone VR hardware"
                  fallbackTitle="Hospital Clinical Roots"
                  className="h-full w-full object-cover object-[center_28%]"
                />
              </div>

              <div className="aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-site-border bg-site-surface shadow-[0_18px_44px_-28px_rgba(17,24,74,0.18)]">
                <EditorialImage
                  src={CLINIC_STEP_REVIEW_IMAGE}
                  alt="Clinician and patient reviewing VR session progress together on a tablet"
                  fallbackTitle="Clinician-Led Care"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Mission & Vision Contrast Plates (Lilac Surface) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
            <article className="flex flex-col justify-between rounded-[26px] border border-site-border bg-white p-7 shadow-[0_14px_36px_-26px_rgba(17,24,74,0.14)] sm:p-9">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-site-primary">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
                  />
                  <span>Our mission</span>
                </p>
                <h2 className="mt-4 font-display text-[clamp(1.45rem,2.2vw,1.9rem)] font-semibold leading-[1.24] tracking-[-0.022em] text-site-ink text-balance">
                  Make trusted mental healthcare easier to reach and more effective.
                </h2>
              </div>
              <p className="mt-5 border-t border-site-border pt-4 text-[14.5px] leading-[1.64] text-site-ink-2">
                Too many people across India endure anxiety, fear, and tough habits in silence because help feels distant or intimidating. By uniting virtual reality with proven therapy and trained clinicians, we make support easier to trust, easier to access, and built for real recovery.
              </p>
            </article>

            <article
              data-header-dark="true"
              className="flex flex-col justify-between rounded-[26px] bg-[#192682] p-7 text-white shadow-[0_22px_50px_-28px_rgba(17,24,74,0.45)] sm:p-9"
            >
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-site-accent-spark">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-site-accent-spark"
                  />
                  <span>Our vision</span>
                </p>
                <h2 className="mt-4 font-display text-[clamp(1.45rem,2.2vw,1.9rem)] font-semibold leading-[1.24] tracking-[-0.022em] text-white text-balance">
                  Making mental health support in India feel as natural as visiting a family doctor.
                </h2>
              </div>
              <p className="mt-5 border-t border-white/15 pt-4 text-[14.5px] leading-[1.64] text-white/84">
                We are working toward a future where no one carries their struggles in silence, and every person across the country has a safe, affordable, judgment-free path to feel better.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Band 5: Asymmetric 3-Photo Editorial Mosaic (Canvas) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-7">
              <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                Inside the{' '}
                <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                  craft.
                </em>
              </h2>
            </div>
            <p className="text-[15.5px] leading-[1.6] text-site-ink-2 lg:col-span-5 lg:text-right">
              Built for real therapy rooms, not tech demos.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {CRAFT_GALLERY.map((item) => (
              <figure key={item.title} className={`${item.colSpan} flex flex-col`}>
                <div className="h-[260px] w-full overflow-hidden rounded-[24px] border border-site-border bg-site-surface shadow-[0_18px_44px_-28px_rgba(17,24,74,0.18)] sm:h-[300px] lg:h-[360px]">
                  <EditorialImage
                    src={item.image}
                    alt={item.alt}
                    fallbackTitle={item.title}
                    className={`h-full w-full object-cover ${item.imagePosition}`}
                  />
                </div>
                <figcaption className="mt-4">
                  <h3 className="font-display text-[17.5px] font-semibold leading-[1.24] tracking-[-0.016em] text-site-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[14px] leading-[1.55] text-site-ink-2">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Band 6: Built for Indian Clinics, Not Imported (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end lg:gap-8">
            <h2 className="lg:col-span-7 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Built for real clinics,{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                not showcase labs.
              </em>
            </h2>
            <p className="lg:col-span-5 max-w-[46ch] text-[15.5px] leading-[1.65] text-site-ink-2">
              Most VR tools assume dedicated lab rooms, heavy PCs, and complex setups. SattvikMinds is engineered from day one for how everyday clinical care actually works.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {INDIA_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="flex flex-col rounded-[24px] border border-site-border bg-white p-7 shadow-[0_14px_36px_-26px_rgba(17,24,74,0.14)] sm:p-8"
              >
                <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-site-primary tabular-nums">
                  {pillar.index}
                </span>
                <h3 className="mt-4 font-display text-[19.5px] font-semibold leading-[1.24] tracking-[-0.02em] text-site-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.62] text-site-ink-2">
                  {pillar.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Band 7: Principles That Guide Every Room (Canvas — Top-Aligned Photo + Hairline Rows) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[700px]">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Principles that guide{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                every environment we build.
              </em>
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:sticky lg:top-24 lg:col-span-5">
              <div className="flex items-center justify-center py-2">
                <img
                  src={cutoutAboutPrinciples}
                  alt="Indian female clinical psychologist holding a wireless tablet with live VR dashboard UI beside a light-oak side table displaying a matte-white VR headset and both matching wireless controllers on a round floor mat"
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
            </div>

            <div className="lg:col-span-7">
              <div className="divide-y divide-site-border border-y border-site-border">
                {DESIGN_PRINCIPLES.map((item) => (
                  <div
                    key={item.index}
                    className="flex items-start gap-4 py-4.5 sm:gap-5 sm:py-5"
                  >
                    <span className="mt-0.5 font-mono text-[12px] font-semibold tracking-[0.06em] text-site-primary tabular-nums">
                      {item.index}
                    </span>
                    <div>
                      <h3 className="font-display text-[18.5px] font-semibold leading-[1.25] tracking-[-0.018em] text-site-ink sm:text-[20px]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 max-w-[54ch] text-[14.5px] leading-[1.6] text-site-ink-2">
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

      {/* Band 8: Our Journey 2022–2026 + Clinical Collaborators */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="max-w-[680px]">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
              Our journey{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                from 2022 to today.
              </em>
            </h2>
          </div>

          <div className="relative mt-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 right-6 top-1/2 hidden h-[1px] -translate-y-1/2 bg-site-border lg:block"
            />

            <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {JOURNEY_TIMELINE.map((item, idx) => {
                const isCurrent = idx === JOURNEY_TIMELINE.length - 1;
                return (
                  <article
                    key={item.year}
                    data-header-dark={isCurrent ? 'true' : undefined}
                    className={`flex flex-col justify-between rounded-[22px] p-5 transition-colors sm:p-6 ${
                      isCurrent
                        ? 'bg-[#192682] text-white shadow-[0_20px_44px_-24px_rgba(17,24,74,0.45)]'
                        : 'border border-site-border bg-[#FAF7F0]/80 text-site-ink hover:border-site-primary/35 hover:bg-white'
                    }`}
                  >
                    <div>
                      <p
                        className={`font-display text-[clamp(2rem,3vw,2.65rem)] font-semibold leading-none tracking-[-0.035em] tabular-nums ${
                          isCurrent ? 'text-site-accent-spark' : 'text-site-primary'
                        }`}
                      >
                        {item.year}
                      </p>
                    </div>

                    <div
                      className={`mt-5 border-t pt-4 ${
                        isCurrent ? 'border-white/15' : 'border-site-border'
                      }`}
                    >
                      <h3
                        className={`font-display text-[17.5px] font-semibold leading-[1.24] tracking-[-0.016em] ${
                          isCurrent ? 'text-white' : 'text-site-ink'
                        }`}
                      >
                        {item.phase}
                      </h3>
                      <p
                        className={`mt-1.5 text-[13.5px] leading-[1.56] ${
                          isCurrent ? 'text-white/80' : 'text-site-ink-2'
                        }`}
                      >
                        {item.milestone}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Collaborators Row */}
          <div className="mt-16 border-t border-site-border pt-12">
            <p className="text-center font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
              Trusted by &amp; Seen in
            </p>

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {COLLABORATORS.map((partner) => (
                <article
                  key={partner.name}
                  className="flex flex-col justify-between rounded-[22px] border border-site-border bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.14)] sm:p-7"
                >
                  <img
                    src={partner.logo}
                    alt={partner.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`${partner.logoClass} w-auto self-start object-contain`}
                  />
                  <div className="mt-6 border-t border-site-border pt-4">
                    <h3 className="font-display text-[17px] font-semibold text-site-ink">
                      {partner.name}
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 9: Co-Design & Clinical Research Callout (Warm Ivory + Architectural White Card) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="rounded-[28px] border border-site-border bg-white p-7 shadow-[0_18px_46px_-30px_rgba(17,24,74,0.16)] sm:p-10 lg:p-14">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="lg:col-span-7">
                <p className="inline-flex items-center gap-2 font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-site-primary">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
                  />
                  <span>Clinical collaboration</span>
                </p>
                <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
                  Co-design what clinical VR{' '}
                  <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                    builds next.
                  </em>
                </h2>
                <p className="mt-4 max-w-[56ch] text-[15.5px] leading-[1.65] text-site-ink-2">
                  We partner with psychiatrists, psychologists, researchers, and department heads to shape new environments, evaluate real clinic workflows, and document practical outcomes.
                </p>
                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectContactAction(
                        'partnership',
                        'About Us: Clinical Co-Design & Research Collaboration'
                      )
                    }
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(17,24,74,0.22)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
                  >
                    <span>Propose a collaboration</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="divide-y divide-site-border border-y border-site-border">
                  {CO_DESIGN_TRACKS.map((track) => (
                    <div
                      key={track.index}
                      className="flex items-start gap-4 py-5"
                    >
                      <span className="mt-0.5 font-mono text-[12px] font-semibold tracking-[0.06em] text-site-primary tabular-nums">
                        {track.index}
                      </span>
                      <div>
                        <h3 className="font-display text-[17.5px] font-semibold leading-[1.24] tracking-[-0.016em] text-site-ink">
                          {track.title}
                        </h3>
                        <p className="mt-1 text-[14px] leading-[1.58] text-site-ink-2">
                          {track.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 10: Locked Serenity-Style Woven Linen Cobalt Closing CTA Card */}
      <div className="w-full">
        <EditorialClosingCtaCard
          buttonLabel="Partner with us"
          onAction={() =>
            onSelectContactAction(
              'partnership',
              'About Us: Partnership Inquiry'
            )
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
