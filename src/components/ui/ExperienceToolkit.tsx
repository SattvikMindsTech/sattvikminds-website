import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Info,
  Search,
  X,
} from 'lucide-react';
import { CLINICAL_ENVIRONMENTS } from '../../data/sattvikData';
import { BLOG_ARTICLES } from '../../data/pagesData';
import { useUxExperience } from '../../context/UxExperienceContext';
import type { PageRoute } from '../SiteChrome';
import {
  ClinicalMicroIcon,
  type ClinicalIconName,
} from '../svg/SattvikBrandAndIcons';

/* ============================================================================
   1. SPOTLIGHT QUICK SEARCH MODAL (Ctrl+K / Cmd+K + Navbar Trigger)
   ============================================================================ */
interface SearchResultItem {
  id: string;
  group: 'Pages' | 'Specialties' | 'VR Modules' | 'Articles';
  title: string;
  subtitle: string;
  keywords: string;
  icon: ClinicalIconName;
  route: PageRoute;
  vrArea?: string | null;
  sectionId?: string | null;
  specialtyId?: string | null;
  insightId?: string | null;
}

const SEARCH_QUICK_CHIPS = [
  'anxiety',
  'VIMHANS',
  'RHOPE',
  'AIC GGSIPU',
  'hygiene',
  'rehab',
  'PTSD',
  'training',
];

const STATIC_PAGE_ENTRIES: SearchResultItem[] = [
  {
    id: 'page-home',
    group: 'Pages',
    title: 'Home',
    subtitle: 'Overview, hospital collaborations (WBC, VIMHANS, RHOPE, AIC GGSIPU) & key highlights',
    keywords: 'home overview vimhans rhope world brain centre aic ggsipu hospital clinician-led vr therapy vr sessions',
    icon: 'headset',
    route: 'home',
  },
  {
    id: 'page-hospitals',
    group: 'Pages',
    title: 'For Healthcare Facilities',
    subtitle: 'Hospitals, psychiatry OPDs, inpatient wards & capacity estimator',
    keywords: 'hospital healthcare opd ward vimhans rhope world brain centre deployment',
    icon: 'hospital',
    route: 'healthcare-facilities',
  },
  {
    id: 'page-private',
    group: 'Pages',
    title: 'For Private Practices',
    subtitle: 'Independent psychiatrists, psychologists, 50-min session fit & room check',
    keywords: 'private practice clinic psychiatrist psychologist solo consultation',
    icon: 'clinic',
    route: 'private-practices',
  },
  {
    id: 'page-corporate',
    group: 'Pages',
    title: 'For Corporate Wellness',
    subtitle: 'Workplace stress sessions, privacy firewall & session planner',
    keywords: 'corporate workplace hr employee burnout stress workshop privacy',
    icon: 'corporate',
    route: 'corporate-wellness',
  },
  {
    id: 'page-rehab',
    group: 'Pages',
    title: 'For Rehab & De-Addiction Centers',
    subtitle: 'Supervised cue-coping, craving rehearsal & 4-stage recovery care',
    keywords: 'rehab de-addiction addiction alcohol smoking craving recovery inpatient',
    icon: 'rehab',
    route: 'rehab-centers',
  },
  {
    id: 'page-specialties',
    group: 'Pages',
    title: 'VR Therapy Modules',
    subtitle: 'Interactive clinical VR modules — with more conditions added in upcoming updates',
    keywords: 'specialties vr modules environments anxiety phobia depression ocd adhd stress tension addiction alcohol smoking relaxation upcoming future',
    icon: 'headset',
    route: 'home',
    sectionId: 'environments-preview',
  },
  {
    id: 'page-blogs',
    group: 'Pages',
    title: 'Insights & Clinical Guides',
    subtitle: 'Evergreen VR research summaries, clinic setup guides & clinical perspectives',
    keywords: 'insights blogs articles guides clinical research setup rehab workplace india',
    icon: 'blog',
    route: 'blogs',
  },
  {
    id: 'page-challenge',
    group: 'Pages',
    title: 'The Challenge',
    subtitle: 'India mental health gap (0.75 psychiatrists/100k vs WHO 3.0) & how clinical VR helps',
    keywords: 'challenge india treatment gap who psychiatrist workforce dropout comparison',
    icon: 'evidence',
    route: 'challenge',
  },
  {
    id: 'page-about',
    group: 'Pages',
    title: 'About Us',
    subtitle: 'Founded by Abhishek Pandey, 2022–2026 journey, WBC, VIMHANS, RHOPE & AIC GGSIPU',
    keywords: 'about founder abhishek pandey story timeline new delhi vimhans rhope aic ggsipu mission',
    icon: 'ethics',
    route: 'about',
  },
  {
    id: 'page-contact',
    group: 'Pages',
    title: 'Contact Us',
    subtitle: 'Book a free VR demo, clinical consultation or partnership inquiry',
    keywords: 'contact demo consultation partnership email info@sattvikminds.com book',
    icon: 'consultation',
    route: 'contact',
  },
];

