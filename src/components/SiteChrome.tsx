import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  Mail,
  Menu,
  X,
} from 'lucide-react';
import { BRAND_DETAILS } from '../data/sattvikData';
import { BlurTextReveal, EDITORIAL_EASE, SectionKicker } from './LuxuryPrimitives';
import {
  ClinicalMicroIcon,
  type ClinicalIconName,
} from './svg/SattvikBrandAndIcons';
import Footer4Col from './ui/footer-column';

export type PageRoute =
  | 'home'
  | 'specialties'
  | 'specialty-detail'
  | 'healthcare-facilities'
  | 'private-practices'
  | 'rehab-centers'
  | 'corporate-wellness'
  | 'challenge'
  | 'about'
  | 'blogs'
  | 'insight-detail'
  | 'contact'
  | 'admin'
  | 'not-found';

const PRODUCT_ROUTES = new Set<PageRoute>([
  'healthcare-facilities',
  'private-practices',
  'corporate-wellness',
  'rehab-centers',
  'specialties',
  'specialty-detail',
]);

const RESOURCE_ROUTES = new Set<PageRoute>(['blogs', 'insight-detail']);

interface NavDropdownItem {
  label: string;
  subtitle: string;
  route: PageRoute;
  icon: ClinicalIconName;
  sectionId?: string | null;
  vrArea?: string | null;
}

const PRODUCTS_DROPDOWN_ITEMS: NavDropdownItem[] = [
  {
    label: 'For Healthcare Facilities',
    subtitle: 'Hospitals, psychiatry OPDs & inpatient wards',
    route: 'healthcare-facilities',
    icon: 'hospital',
  },
  {
    label: 'For Private Practices',
    subtitle: 'Independent psychiatrists, psychologists & clinics',
    route: 'private-practices',
    icon: 'clinic',
  },
  {
    label: 'For Corporate Wellness',
    subtitle: 'Workplace mental wellbeing sessions & workshops',
    route: 'corporate-wellness',
    icon: 'corporate',
  },
  {
    label: 'For Rehab & De-Addiction',
    subtitle: 'Supervised cue-coping & behavioural recovery units',
    route: 'rehab-centers',
    icon: 'rehab',
  },
];

const RESOURCES_DROPDOWN_ITEMS: NavDropdownItem[] = [
  {
    label: 'Insights',
    subtitle: 'VR research summaries, clinic setup & clinical guides',
    route: 'blogs',
    icon: 'blog',
  },
];

