import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import Lenis from 'lenis';
import { MotionConfig } from 'framer-motion';
import { HomePage } from './components/HomePage';
import { ChallengePage } from './components/ChallengePage';
import { AboutUsPage } from './components/AboutUsPage';
import {
  CorporateWellnessPage,
  HealthcareFacilitiesPage,
  PrivatePracticesPage,
} from './components/ProductPages';
import { RehabCentersPage } from './components/ExtraPages';
import { BlogsPage, InsightDetailPage } from './components/ResourcePages';
import { ContactUsPage } from './components/ContactAndSupportPages';
import {
  SpecialtiesHubPage,
  SpecialtyDetailPage,
} from './components/SpecialtiesPages';
import { AppErrorBoundary, NotFoundPage } from './components/SystemPages';
import {
  SiteFooter,
  SiteNavbar,
  type PageRoute,
} from './components/SiteChrome';
import type { InquiryIntent } from './components/ConsultationAndWaitlist';
import {
  EditorialPointerCursor,
  LinenGrainLayer,
} from './components/LuxuryPrimitives';
import { SpotlightSearchModal } from './components/ui/ExperienceToolkit';
import { FloatingWhatsAppWidget } from './components/FloatingWhatsAppWidget';
import { UxExperienceProvider } from './context/UxExperienceContext';
import { applyTheme } from './theme/sattvikThemes';
import { updateRouteSeo } from './utils/routeSeo';
import { trackSiteEvent } from './utils/adminClient';

