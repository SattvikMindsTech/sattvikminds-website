import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowUp,
  Check,
  Copy,
  Instagram,
  Linkedin,
  X,
  Youtube,
} from 'lucide-react';
import { BRAND_DETAILS, CRISIS_HELPLINE } from '../../data/sattvikData';
import { useUxExperience } from '../../context/UxExperienceContext';
import type { PageRoute } from '../SiteChrome';

export interface Footer4ColProps {
  onNavigate?: (
    route: PageRoute,
    options?: {
      vrArea?: string | null;
      sectionId?: string | null;
      specialtyId?: string | null;
    }
  ) => void;
  onRequestVrDemo?: () => void;
}

type LegalNoticeKind = 'privacy' | 'terms' | null;

const SOLUTION_LINKS: { text: string; route: PageRoute }[] = [
  { text: 'Healthcare Facilities', route: 'healthcare-facilities' },
  { text: 'Private Practices', route: 'private-practices' },
  { text: 'Corporate Wellness', route: 'corporate-wellness' },
  { text: 'Rehab Centers', route: 'rehab-centers' },
];

const EXPLORE_LINKS: { text: string; route: PageRoute; sectionId?: string }[] = [
  { text: 'VR Therapy Modules', route: 'home', sectionId: 'environments-preview' },
  { text: 'The Challenge', route: 'challenge' },
  { text: 'About Us', route: 'about' },
  { text: 'Insights', route: 'blogs' },
];