const SOCIAL_LINKS = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/sattvikminds',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/sattvikminds',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@sattvikminds',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
        <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
      </svg>
    ),
  },
  {
    name: 'X',
    href: 'https://x.com/sattvikminds',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

interface SiteNavbarProps {
  currentRoute: PageRoute;
  activeVrArea?: string | null;
  onNavigate: (
    route: PageRoute,
    options?: {
      vrArea?: string | null;
      sectionId?: string | null;
      specialtyId?: string | null;
      insightId?: string | null;
    }
  ) => void;
  onRequestVrDemo: () => void;
}

export function SiteNavbar({
  currentRoute,
  activeVrArea = null,
  onNavigate,
  onRequestVrDemo,
}: SiteNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<
    'products' | 'resources' | null
  >(null);
  const [mobileExpanded, setMobileExpanded] = useState<
    'products' | 'resources' | null
  >(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const hoverCloseTimer = useRef<number | null>(null);

  useEffect(() => {
    let rafId = 0;

    const evaluateHeaderState = () => {
      rafId = 0;
      setIsScrolled(window.scrollY > 32);
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateHeaderState);
      }
    };

    evaluateHeaderState();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [currentRoute]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    setMobileExpanded(null);
  }, [currentRoute, activeVrArea]);

  useEffect(() => {
    if (!openDropdown) {
      return;
    }
    const handleOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [openDropdown]);

  const openMenuOnHover = (menu: 'products' | 'resources') => {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setOpenDropdown(menu);
  };

  const closeMenuOnLeave = () => {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
    }
    hoverCloseTimer.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 150);
  };

  const handleNavClick = (
    route: PageRoute,
    options?: {
      vrArea?: string | null;
      sectionId?: string | null;
      specialtyId?: string | null;
      insightId?: string | null;
    }
  ) => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    onNavigate(route, options);
  };

  const isOverlayHero = false;

  const linkBaseClass = 'text-site-ink/80 hover:text-site-ink';

  const linkActiveClass = 'text-site-primary font-semibold';

  return (
    <header className="sticky top-3 z-50 mt-3 w-full px-2.5 sm:px-3">
      {/* Persistent Sticky Frosted Glass Bar Above Cards: Flush Full Width at Top -> Compact Centered Pill on Scroll */}
      <div
        style={{
          maxWidth: isScrolled ? '1040px' : '1420px',
          transition:
            'max-width 600ms cubic-bezier(0.22, 1, 0.36, 1), height 600ms cubic-bezier(0.22, 1, 0.36, 1), background-color 450ms ease, border-color 450ms ease, box-shadow 450ms ease',
        }}
        className={`mx-auto flex w-full items-center justify-between gap-3 rounded-full border border-white/80 bg-white/76 pl-4 pr-2 sm:pl-5 sm:pr-2.5 shadow-[0_14px_36px_-10px_rgba(17,24,74,0.16),0_1px_2px_rgba(17,24,74,0.06),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl backdrop-saturate-180 ${
          isScrolled ? 'h-[52px] sm:h-[54px]' : 'h-[58px] sm:h-[60px]'
        }`}
      >
        {/* Zone 1: Clean Brand Mark SVG + Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className={`inline-flex items-center gap-2.5 font-display text-[18px] sm:text-[19px] font-semibold tracking-[-0.025em] whitespace-nowrap shrink-0 transition-colors duration-300 ${
            isOverlayHero
              ? 'text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.32)]'
              : 'text-site-ink'
          }`}
        >
          <span>SattvikMinds</span>
        </a>

        {/* Zone 2: Primary Navigation (Desktop) */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-5 px-2 py-1 text-[13.5px]"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            aria-current={currentRoute === 'home' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              currentRoute === 'home' ? linkActiveClass : linkBaseClass
            }`}
          >
            Home
          </a>

          {/* Products Hover Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenuOnHover('products')}
            onMouseLeave={closeMenuOnLeave}
          >
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openDropdown === 'products'}
              aria-current={
                PRODUCT_ROUTES.has(currentRoute) ? 'page' : undefined
              }
              onClick={() =>
                setOpenDropdown((prev) =>
                  prev === 'products' ? null : 'products'
                )
              }
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                PRODUCT_ROUTES.has(currentRoute)
                  ? linkActiveClass
                  : linkBaseClass
              }`}
            >
              <span>Products</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openDropdown === 'products' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'products' && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.985 }}
                  transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                  role="menu"
                  aria-label="Products and clinical VR modules"
                  className="absolute -left-16 xl:-left-10 top-full mt-4 flex items-start gap-2.5"
                >
                  {/* Square Box Panel: Balanced 2x2 B2B Products Grid */}
                  <div className="w-[416px] xl:w-[444px] shrink-0 rounded-[22px] border border-site-border bg-white/98 p-3 shadow-[0_18px_44px_-16px_rgba(22,50,79,0.16)] backdrop-blur-xl">
                    <div className="grid grid-cols-2 gap-2">
                      {PRODUCTS_DROPDOWN_ITEMS.map((item) => (
                        <a
                          key={item.label}
                          role="menuitem"
                          href={`#/${item.route}`}
                          onClick={(e) => {
                            e.preventDefault();
                            handleNavClick(item.route, {
                              sectionId: item.sectionId ?? null,
                              vrArea: item.vrArea ?? null,
                            });
                          }}
                          className="group flex flex-col justify-between gap-2.5 rounded-[14px] border border-site-border/65 bg-site-canvas/55 p-3 transition-all hover:border-site-primary/30 hover:bg-white hover:shadow-[0_6px_18px_-10px_rgba(22,50,79,0.14)]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-site-tint text-site-accent transition-colors group-hover:bg-site-primary group-hover:text-white">
                              <ClinicalMicroIcon name={item.icon} className="h-3.5 w-3.5" />
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-site-ink-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-site-ink" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-semibold leading-[1.25] text-site-ink">
                              {item.label}
                            </p>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-[1.35] text-site-ink-muted">
                              {item.subtitle}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <a
            href="/challenge"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('challenge');
            }}
            aria-current={currentRoute === 'challenge' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              currentRoute === 'challenge' ? linkActiveClass : linkBaseClass
            }`}
          >
            The Challenge
          </a>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('about');
            }}
            aria-current={currentRoute === 'about' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              currentRoute === 'about' ? linkActiveClass : linkBaseClass
            }`}
          >
            About Us
          </a>

          {/* Resources Hover Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenuOnHover('resources')}
            onMouseLeave={closeMenuOnLeave}
          >
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openDropdown === 'resources'}
              aria-current={
                RESOURCE_ROUTES.has(currentRoute) ? 'page' : undefined
              }
              onClick={() =>
                setOpenDropdown((prev) =>
                  prev === 'resources' ? null : 'resources'
                )
              }
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                RESOURCE_ROUTES.has(currentRoute)
                  ? linkActiveClass
                  : linkBaseClass
              }`}
            >
              <span>Resources</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openDropdown === 'resources' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'resources' && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.985 }}
                  transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                  role="menu"
                  aria-label="Clinical resources"
                  className="absolute left-1/2 top-full mt-4 w-[340px] -translate-x-1/2 rounded-[24px] border border-site-border bg-white/98 p-2.5 shadow-[0_18px_44px_-16px_rgba(22,50,79,0.14)] backdrop-blur-xl"
                >
                  <div className="space-y-1">
                    {RESOURCES_DROPDOWN_ITEMS.map((item) => (
                      <a
                        key={item.label}
                        role="menuitem"
                        href={`#/${item.route}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavClick(item.route, {
                            sectionId: item.sectionId ?? null,
                          });
                        }}
                        className="group flex items-start justify-between gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-site-canvas"
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-site-tint text-site-accent transition-colors group-hover:bg-site-primary group-hover:text-white">
                            <ClinicalMicroIcon name={item.icon} className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-medium text-site-ink">
                              {item.label}
                            </p>
                            <p className="mt-0.5 text-[11.5px] leading-[1.4] text-site-ink-muted">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-site-ink-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-site-ink" />
                      </a>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contact');
            }}
            aria-current={currentRoute === 'contact' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              currentRoute === 'contact' ? linkActiveClass : linkBaseClass
            }`}
          >
            Contact Us
          </a>
        </nav>

        {/* Zone 3: Schedule a Free VR Demo CTA + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onRequestVrDemo();
            }}
            className={`hidden sm:inline-flex h-[40px] items-center justify-center rounded-full px-5 text-[13.5px] font-semibold leading-[1.2] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-[background-color,color,box-shadow,transform] duration-[350ms] active:scale-[0.985] cursor-pointer ${
              isOverlayHero
                ? 'bg-site-accent-spark text-site-accent-spark-ink shadow-[0_8px_22px_rgba(0,0,0,0.28)] hover:brightness-105'
                : 'bg-site-primary text-white shadow-[0_8px_20px_-6px_rgba(17,24,74,0.34)] hover:bg-site-primary-hover'
            }`}
          >
            Book a free VR demo
          </button>

          <button
            type="button"
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden cursor-pointer ${
              isOverlayHero
                ? 'border-white/25 bg-white/12 text-white hover:bg-white/20'
                : 'border-site-ink/12 bg-white/70 text-site-ink hover:bg-white'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="h-4.5 w-4.5" />
            ) : (
              <Menu className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
      </div>

      {/* Clean Floating Glass Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="pointer-events-auto mx-auto mt-2.5 max-w-[1180px] rounded-[26px] border border-site-ink/10 bg-white/98 px-5 pb-6 pt-3 shadow-[0_18px_44px_-16px_rgba(22,50,79,0.14)] backdrop-blur-2xl lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col divide-y divide-site-border"
            >
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('home');
                }}
                className={`flex min-h-[44px] items-center justify-between py-2.5 text-[15px] ${
                  currentRoute === 'home'
                    ? 'font-medium text-site-ink'
                    : 'font-normal text-site-ink-muted'
                }`}
              >
                <span>Home</span>
              </a>

              {/* Mobile Products Accordion (includes 6th expandable VR Therapy Modules) */}
              <div className="py-1">
                <button
                  type="button"
                  aria-expanded={mobileExpanded === 'products'}
                  onClick={() =>
                    setMobileExpanded((prev) =>
                      prev === 'products' ? null : 'products'
                    )
                  }
                  className="flex min-h-[44px] w-full items-center justify-between py-2 text-left text-[15px] font-normal text-site-ink-muted cursor-pointer"
                >
                  <span>Products</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      mobileExpanded === 'products' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {mobileExpanded === 'products' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="mb-2 mt-1 space-y-1 rounded-2xl bg-site-surface p-2">
                        {PRODUCTS_DROPDOWN_ITEMS.map((item) => (
                          <a
                            key={item.label}
                            href={`#/${item.route}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavClick(item.route, {
                                sectionId: item.sectionId ?? null,
                              });
                            }}
                            className="flex min-h-[42px] items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-site-ink transition-colors hover:bg-site-card"
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-site-ink-muted" />
                          </a>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <a
                href="/challenge"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('challenge');
                }}
                className={`flex min-h-[44px] items-center justify-between py-2.5 text-[15px] ${
                  currentRoute === 'challenge'
                    ? 'font-medium text-site-ink'
                    : 'font-normal text-site-ink-muted'
                }`}
              >
                <span>The Challenge</span>
              </a>

              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('about');
                }}
                className={`flex min-h-[44px] items-center justify-between py-2.5 text-[15px] ${
                  currentRoute === 'about'
                    ? 'font-medium text-site-ink'
                    : 'font-normal text-site-ink-muted'
                }`}
              >
                <span>About Us</span>
              </a>

              {/* Mobile Resources Accordion */}
              <div className="py-1">
                <button
                  type="button"
                  aria-expanded={mobileExpanded === 'resources'}
                  onClick={() =>
                    setMobileExpanded((prev) =>
                      prev === 'resources' ? null : 'resources'
                    )
                  }
                  className="flex min-h-[44px] w-full items-center justify-between py-2 text-left text-[15px] font-normal text-site-ink-muted cursor-pointer"
                >
                  <span>Resources</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      mobileExpanded === 'resources' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {mobileExpanded === 'resources' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="mb-2 mt-1 space-y-1 rounded-2xl bg-site-surface p-2">
                        {RESOURCES_DROPDOWN_ITEMS.map((item) => (
                          <a
                            key={item.label}
                            href={`#/${item.route}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavClick(item.route, {
                                sectionId: item.sectionId ?? null,
                              });
                            }}
                            className="flex min-h-[42px] items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-site-ink transition-colors hover:bg-site-card"
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-site-ink-muted" />
                          </a>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('contact');
                }}
                className={`flex min-h-[44px] items-center justify-between py-2.5 text-[15px] ${
                  currentRoute === 'contact'
                    ? 'font-medium text-site-ink'
                    : 'font-normal text-site-ink-muted'
                }`}
              >
                <span>Contact Us</span>
              </a>
            </nav>

            {/* Mobile Social Icons + Direct Email */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-site-border bg-site-surface px-4 py-3 text-xs text-site-ink-muted">
              <a
                href={`mailto:${BRAND_DETAILS.email}`}
                className="flex items-center gap-2 text-xs font-medium text-site-ink hover:underline"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span>{BRAND_DETAILS.email}</span>
              </a>
              <div className="flex items-center gap-1.5">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-site-border bg-site-card text-site-ink transition-colors hover:border-site-ink"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onRequestVrDemo();
                }}
                className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-site-primary px-6 py-3 text-[14px] font-medium tracking-[-0.01em] text-white transition-colors hover:bg-site-primary-hover cursor-pointer"
              >
                Book a VR demo
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ============================================================================
   SUB-PAGE EDITORIAL HERO
   ============================================================================ */