// Only the private Admin Dashboard stays lazy so public navigation is 100% synchronous
const AdminDashboardPage = lazy(() =>
  import('./components/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);

const VALID_ROUTES: PageRoute[] = [
  'home',
  'specialties',
  'specialty-detail',
  'healthcare-facilities',
  'private-practices',
  'rehab-centers',
  'corporate-wellness',
  'challenge',
  'about',
  'blogs',
  'insight-detail',
  'contact',
  'admin',
];

const LEGACY_ROUTE_MAP: Record<string, PageRoute> = {
  'vr-therapy': 'home',
  environments: 'specialties',
  services: 'healthcare-facilities',
  partners: 'healthcare-facilities',
  research: 'home',
  'clinical-research': 'home',
  support: 'contact',
  blogs: 'blogs',
};

const HOME_SECTION_HASHES = new Set([
  'how-it-works',
  'clinical-gap',
  'environments-preview',
]);

function normalizePathAndQuery(): {
  rawPath: string;
  sectionId: string | null;
  vrArea: string | null;
  wasLegacyHash: boolean;
} {
  if (typeof window === 'undefined') {
    return { rawPath: '', sectionId: null, vrArea: null, wasLegacyHash: false };
  }

  const pathname = window.location.pathname.replace(/^\/+|\/+$/g, '');
  const hash = window.location.hash;

  // Seamless support for legacy "#/route" URLs (redirected via replaceState to clean paths)
  if (!pathname && hash.startsWith('#/')) {
    const hashBody = hash.slice(2);
    const [pathPart, queryPart = ''] = hashBody.split('?');
    const cleanPart = pathPart.split('#')[0].replace(/^\/+|\/+$/g, '').trim();
    const params = new URLSearchParams(queryPart);
    if (cleanPart === 'vr-therapy') {
      return {
        rawPath: '',
        sectionId: 'environments-preview',
        vrArea: params.get('area'),
        wasLegacyHash: true,
      };
    }
    if (HOME_SECTION_HASHES.has(cleanPart)) {
      return {
        rawPath: '',
        sectionId: cleanPart,
        vrArea: params.get('area'),
        wasLegacyHash: true,
      };
    }
    return {
      rawPath: cleanPart,
      sectionId: null,
      vrArea: params.get('area'),
      wasLegacyHash: true,
    };
  }

  const rawHash = hash.replace(/^#/, '').trim();
  const sectionId =
    !pathname && HOME_SECTION_HASHES.has(rawHash) ? rawHash : null;
  const searchParams = new URLSearchParams(window.location.search);

  return {
    rawPath: pathname,
    sectionId,
    vrArea: searchParams.get('area'),
    wasLegacyHash: false,
  };
}

function readRouteFromLocation(): PageRoute {
  const { rawPath, sectionId } = normalizePathAndQuery();
  if (!rawPath || sectionId) return 'home';
  if (rawPath === 'specialties') return 'specialties';
  if (rawPath.startsWith('specialties/')) return 'specialty-detail';
  if (rawPath === 'insights') return 'blogs';
  if (rawPath.startsWith('insights/')) return 'insight-detail';
  if (rawPath in LEGACY_ROUTE_MAP) return LEGACY_ROUTE_MAP[rawPath];
  return VALID_ROUTES.includes(rawPath as PageRoute)
    ? (rawPath as PageRoute)
    : 'not-found';
}

function readSpecialtyIdFromLocation(): string | null {
  const { rawPath } = normalizePathAndQuery();
  if (!rawPath.startsWith('specialties/')) return null;
  const slug = rawPath.slice('specialties/'.length).trim();
  return slug || null;
}

function readInsightIdFromLocation(): string | null {
  const { rawPath } = normalizePathAndQuery();
  if (!rawPath.startsWith('insights/')) return null;
  const slug = rawPath.slice('insights/'.length).trim();
  return slug || null;
}

function readSectionFromLocation(): string | null {
  return normalizePathAndQuery().sectionId;
}

function readVrAreaFromLocation(): string | null {
  return normalizePathAndQuery().vrArea;
}

function buildCleanUrl(
  route: PageRoute,
  options?: {
    vrArea?: string | null;
    sectionId?: string | null;
    specialtyId?: string | null;
    insightId?: string | null;
  }
): string {
  if (route === 'specialty-detail') {
    return `/specialties/${options?.specialtyId ?? 'anxiety'}`;
  }
  if (route === 'insight-detail') {
    return `/insights/${options?.insightId ?? 'why-patients-drop-out-of-imaginal-exposure'}`;
  }
  if (route === 'blogs') {
    return '/insights';
  }
  if (route === 'home' && options?.sectionId) {
    const query = options.vrArea
      ? `?area=${encodeURIComponent(options.vrArea)}`
      : '';
    return `/${query}#${options.sectionId}`;
  }
  if (route === 'home') {
    return '/';
  }
  if (route === 'not-found') {
    return window.location.pathname + window.location.search;
  }
  return `/${route}`;
}

interface HistoryEntryState {
  key: string;
  route: PageRoute;
  vrArea?: string | null;
  sectionId?: string | null;
  specialtyId?: string | null;
  insightId?: string | null;
  scrollY?: number;
}

function RouteMountHook({ onMount }: { onMount: () => void }) {
  useLayoutEffect(() => {
    onMount();
  }, [onMount]);
  return null;
}

export default function App() {
  return (
    <AppErrorBoundary>
      <UxExperienceProvider>
        <AppShell />
      </UxExperienceProvider>
    </AppErrorBoundary>
  );
}

function AppShell() {
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() =>
    readRouteFromLocation()
  );
  const [activeSpecialtyId, setActiveSpecialtyId] = useState<string>(
    () => readSpecialtyIdFromLocation() ?? 'anxiety'
  );
  const [activeInsightId, setActiveInsightId] = useState<string>(
    () =>
      readInsightIdFromLocation() ??
      'why-patients-drop-out-of-imaginal-exposure'
  );
  const [activeVrArea, setActiveVrArea] = useState<string | null>(() =>
    readVrAreaFromLocation()
  );
  const [activeIntent, setActiveIntent] = useState<InquiryIntent>('vr-demo');
  const [preselectedTopic, setPreselectedTopic] = useState<string | null>(null);
  const [preselectedRole, setPreselectedRole] = useState<string | null>(null);
  const [pendingSectionRequest, setPendingSectionRequest] = useState<{
    id: string;
    nonce: number;
  } | null>(() => {
    const initialSection = readSectionFromLocation();
    return initialSection ? { id: initialSection, nonce: 1 } : null;
  });

  const currentRouteRef = useRef<PageRoute>(currentRoute);
  const historyKeyCounterRef = useRef<number>(0);
  const activeHistoryKeyRef = useRef<string>('entry-0');
  const scrollByKeyRef = useRef<Map<string, number>>(new Map([['entry-0', 0]]));
  const lastRouteScrollYRef = useRef<Partial<Record<PageRoute, number>>>({});
  const pendingRestoreScrollRef = useRef<number | null>(null);
  const isRestoringScrollRef = useRef<boolean>(false);
  const pendingSectionIdRef = useRef<string | null>(readSectionFromLocation());
  const restoreCleanupRef = useRef<(() => void) | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    applyTheme();
  }, []);

  // Dynamically update document title, meta description, OG tags & canonical URL
  useEffect(() => {
    updateRouteSeo(currentRoute, {
      specialtyId: activeSpecialtyId,
      insightId: activeInsightId,
    });
    if (currentRoute !== 'admin' && currentRoute !== 'not-found') {
      const trackedPath = buildCleanUrl(currentRoute, {
        specialtyId: activeSpecialtyId,
        insightId: activeInsightId,
      });
      trackSiteEvent('page_view', trackedPath);
      if (currentRoute === 'specialty-detail' && activeSpecialtyId) {
        trackSiteEvent('module_view', trackedPath, activeSpecialtyId);
      } else if (currentRoute === 'insight-detail' && activeInsightId) {
        trackSiteEvent('insight_read', trackedPath, activeInsightId);
      }
    }
  }, [currentRoute, activeSpecialtyId, activeInsightId]);

  // Track scroll depth milestones (25/50/75/100%) and dwell time per route visit
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      currentRoute === 'admin' ||
      currentRoute === 'not-found'
    ) {
      return;
    }

    const trackedPath = buildCleanUrl(currentRoute, {
      specialtyId: activeSpecialtyId,
      insightId: activeInsightId,
    });
    const enteredAt = Date.now();
    const milestonesFired = new Set<number>();
    let exitSent = false;
    let scrollTicking = false;

    const checkScrollDepth = () => {
      scrollTicking = false;
      const docEl = document.documentElement;
      const scrollable = Math.max(0, docEl.scrollHeight - window.innerHeight);
      if (scrollable <= 120) return;
      const pct = Math.min(100, Math.round((window.scrollY / scrollable) * 100));
      for (const mark of [25, 50, 75, 100]) {
        if (pct >= mark && !milestonesFired.has(mark)) {
          milestonesFired.add(mark);
          trackSiteEvent('scroll_depth', trackedPath, `${mark}%`, mark);
        }
      }
    };

    const onScroll = () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(checkScrollDepth);
    };

    const emitExit = () => {
      if (exitSent) return;
      const dwellSeconds = Math.min(
        1800,
        Math.round((Date.now() - enteredAt) / 1000)
      );
      if (dwellSeconds >= 2) {
        exitSent = true;
        trackSiteEvent('page_exit', trackedPath, `${dwellSeconds}s`, dwellSeconds);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        emitExit();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      emitExit();
    };
  }, [currentRoute, activeSpecialtyId, activeInsightId]);

  // Ensure initial history entry has a clean URL state and normalize legacy "#/..." hashes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const { wasLegacyHash, sectionId, vrArea } = normalizePathAndQuery();
    const specialtyId = readSpecialtyIdFromLocation();
    const insightId = readInsightIdFromLocation();
    const initialUrl = wasLegacyHash
      ? buildCleanUrl(currentRouteRef.current, {
          vrArea,
          sectionId,
          specialtyId,
          insightId,
        })
      : window.location.pathname +
        window.location.search +
        window.location.hash;

    const existing = (window.history.state ?? {}) as Partial<HistoryEntryState>;
    const initialKey = existing.key || 'entry-0';
    activeHistoryKeyRef.current = initialKey;
    if (typeof existing.scrollY === 'number') {
      scrollByKeyRef.current.set(initialKey, existing.scrollY);
      pendingRestoreScrollRef.current = existing.scrollY;
    }
    window.history.replaceState(
      {
        key: initialKey,
        route: currentRouteRef.current,
        vrArea,
        sectionId,
        specialtyId,
        insightId,
        scrollY:
          typeof existing.scrollY === 'number'
            ? existing.scrollY
            : window.scrollY,
      } satisfies HistoryEntryState,
      '',
      initialUrl
    );
  }, []);

  // Prevent text-selection drags from triggering accidental card/link clicks on mouse release
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let downX = 0;
    let downY = 0;
    let suppressNextClick = false;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      suppressNextClick = false;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = Math.abs(e.clientX - downX);
      const dy = Math.abs(e.clientY - downY);
      const selected = window.getSelection()?.toString().trim() ?? '';
      if (selected.length > 0 && (dx > 4 || dy > 4)) {
        suppressNextClick = true;
      }
    };

    const onClickCapture = (e: MouseEvent) => {
      if (suppressNextClick) {
        suppressNextClick = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const selected = window.getSelection()?.toString().trim() ?? '';
      if (selected.length > 0 && e.detail >= 2) {
        const target = e.target as HTMLElement | null;
        if (!target?.closest('input, textarea, select, [contenteditable="true"]')) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointerup', onPointerUp, true);
    window.addEventListener('click', onClickCapture, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerUp, true);
      window.removeEventListener('click', onClickCapture, true);
    };
  }, []);

  // Global Lenis smooth scrolling calibrated to Superorganism's exact lerp: 0.08 momentum
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const rootEl = document.documentElement;
    rootEl.classList.add('lenis', 'lenis-smooth');

    const lenis = new Lenis({
      lerp: 0.072,
      wheelMultiplier: 0.86,
      smoothWheel: true,
      syncTouch: false,
      gestureOrientation: 'vertical',
      infinite: false,
      autoResize: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const handleScrollLock = (event: Event) => {
      const customEvent = event as CustomEvent<boolean>;
      if (customEvent.detail) {
        lenis.stop();
        rootEl.classList.add('lenis-stopped');
      } else {
        lenis.start();
        rootEl.classList.remove('lenis-stopped');
      }
    };
    const handleScrollTo = (event: Event) => {
      const { target, offset = 0, duration = 0.9, easing } =
        (event as CustomEvent<{
          target: HTMLElement | number | string;
          offset?: number;
          duration?: number;
          easing?: (t: number) => number;
        }>).detail ?? {};
      if (target !== undefined) {
        lenis.scrollTo(target, {
          offset,
          duration,
          ...(typeof easing === 'function' ? { easing } : {}),
        });
      }
    };
    window.addEventListener('sattvik:scroll-lock', handleScrollLock);
    window.addEventListener('sattvik:scroll-to', handleScrollTo);

    return () => {
      window.removeEventListener('sattvik:scroll-lock', handleScrollLock);
      window.removeEventListener('sattvik:scroll-to', handleScrollTo);
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      rootEl.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped');
    };
  }, []);

  useEffect(() => {
    currentRouteRef.current = currentRoute;
  }, [currentRoute]);

  const applyExactScroll = useCallback((targetY: number) => {
    const y = Math.max(0, Math.round(targetY));
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(y, { immediate: true, force: true });
    }
    window.scrollTo({
      top: y,
      left: 0,
      behavior: 'instant' as ScrollBehavior,
    });
  }, []);

  const scheduleExactScrollRestore = useCallback(
    (targetY: number) => {
      restoreCleanupRef.current?.();
      const y = Math.max(0, Math.round(targetY));
      isRestoringScrollRef.current = true;
      let stopped = false;

      const cancel = () => {
        if (stopped) return;
        stopped = true;
        window.removeEventListener('wheel', onUserScroll);
        window.removeEventListener('touchstart', onUserScroll);
        window.removeEventListener('keydown', onUserScroll);
        rafIds.forEach((id) => cancelAnimationFrame(id));
        timerIds.forEach((id) => window.clearTimeout(id));
        isRestoringScrollRef.current = false;
        pendingRestoreScrollRef.current = null;
      };

      const onUserScroll = () => cancel();
      window.addEventListener('wheel', onUserScroll, { passive: true });
      window.addEventListener('touchstart', onUserScroll, { passive: true });
      window.addEventListener('keydown', onUserScroll, { passive: true });

      const rafIds: number[] = [];
      const timerIds: number[] = [];

      const applyIfUnlocked = () => {
        if (stopped) return;
        applyExactScroll(y);
      };

      applyIfUnlocked();
      rafIds.push(
        requestAnimationFrame(() => {
          applyIfUnlocked();
          rafIds.push(requestAnimationFrame(applyIfUnlocked));
        })
      );
      timerIds.push(window.setTimeout(applyIfUnlocked, 70));
      timerIds.push(window.setTimeout(applyIfUnlocked, 180));
      timerIds.push(
        window.setTimeout(() => {
          applyIfUnlocked();
          cancel();
        }, 280)
      );

      restoreCleanupRef.current = cancel;
    },
    [applyExactScroll]
  );

  // Clean up any active scroll-restoration timers on unmount
  useEffect(() => {
    return () => restoreCleanupRef.current?.();
  }, []);

  // Track exact scroll position for whichever history entry & route is currently active
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleScroll = () => {
      if (isRestoringScrollRef.current) return;
      const y = Math.round(window.scrollY);
      scrollByKeyRef.current.set(activeHistoryKeyRef.current, y);
      lastRouteScrollYRef.current[currentRouteRef.current] = y;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Called via RouteMountHook when AnimatePresence mounts the active route
  const handleActiveRouteMount = useCallback(() => {
    if (pendingRestoreScrollRef.current !== null) {
      const targetY = pendingRestoreScrollRef.current;
      pendingRestoreScrollRef.current = null;
      scheduleExactScrollRestore(targetY);
      return;
    }
    if (pendingSectionIdRef.current) {
      return;
    }
    scheduleExactScrollRestore(0);
  }, [scheduleExactScrollRestore]);

  // Smoothly scroll to a requested in-page section (e.g., #how-it-works) across route changes
  useEffect(() => {
    if (!pendingSectionRequest) return;
    const targetId = pendingSectionRequest.id;
    let cancelled = false;
    let attempts = 0;

    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(targetId);
      if (el) {
        if (lenisRef.current) {
          lenisRef.current.resize();
          lenisRef.current.scrollTo(el, { offset: -80, duration: 0.9 });
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        pendingSectionIdRef.current = null;
        setPendingSectionRequest(null);
        return;
      }
      attempts += 1;
      if (attempts < 12) {
        window.setTimeout(tryScroll, 50);
      } else {
        pendingSectionIdRef.current = null;
        setPendingSectionRequest(null);
      }
    };

    const timer = window.setTimeout(tryScroll, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [pendingSectionRequest, currentRoute]);

  const saveCurrentScrollToHistory = useCallback(() => {
    if (typeof window === 'undefined') return 0;
    const y = Math.round(lenisRef.current?.scroll ?? window.scrollY);
    const currentKey = activeHistoryKeyRef.current;
    scrollByKeyRef.current.set(currentKey, y);
    lastRouteScrollYRef.current[currentRouteRef.current] = y;
    const existingState = (window.history.state ?? {}) as Partial<HistoryEntryState>;
    const currentUrl =
      window.location.pathname + window.location.search + window.location.hash;
    window.history.replaceState(
      {
        ...existingState,
        key: currentKey,
        route: currentRouteRef.current,
        scrollY: y,
      } satisfies HistoryEntryState,
      '',
      currentUrl
    );
    return y;
  }, []);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      restoreCleanupRef.current?.();
      const prevRoute = currentRouteRef.current;
      const state = (event.state ?? null) as Partial<HistoryEntryState> | null;
      const nextRoute = readRouteFromLocation();
      const nextSection = readSectionFromLocation();
      const nextSpecialty =
        readSpecialtyIdFromLocation() ?? (state?.specialtyId ?? null);
      const nextInsight =
        readInsightIdFromLocation() ?? (state?.insightId ?? null);
      const nextArea = nextRoute === 'home' ? readVrAreaFromLocation() : null;

      // Save the page scroll we are leaving in case the user presses Forward
      if (!isRestoringScrollRef.current) {
        const leavingY = Math.round(lenisRef.current?.scroll ?? window.scrollY);
        scrollByKeyRef.current.set(activeHistoryKeyRef.current, leavingY);
      }

      const incomingKey = state?.key ?? 'entry-0';
      activeHistoryKeyRef.current = incomingKey;

      const recordedScroll =
        typeof state?.scrollY === 'number'
          ? state.scrollY
          : scrollByKeyRef.current.get(incomingKey) ??
            lastRouteScrollYRef.current[nextRoute];

      setActiveVrArea(nextArea);
      if (nextSpecialty) {
        setActiveSpecialtyId(nextSpecialty);
      }
      if (nextInsight) {
        setActiveInsightId(nextInsight);
      }

      if (typeof recordedScroll === 'number') {
        pendingSectionIdRef.current = null;
        setPendingSectionRequest(null);
        if (prevRoute === nextRoute) {
          scheduleExactScrollRestore(recordedScroll);
        } else {
          pendingRestoreScrollRef.current = recordedScroll;
          isRestoringScrollRef.current = true;
        }
        setCurrentRoute(nextRoute);
        return;
      }

      if (nextSection) {
        pendingRestoreScrollRef.current = null;
        pendingSectionIdRef.current = nextSection;
        setPendingSectionRequest({ id: nextSection, nonce: Date.now() });
      } else {
        pendingRestoreScrollRef.current = null;
        pendingSectionIdRef.current = null;
        if (prevRoute === nextRoute && !nextArea) {
          applyExactScroll(0);
        }
      }

      setCurrentRoute(nextRoute);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [applyExactScroll, scheduleExactScrollRestore]);

  const navigate = (
    route: PageRoute,
    options?: {
      restoreHomeScroll?: boolean;
      vrArea?: string | null;
      sectionId?: string | null;
      specialtyId?: string | null;
      insightId?: string | null;
    }
  ) => {
    restoreCleanupRef.current?.();
    const prevRoute = currentRouteRef.current;
    saveCurrentScrollToHistory();

    const nextArea = route === 'home' ? options?.vrArea ?? null : null;
    const nextSpecialty =
      route === 'specialty-detail'
        ? options?.specialtyId ?? activeSpecialtyId
        : null;
    const nextInsight =
      route === 'insight-detail'
        ? options?.insightId ?? activeInsightId
        : null;

    const nextUrl = buildCleanUrl(route, {
      vrArea: nextArea,
      sectionId: options?.sectionId ?? null,
      specialtyId: nextSpecialty,
      insightId: nextInsight,
    });
    const currentUrl =
      window.location.pathname + window.location.search + window.location.hash;

    if (currentUrl !== nextUrl) {
      historyKeyCounterRef.current += 1;
      const nextKey = `entry-${historyKeyCounterRef.current}`;
      activeHistoryKeyRef.current = nextKey;
      scrollByKeyRef.current.set(nextKey, 0);

      window.history.pushState(
        {
          key: nextKey,
          route,
          vrArea: nextArea,
          sectionId: options?.sectionId ?? null,
          specialtyId: nextSpecialty,
          insightId: nextInsight,
          scrollY: 0,
        } satisfies HistoryEntryState,
        '',
        nextUrl
      );
    }

    setActiveVrArea(nextArea);
    if (nextSpecialty) {
      setActiveSpecialtyId(nextSpecialty);
    }
    if (nextInsight) {
      setActiveInsightId(nextInsight);
    }

    if (options?.sectionId) {
      pendingRestoreScrollRef.current = null;
      pendingSectionIdRef.current = options.sectionId;
      setPendingSectionRequest({ id: options.sectionId, nonce: Date.now() });
      setCurrentRoute(route);
      return;
    }

    pendingSectionIdRef.current = null;
    setPendingSectionRequest(null);

    if (route === 'home' && options?.restoreHomeScroll) {
      const targetY = lastRouteScrollYRef.current.home ?? 0;
      if (prevRoute === route) {
        scheduleExactScrollRestore(targetY);
      } else {
        pendingRestoreScrollRef.current = targetY;
        isRestoringScrollRef.current = true;
      }
      setCurrentRoute(route);
      return;
    }

    pendingRestoreScrollRef.current = null;
    if (prevRoute === route && !nextArea) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: false, force: true });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      }
    } else {
      applyExactScroll(0);
    }

    setCurrentRoute(route);
  };

  const handleBackToHome = () => {
    navigate('home', { restoreHomeScroll: true });
  };

  const handleRequestVrDemo = (topic?: string) => {
    trackSiteEvent('demo_click', window.location.pathname, topic || 'Header/Footer Demo CTA');
    setActiveIntent('vr-demo');
    if (topic) setPreselectedTopic(topic);
    navigate('contact');
  };

  const handleSelectContactAction = (
    intent: InquiryIntent,
    topic?: string | null,
    role?: string | null
  ) => {
    if (intent === 'vr-demo') {
      trackSiteEvent('demo_click', window.location.pathname, topic || 'Demo CTA');
    }
    setActiveIntent(intent);
    setPreselectedTopic(topic ?? null);
    setPreselectedRole(role ?? null);
    navigate('contact');
  };

  const isAdminView = currentRoute === 'admin';

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#EDF1F6] text-site-ink antialiased transition-colors duration-200">
        {!isAdminView && (
          <>
            <a href="#main-content" className="visually-hidden skip-link">
              Skip to main content
            </a>
            <LinenGrainLayer />
            <EditorialPointerCursor />

            <SiteNavbar
              currentRoute={currentRoute}
              activeVrArea={activeVrArea}
              onNavigate={navigate}
              onRequestVrDemo={() => handleRequestVrDemo()}
            />
          </>
        )}

        <main id="main-content" tabIndex={-1} className="relative z-20 flex-1 outline-none">
          <div
            key={`${currentRoute}-${currentRoute === 'specialty-detail' ? activeSpecialtyId : currentRoute === 'insight-detail' ? activeInsightId : ''}`}
          >
            <RouteMountHook onMount={handleActiveRouteMount} />
            {currentRoute === 'home' && (
                <HomePage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  initialVrArea={activeVrArea}
                  onVrAreaConsumed={() => setActiveVrArea(null)}
                />
              )}

              {currentRoute === 'specialties' && (
                <SpecialtiesHubPage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'specialty-detail' && (
                <SpecialtyDetailPage
                  specialtyId={activeSpecialtyId}
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'challenge' && (
                <ChallengePage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'healthcare-facilities' && (
                <HealthcareFacilitiesPage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'private-practices' && (
                <PrivatePracticesPage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'rehab-centers' && (
                <RehabCentersPage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'corporate-wellness' && (
                <CorporateWellnessPage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'about' && (
                <AboutUsPage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'blogs' && (
                <BlogsPage
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'insight-detail' && (
                <InsightDetailPage
                  insightId={activeInsightId}
                  onNavigate={navigate}
                  onSelectContactAction={handleSelectContactAction}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'contact' && (
                <ContactUsPage
                  activeIntent={activeIntent}
                  onChangeIntent={setActiveIntent}
                  preselectedTopic={preselectedTopic}
                  preselectedRole={preselectedRole}
                  onClearPreselectedTopic={() => {
                    setPreselectedTopic(null);
                    setPreselectedRole(null);
                  }}
                  onNavigate={navigate}
                  onBackHome={handleBackToHome}
                />
              )}

              {currentRoute === 'admin' && (
                <Suspense
                  fallback={
                    <div className="min-h-screen w-full bg-[#EDF1F6]" />
                  }
                >
                  <AdminDashboardPage onNavigate={navigate} />
                </Suspense>
              )}

              {currentRoute === 'not-found' && (
                <NotFoundPage
                  onNavigate={navigate}
                  onBackHome={handleBackToHome}
                />
              )}
          </div>
        </main>

        {!isAdminView && (
          <>
            <SiteFooter
              onNavigate={navigate}
              onRequestVrDemo={() => handleRequestVrDemo()}
            />

            <FloatingWhatsAppWidget
              onNavigate={navigate}
              onRequestVrDemo={() => handleRequestVrDemo()}
            />

            <SpotlightSearchModal onNavigate={navigate} />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