const SOCIAL_ITEMS = [
  {
    href: 'https://www.instagram.com/sattvikminds',
    label: 'Instagram',
    icon: <Instagram className="h-4 w-4" strokeWidth={1.75} />,
  },
  {
    href: 'https://www.linkedin.com/company/sattvikminds',
    label: 'LinkedIn',
    icon: <Linkedin className="h-4 w-4" strokeWidth={1.75} />,
  },
  {
    href: 'https://www.youtube.com/@sattvikminds',
    label: 'YouTube',
    icon: <Youtube className="h-4 w-4" strokeWidth={1.75} />,
  },
  {
    href: 'https://x.com/sattvikminds',
    label: 'X (Twitter)',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export default function Footer4Col({
  onNavigate,
  onRequestVrDemo,
}: Footer4ColProps) {
  const { copyWithToast } = useUxExperience();
  const prefersReducedMotion = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const [activeNotice, setActiveNotice] = useState<LegalNoticeKind>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'center 72%'],
  });

  const smoothReveal = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 30,
    mass: 0.3,
    restDelta: 0.001,
  });

  const footerContentY = useTransform(smoothReveal, [0, 1], [44, 0]);
  const footerContentScale = useTransform(smoothReveal, [0, 1], [0.96, 1]);
  const footerContentOpacity = useTransform(
    smoothReveal,
    [0, 0.55, 1],
    [0.45, 0.9, 1]
  );

  useEffect(() => {
    if (!activeNotice) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveNotice(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeNotice]);

  const handleNavigate = (
    route: PageRoute,
    options?: { vrArea?: string | null; sectionId?: string | null }
  ) => {
    if (onNavigate) {
      onNavigate(route, options);
      return;
    }
    const nextPath =
      route === 'home'
        ? '/'
        : route === 'blogs'
          ? '/insights'
          : `/${route}`;
    window.history.pushState({}, '', nextPath);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const handleOpenDemoForm = () => {
    if (onRequestVrDemo) {
      onRequestVrDemo();
      return;
    }
    handleNavigate('contact');
  };

  const handleScrollToTop = () => {
    if (document.documentElement.classList.contains('lenis-smooth')) {
      window.dispatchEvent(
        new CustomEvent('sattvik:scroll-to', {
          detail: { target: 0, offset: 0, duration: 1.05 },
        })
      );
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCopyEmail = () => {
    copyWithToast(BRAND_DETAILS.email, 'Email copied');
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <>
      <div className="bg-[#EDF1F6] px-2.5 pb-2.5 pt-0 sm:px-3 sm:pb-3">
        <footer
          ref={footerRef}
          data-header-dark="true"
          className="relative overflow-hidden rounded-[24px] bg-site-dark-deep text-white sm:rounded-[32px]"
        >
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  y: footerContentY,
                  scale: footerContentScale,
                  opacity: footerContentOpacity,
                  willChange: 'transform, opacity',
                }
          }
          className="mx-auto flex max-w-[1260px] flex-col gap-10 px-5 pt-10 pb-8 sm:gap-12 sm:px-8 sm:pt-14 sm:pb-10 lg:px-10"
        >
          {/* ================================================================
              1. CLEAN TOP ROW — BRAND LEFT + 3 STRUCTURED COLUMNS RIGHT
              ================================================================ */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left: Brand Lockup, Concise Tagline & Circular Social Links */}
            <div className="flex max-w-[330px] flex-col items-start gap-5 lg:col-span-5">
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className="inline-flex items-center text-left cursor-pointer"
              >
                <span className="font-display text-[21px] font-semibold leading-none tracking-[-0.03em] text-white">
                  {BRAND_DETAILS.name}
                </span>
              </button>

              <p className="text-[14.5px] leading-[1.6] text-white/74">
                Clinician-led VR Therapy shaped alongside practising
                psychiatrists and psychologists across hospitals, clinics, rehab
                centers, and workplaces.
              </p>

              <div className="flex items-center gap-2.5 pt-1">
                {SOCIAL_ITEMS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/16 bg-white/[0.04] text-white/82 transition-all duration-200 hover:border-white/40 hover:bg-white/[0.12] hover:text-white"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Right: 3 Clean Editorial Columns (Solutions, Explore, Visit) */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:col-span-7 lg:gap-x-10">
              {/* Column 1: Solutions */}
              <div className="flex flex-col gap-3.5">
                <p className="font-editorial text-[15.5px] font-medium italic tracking-[0.01em] text-site-accent-spark">
                  Solutions
                </p>
                <ul className="flex flex-col gap-2.5 text-[14px] font-normal leading-[1.45] text-site-dark-muted">
                  {SOLUTION_LINKS.map(({ text, route }) => (
                    <li key={text}>
                      <button
                        type="button"
                        onClick={() => handleNavigate(route)}
                        className="text-left transition-colors hover:text-white cursor-pointer"
                      >
                        {text}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={handleOpenDemoForm}
                      className="text-left font-medium text-site-accent-spark transition-colors hover:text-white cursor-pointer"
                    >
                      Book a free VR demo
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 2: Explore */}
              <div className="flex flex-col gap-3.5">
                <p className="font-editorial text-[15.5px] font-medium italic tracking-[0.01em] text-site-accent-spark">
                  Explore
                </p>
                <ul className="flex flex-col gap-2.5 text-[14px] font-normal leading-[1.45] text-site-dark-muted">
                  {EXPLORE_LINKS.map(({ text, route, sectionId }) => (
                    <li key={text}>
                      <button
                        type="button"
                        onClick={() =>
                          handleNavigate(
                            route,
                            sectionId ? { sectionId } : undefined
                          )
                        }
                        className="text-left transition-colors hover:text-white cursor-pointer"
                      >
                        {text}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Visit */}
              <div className="col-span-2 flex flex-col gap-3.5 sm:col-span-1">
                <p className="font-editorial text-[15.5px] font-medium italic tracking-[0.01em] text-site-accent-spark">
                  Visit
                </p>
                <ul className="flex flex-col gap-2.5 text-[14px] font-normal leading-[1.5] text-site-dark-muted">
                  <li>
                    <address className="not-italic">
                      {BRAND_DETAILS.location}
                    </address>
                  </li>
                  <li>
                    <div className="inline-flex items-center gap-2">
                      <a
                        href={`mailto:${BRAND_DETAILS.email}`}
                        className="break-all transition-colors hover:text-white"
                      >
                        {BRAND_DETAILS.email}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/[0.06] text-white/75 transition-colors hover:border-white/45 hover:text-white cursor-pointer"
                      >
                        {copiedEmail ? (
                          <Check className="h-3 w-3 text-site-accent-spark" strokeWidth={1.75} />
                        ) : (
                          <Copy className="h-3 w-3" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('contact')}
                      className="text-left transition-colors hover:text-white cursor-pointer"
                    >
                      Contact Us
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* ================================================================
              2. EMERGENCY & CLINICAL HELPLINE STRIP (KINDRED CARD STYLE)
              ================================================================ */}
          <div className="flex items-start gap-3 rounded-[14px] border border-white/10 bg-white/[0.04] px-5 py-4 sm:items-center">
            <span
              aria-hidden="true"
              className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#EF4444] sm:mt-0"
            />
            <p className="text-[13px] leading-[1.55] text-white/78">
              <strong className="font-medium text-white">
                {BRAND_DETAILS.name} is not an emergency service.
              </strong>{' '}
              If you are in immediate danger, call{' '}
              <a
                href={`tel:${CRISIS_HELPLINE.emergencyNumber}`}
                className="font-medium text-white underline decoration-white/35 underline-offset-4 hover:decoration-white"
              >
                {CRISIS_HELPLINE.emergencyNumber}
              </a>
              . For 24×7 mental health support in India, call{' '}
              <a
                href={`tel:${CRISIS_HELPLINE.primaryNumber}`}
                className="font-medium text-white underline decoration-white/35 underline-offset-4 hover:decoration-white"
              >
                Tele-MANAS {CRISIS_HELPLINE.primaryNumber}
              </a>{' '}
              or{' '}
              <a
                href={`tel:${CRISIS_HELPLINE.alternateNumber}`}
                className="font-medium text-white underline decoration-white/35 underline-offset-4 hover:decoration-white"
              >
                {CRISIS_HELPLINE.alternateNumber}
              </a>
              .
            </p>
          </div>

          {/* ================================================================
              4. BOTTOM BAR — COPYRIGHT LEFT + PRIVACY / TERMS / TOP RIGHT
              ================================================================ */}
          <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-5 text-[13px] text-white/55 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {BRAND_DETAILS.name}. All rights
              reserved.
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-white/75">
              <button
                type="button"
                onClick={() => setActiveNotice('privacy')}
                className="transition-colors hover:text-white cursor-pointer"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => setActiveNotice('terms')}
                className="transition-colors hover:text-white cursor-pointer"
              >
                Terms
              </button>
              <button
                type="button"
                onClick={handleScrollToTop}
                aria-label="Scroll back to top"
                className="inline-flex items-center gap-1 text-white/85 transition-colors hover:text-site-accent-spark cursor-pointer"
              >
                <span>Top</span>
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </motion.div>
      </footer>
      </div>

      {/* Lightweight Privacy & Terms Quick Modal */}
      <AnimatePresence>
        {activeNotice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[115] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
            onClick={() => setActiveNotice(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={
                activeNotice === 'privacy' ? 'Privacy Policy' : 'Terms of Use'
              }
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[540px] rounded-[24px] border border-site-border bg-white p-6 text-site-ink shadow-[0_28px_70px_-16px_rgba(15,23,42,0.45)] sm:p-7"
            >
              <div className="flex items-start justify-between gap-4 border-b border-site-border pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-site-accent">
                    {BRAND_DETAILS.name} · New Delhi
                  </p>
                  <h3 className="mt-1 font-display text-[22px] font-semibold text-site-ink">
                    {activeNotice === 'privacy'
                      ? 'Privacy & Data Practices'
                      : 'Terms of Use & Clinical Boundary'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNotice(null)}
                  aria-label="Close modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-site-border text-site-ink-muted transition-colors hover:bg-site-surface hover:text-site-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-[14px] leading-[1.6] text-site-ink-2">
                {activeNotice === 'privacy' ? (
                  <>
                    <p>
                      Contact and VR demo inquiries submitted on this website are
                      used solely by the SattvikMinds team to coordinate live
                      clinical walkthroughs, training, and clinic referrals.
                      Inquiry details are retained only as long as needed to
                      respond to your institutional request and are never sold or
                      shared with third-party marketers.
                    </p>
                    <p>
                      Inside clinical practice, standalone headsets operate
                      under clinician supervision without transmitting personal
                      patient identities without explicit consent.
                    </p>
                    <p className="text-site-ink-muted">
                      <strong className="font-semibold text-site-ink">
                        Data Grievance Officer (India DPDP Act):
                      </strong>{' '}
                      For access, correction, or deletion requests regarding any
                      submitted inquiry data, write to{' '}
                      <a
                        href={`mailto:${BRAND_DETAILS.email}?subject=DPDP%20Privacy%20or%20Deletion%20Request`}
                        className="font-medium text-site-ink underline underline-offset-2"
                      >
                        {BRAND_DETAILS.email}
                      </a>{' '}
                      (SattvikMinds, New Delhi) and our team will respond
                      promptly.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      SattvikMinds VR Therapy is a clinician-led therapeutic
                      tool intended to complement qualified psychiatric and
                      psychological care, never as a substitute for clinical
                      judgement or emergency medical intervention.
                    </p>
                    <p>
                      Use of clinical protocols across hospitals, private
                      clinics, and wellness workshops remains under qualified
                      human supervision at every step.
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
