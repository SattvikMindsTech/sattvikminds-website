import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from './LuxuryPrimitives';

interface SectionItem {
  id: string;
  label: string;
}

const HOME_SECTIONS: SectionItem[] = [
  { id: 'about-manifesto', label: 'About' },
  { id: 'who-its-for', label: 'Care Settings' },
  { id: 'clinical-gap', label: 'Care Gap' },
  { id: 'environments-preview', label: 'VR Modules' },
  { id: 'learn-vr-therapy', label: 'Toolkit' },
  { id: 'how-it-works', label: 'Session Flow' },
  { id: 'global-vr-evidence', label: 'Global Evidence' },
  { id: 'faq', label: 'FAQ' },
];

export function SectionProgressRail() {
  const [activeId, setActiveId] = useState<string>('about-manifesto');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    let rafId = 0;

    const evaluateSections = () => {
      rafId = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      const pastHero = y > vh * 0.55;
      const inFooter = y + vh >= docHeight - 360;

      const probeLine = vh * 0.42;
      let bestId = HOME_SECTIONS[0].id;
      let bestDistance = Infinity;

      for (const section of HOME_SECTIONS) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeLine && rect.bottom >= probeLine * 0.4) {
          bestId = section.id;
          bestDistance = 0;
          break;
        }
        const dist = Math.abs(rect.top - probeLine);
        if (dist < bestDistance) {
          bestDistance = dist;
          bestId = section.id;
        }
      }

      setActiveId(bestId);
      // Hide rail inside the full-viewport interactive 3D hallway/headset stage so HUD controls are never clipped
      setVisible(pastHero && !inFooter && bestId !== 'environments-preview');
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateSections);
      }
    };

    evaluateSections();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (document.documentElement.classList.contains('lenis-smooth')) {
      window.dispatchEvent(
        new CustomEvent('sattvik:scroll-to', {
          detail: { target, offset: -24, duration: 0.9 },
        })
      );
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Page sections"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
          className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-1 rounded-full border border-site-border bg-white/88 px-2 py-2.5 shadow-[0_8px_24px_-10px_rgba(17,24,74,0.18)] backdrop-blur-md xl:flex"
        >
          {HOME_SECTIONS.map((item) => {
            const isActive = activeId === item.id;
            const showLabel = hoveredId === item.id;
            return (
              <div
                key={item.id}
                className="relative flex items-center justify-end"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <AnimatePresence>
                  {showLabel && (
                    <motion.span
                      initial={{ opacity: 0, x: 4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 4 }}
                      transition={{ duration: 0.14 }}
                      className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 rounded-full bg-site-dark px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-white shadow-md"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  aria-label={`Jump to ${item.label}`}
                  aria-current={isActive ? 'true' : undefined}
                  className="flex h-6 w-6 items-center justify-center rounded-full cursor-pointer"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      isActive
                        ? 'h-2.5 w-2.5 bg-site-primary ring-2 ring-site-accent-spark'
                        : 'h-1.5 w-1.5 bg-site-ink/28 hover:bg-site-primary/70'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