export function SpotlightSearchModal({
  onNavigate,
}: {
  onNavigate: (
    route: PageRoute,
    options?: {
      vrArea?: string | null;
      sectionId?: string | null;
      specialtyId?: string | null;
      insightId?: string | null;
    }
  ) => void;
}) {
  const { searchOpen, closeSearch } = useUxExperience();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allEntries = useMemo<SearchResultItem[]>(() => {
    const envEntries: SearchResultItem[] = CLINICAL_ENVIRONMENTS.map((env) => ({
      id: `env-${env.id}`,
      group: 'Specialties',
      title: `${env.condition} · Condition Guide`,
      subtitle: `Signs, basics, care principles & inquiry for ${env.condition}`,
      keywords: `${env.title} ${env.condition} ${env.modality} ${env.categoryLabel} ${env.summary} specialty condition guide`,
      icon: 'headset',
      route: 'specialty-detail',
      specialtyId: env.id,
    }));

    const blogEntries: SearchResultItem[] = BLOG_ARTICLES.map((post) => ({
      id: `blog-${post.id}`,
      group: 'Articles',
      title: post.title,
      subtitle: `${post.category} · ${post.readTime}`,
      keywords: `${post.title} ${post.category} ${post.excerpt} blog article insight`,
      icon: 'blog',
      route: 'insight-detail',
      insightId: post.id,
    }));

    return [
      ...STATIC_PAGE_ENTRIES,
      ...envEntries,
      ...blogEntries,
    ];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return STATIC_PAGE_ENTRIES.slice(0, 8);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return allEntries
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      })
      .slice(0, 10);
  }, [query, allEntries]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      window.dispatchEvent(new CustomEvent('sattvik:scroll-lock', { detail: true }));
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => {
        window.clearTimeout(timer);
        window.dispatchEvent(
          new CustomEvent('sattvik:scroll-lock', { detail: false })
        );
      };
    }
    setQuery('');
    return undefined;
  }, [searchOpen]);

  const handleSelect = (item: SearchResultItem) => {
    closeSearch();
    onNavigate(
      item.route,
      item.vrArea !== undefined ||
        item.sectionId !== undefined ||
        item.specialtyId !== undefined ||
        item.insightId !== undefined
        ? {
            vrArea: item.vrArea ?? null,
            sectionId: item.sectionId ?? null,
            specialtyId: item.specialtyId ?? null,
            insightId: item.insightId ?? null,
          }
        : undefined
    );
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={closeSearch}
          className="fixed inset-0 z-[110] flex items-start justify-center bg-site-dark/55 px-4 pt-[10vh] backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick search SattvikMinds"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[640px] overflow-hidden rounded-[24px] border border-site-border bg-white shadow-[0_32px_90px_-20px_rgba(22,50,79,0.28)] backdrop-blur-xl"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-site-border px-5 py-4">
              <Search className="h-4.5 w-4.5 shrink-0 text-site-accent" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setSelectedIndex((prev) =>
                      results.length ? (prev + 1) % results.length : 0
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSelectedIndex((prev) =>
                      results.length
                        ? (prev - 1 + results.length) % results.length
                        : 0
                    );
                  } else if (e.key === 'Enter' && results[selectedIndex]) {
                    e.preventDefault();
                    handleSelect(results[selectedIndex]);
                  }
                }}
                placeholder="Search pages, VR modules, VIMHANS, RHOPE, hygiene, PTSD..."
                className="w-full bg-transparent text-[15px] text-site-ink placeholder:text-site-ink-subtle focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-medium text-site-ink-muted hover:text-site-ink cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close quick search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-site-border text-site-ink-muted transition-colors hover:bg-site-surface hover:text-site-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-site-border/75 bg-site-surface/55 px-5 py-2.5">
              <span className="mr-1 text-[11px] font-medium text-site-ink-subtle">
                Try:
              </span>
              {SEARCH_QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuery(chip)}
                  className="rounded-[6px] border border-site-border bg-white px-2.5 py-1 text-[11.5px] font-medium text-site-ink-2 transition-colors hover:border-site-accent/40 hover:bg-site-tint hover:text-site-accent cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Results List */}
            <div className="max-h-[54vh] overflow-y-auto p-2.5">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-[14px] font-medium text-site-ink">
                    No matching clinical pages or modules for &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1 text-[12.5px] text-site-ink-muted">
                    Try searching for anxiety, hygiene, rehab, training, blogs, or demo.
                  </p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {results.map((item, idx) => {
                    const isFocused = idx === selectedIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => handleSelect(item)}
                          className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            isFocused
                              ? 'bg-site-tint text-site-ink'
                              : 'text-site-ink hover:bg-site-surface-muted/60'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                                isFocused
                                  ? 'border-site-tint-border bg-white text-site-accent'
                                  : 'border-site-border bg-site-surface-muted/70 text-site-accent'
                              }`}
                            >
                              <ClinicalMicroIcon
                                name={item.icon}
                                className="h-4 w-4"
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-medium text-site-ink">
                                {item.title}
                              </p>
                              <p className="truncate text-[12px] text-site-ink-muted">
                                {item.group} · {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight
                            className={`h-4 w-4 shrink-0 transition-opacity ${
                              isFocused
                                ? 'text-site-accent opacity-100'
                                : 'text-site-ink-subtle opacity-40'
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Quiet Footer Hints */}
            <div className="flex items-center justify-between border-t border-site-border bg-site-surface/50 px-5 py-2.5 text-[11px] text-site-ink-subtle">
              <span>Arrow keys to navigate · Enter to open</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================================
   2. GLIDING SHARED-ELEMENT TAB BAR (Spring Pill Motion)
   ============================================================================ */
export interface GlidingTabOption<T extends string> {
  id: T;
  label: string;
  icon?: ClinicalIconName;
  count?: number;
}

export function GlidingTabBar<T extends string>({
  layoutId,
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
  fullWidthGrid = false,
}: {
  layoutId: string;
  options: GlidingTabOption<T>[];
  value: T;
  onChange: (val: T) => void;
  ariaLabel: string;
  className?: string;
  fullWidthGrid?: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${
        fullWidthGrid
          ? 'grid grid-cols-2 gap-1 rounded-[8px] border border-site-border bg-site-surface p-1 sm:grid-cols-4'
          : 'inline-flex flex-wrap items-center gap-1 rounded-[8px] border border-site-border bg-site-card p-1'
      } ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.id)}
            className={`relative inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[6px] px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer sm:px-4 sm:text-[13px] ${
              isActive
                ? 'text-white'
                : 'text-site-ink-muted hover:text-site-ink'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.85 }}
                className="absolute inset-0 rounded-[6px] bg-site-primary shadow-[0_6px_16px_-8px_rgba(20,22,19,0.45)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {opt.icon && (
                <ClinicalMicroIcon
                  name={opt.icon}
                  className="h-3.5 w-3.5 shrink-0"
                />
              )}
              <span>{opt.label}</span>
              {typeof opt.count === 'number' && (
                <span
                  className={`tabular-nums text-[11px] ${
                    isActive ? 'text-white/75' : 'text-site-ink-subtle'
                  }`}
                >
                  ({opt.count})
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
   3. ANIMATED CLINICAL STAT COUNTER (Counts Up Gently Once on Scroll)
   ============================================================================ */
export function AnimatedMetricValue({
  value,
  className = '',
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [displayText, setDisplayText] = useState(value);

  useEffect(() => {
    if (!inView) {
      setDisplayText(value);
      return;
    }

    // Parse first numeric token (e.g. "68%", "88.7%", "0.75", "11.3%", "2 min", "30+")
    const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplayText(value);
      return;
    }

    const prefix = match[1];
    const targetNum = parseFloat(match[2]);
    const suffix = match[3];
    const decimals = match[2].includes('.') ? match[2].split('.')[1].length : 0;

    if (!Number.isFinite(targetNum) || targetNum === 0) {
      setDisplayText(value);
      return;
    }

    const duration = 760;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = targetNum * eased;
      const formatted =
        decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
      setDisplayText(`${prefix}${formatted}${suffix}`);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayText(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, inView]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {displayText}
    </span>
  );
}

/* ============================================================================
   4. SPOTLIGHT HOVER CARD (Soft Botanical Cursor-Follow Edge Glow)
   ============================================================================ */
export function SpotlightCard({
  children,
  className = '',
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, visible: false });

  const handleMouseMove = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setSpot({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      visible: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, visible: false }))}
      onClick={onClick}
      className={`relative overflow-hidden transition-colors duration-200 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.visible ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}px ${spot.y}px, rgba(74,222,128,0.16), rgba(21,128,61,0.05) 45%, transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/* ============================================================================
   5. INLINE CITATION TOOLTIP (Calm Hover/Tap Clinical Note)
   ============================================================================ */
export function InlineCitationTooltip({
  label,
  citation,
  source,
  className = '',
}: {
  label: string;
  citation: string;
  source?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className={`relative inline-flex items-center gap-1 ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 text-left underline decoration-site-accent/40 decoration-dotted underline-offset-4 transition-colors hover:text-site-ink cursor-pointer"
      >
        <span>{label}</span>
        <Info className="h-3 w-3 shrink-0 text-site-accent/80" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2.5 w-[250px] -translate-x-1/2 rounded-2xl border border-site-dark-border bg-site-dark p-3.5 text-left text-[11.5px] font-normal leading-[1.52] text-white shadow-[0_18px_40px_-14px_rgba(22,50,79,0.45)]"
          >
            <span className="block">{citation}</span>
            {source && (
              <span className="mt-1.5 block border-t border-white/12 pt-1.5 text-[10.5px] font-medium text-site-accent-lime">
                {source}
              </span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/* ============================================================================
   6. ONE-CLICK COPY BUTTON (Inline Subtle Copy Affordance)
   ============================================================================ */
export function CopyActionButton({
  value,
  toastLabel,
  buttonLabel = 'Copy',
  className = '',
}: {
  value: string;
  toastLabel?: string;
  buttonLabel?: string;
  className?: string;
}) {
  const { copyWithToast } = useUxExperience();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyWithToast(value, toastLabel);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${value}`}
      className={`inline-flex items-center gap-1 rounded-[6px] border border-site-border bg-white px-2.5 py-1 text-[11px] font-medium text-site-ink-2 transition-colors hover:border-site-accent/40 hover:bg-site-tint hover:text-site-accent cursor-pointer ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-site-accent" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          <span>{buttonLabel}</span>
        </>
      )}
    </button>
  );
}

/* ============================================================================
   7. STICKY IN-PAGE SECTION JUMP BAR (Hospitals & The Challenge)
   ============================================================================ */
export interface JumpSectionItem {
  id: string;
  label: string;
}

export function StickySectionJumpBar({
  sections,
  actionLabel,
  onActionClick,
}: {
  sections: JumpSectionItem[];
  actionLabel?: string;
  onActionClick?: () => void;
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const scrollToSection = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  };

  return (
    <div className="sticky top-[68px] z-30 hidden border-y border-site-border/80 bg-[#FFFFFF]/90 backdrop-blur-md md:block">
      <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
        <nav
          aria-label="Section quick navigation"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {sections.map((section, idx) => {
            const isActive = section.id === activeId;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-site-tint text-site-accent'
                    : 'text-site-ink-muted hover:bg-site-surface hover:text-site-ink'
                }`}
              >
                <span className="sm-clock text-[11px] opacity-65 tabular-nums">
                  0{idx + 1}
                </span>
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>

        {actionLabel && onActionClick && (
          <button
            type="button"
            onClick={onActionClick}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[6px] bg-site-primary px-4 py-1 text-[12px] font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-site-primary-hover cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
