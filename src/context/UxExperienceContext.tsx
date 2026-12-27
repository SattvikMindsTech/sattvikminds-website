import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface CopyToastState {
  id: number;
  label: string;
}

interface UxExperienceContextValue {
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  copyWithToast: (value: string, label?: string) => void;
}

const UxExperienceContext = createContext<UxExperienceContextValue | null>(null);

export function UxExperienceProvider({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [copyToast, setCopyToast] = useState<CopyToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      delete document.documentElement.dataset.calmMotion;
    }
    try {
      window.localStorage.removeItem('sattvikminds_calm_motion');
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Spotlight Search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  const copyWithToast = useCallback((value: string, label?: string) => {
    const fallbackCopy = () => {
      try {
        const el = document.createElement('textarea');
        el.value = value;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      } catch {
        // Ignore clipboard failure
      }
    };

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setCopyToast({
      id: Date.now(),
      label: label || `Copied ${value}`,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setCopyToast(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      searchOpen,
      openSearch,
      closeSearch,
      copyWithToast,
    }),
    [searchOpen, openSearch, closeSearch, copyWithToast]
  );

  return (
    <UxExperienceContext.Provider value={contextValue}>
      {children}

      {/* Global Subtle One-Click Copy Toast */}
      <AnimatePresence>
        {copyToast && (
          <motion.div
            key={copyToast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-5 bottom-20 z-[120] inline-flex items-center gap-2 rounded-full border border-site-accent-lime/45 bg-site-dark px-4 py-2.5 text-[13px] font-medium text-white shadow-[0_14px_34px_rgba(22,50,79,0.28)] md:bottom-6"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-site-accent-lime text-site-ink">
              <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
            </span>
            <span>{copyToast.label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </UxExperienceContext.Provider>
  );
}

export function useUxExperience(): UxExperienceContextValue {
  const ctx = useContext(UxExperienceContext);
  if (!ctx) {
    return {
      searchOpen: false,
      openSearch: () => {},
      closeSearch: () => {},
      copyWithToast: () => {},
    };
  }
  return ctx;
}