interface SubPageHeroProps {
  kicker: string;
  title: string;
  accentWord?: string;
  summary: string;
  metaRight?: string;
  onBackHome: () => void;
}

export function SubPageHero({
  kicker,
  title,
  accentWord,
  summary,
  metaRight,
  onBackHome,
}: SubPageHeroProps) {
  return (
    <section className="bg-site-canvas pt-28 pb-12 sm:pt-32 sm:pb-14">
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-site-border pb-4">
          <button
            type="button"
            onClick={onBackHome}
            className="group inline-flex items-center gap-2 text-xs font-medium text-site-ink-muted transition-colors hover:text-site-ink cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs text-site-ink-muted">
            {metaRight || `${BRAND_DETAILS.location} · ${BRAND_DETAILS.email}`}
          </span>
        </div>

        <SectionKicker label={kicker} className="mb-4" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <BlurTextReveal
              as="h1"
              mode="word"
              immediate
              text={title}
              accentWord={accentWord}
              accentClassName="font-normal text-site-accent"
              className="sm-display text-[clamp(2rem,3.6vw,3.1rem)] text-site-ink text-balance"
            />
          </div>
          <div className="lg:col-span-4 lg:pb-1">
            <p className="text-[15px] font-normal leading-[1.62] text-site-ink-muted">
              {summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   UPGRADED 4-COLUMN EDITORIAL FOOTER (SHADCN UI STRUCTURE)
   ============================================================================ */
interface SiteFooterProps {
  onNavigate: (
    route: PageRoute,
    options?: {
      vrArea?: string | null;
      sectionId?: string | null;
      specialtyId?: string | null;
      insightId?: string | null;
    }
  ) => void;
  onRequestVrDemo: () => void;
}

export function SiteFooter({ onNavigate, onRequestVrDemo }: SiteFooterProps) {
  return (
    <Footer4Col onNavigate={onNavigate} onRequestVrDemo={onRequestVrDemo} />
  );
}
