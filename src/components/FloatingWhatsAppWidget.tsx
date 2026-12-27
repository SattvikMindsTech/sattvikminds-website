import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCheck, SendHorizontal, X } from 'lucide-react';
import { BRAND_DETAILS, CRISIS_HELPLINE } from '../data/sattvikData';
import { trackSiteEvent } from '../utils/adminClient';
import { EDITORIAL_EASE } from './LuxuryPrimitives';
import type { PageRoute } from './SiteChrome';

interface FloatingWhatsAppWidgetProps {
  onNavigate: (route: PageRoute) => void;
  onRequestVrDemo?: () => void;
}

interface WhatsAppQuickOption {
  id: string;
  label: string;
  prefillMessage: string;
}

const WHATSAPP_QUICK_OPTIONS: WhatsAppQuickOption[] = [
  {
    id: 'demo',
    label: 'Book a Clinic / Hospital VR Demo',
    prefillMessage:
      "Hi SattvikMinds, we'd like to schedule a live VR therapy demo for our clinic or hospital.",
  },
  {
    id: 'kit',
    label: 'Standalone Kit & Onboarding',
    prefillMessage:
      "Hi SattvikMinds, please share details on the standalone VR kit, clinician training, and onboarding.",
  },
  {
    id: 'workshop',
    label: 'Corporate / Institutional Workshop',
    prefillMessage:
      "Hi SattvikMinds, we'd like to inquire about a mental wellness VR workshop for our organization.",
  },
];

function WhatsAppGlyph({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .1 5.37.1 11.96c0 2.11.55 4.17 1.6 5.99L0 24l6.22-1.63a11.93 11.93 0 0 0 5.83 1.49h.01c6.59 0 11.96-5.37 11.96-11.96 0-3.2-1.24-6.2-3.5-8.42Zm-8.46 18.36h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.69.97.99-3.6-.24-.37a9.89 9.89 0 0 1-1.52-5.28c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.47-4.45 9.88-9.93 9.88Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

function TypingDots({ reduced }: { reduced: boolean }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[0, 1, 2].map((dotIndex) => (
        <motion.span
          key={dotIndex}
          animate={
            reduced
              ? undefined
              : { y: [0, -2.5, 0], opacity: [0.45, 1, 0.45] }
          }
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: dotIndex * 0.16,
            ease: 'easeInOut',
          }}
          className="inline-block h-1.5 w-1.5 rounded-full bg-[#25D366]"
        />
      ))}
    </span>
  );
}

function WhatsAppWallpaperPattern() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-[#8B7D6B] opacity-[0.1]"
    >
      <defs>
        <pattern
          id="sm-wa-doodle-pattern"
          width="76"
          height="76"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M12 12h14a3.5 3.5 0 0 1 3.5 3.5v7a3.5 3.5 0 0 1-3.5 3.5h-8l-4 3.5V26h-2a3.5 3.5 0 0 1-3.5-3.5v-7A3.5 3.5 0 0 1 12 12Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M48 22c0-6 5-10 12-10 0 7-4.5 12-12 12Zm0 0 7.5-7.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="42"
            y="46"
            width="20"
            height="12"
            rx="4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <circle
            cx="19"
            cy="56"
            r="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#sm-wa-doodle-pattern)" />
    </svg>
  );
}

function buildWhatsAppHref(message: string) {
  return `https://wa.me/${BRAND_DETAILS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function FloatingWhatsAppWidget({
  onNavigate,
}: FloatingWhatsAppWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [isNearFooterBottom, setIsNearFooterBottom] = useState(false);
  const [draftMessage, setDraftMessage] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const sendLinkRef = useRef<HTMLAnchorElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    let rafId = 0;

    const checkFooterProximity = () => {
      rafId = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const docH = document.documentElement.scrollHeight;
      setIsNearFooterBottom(y + vh >= docH - 110);
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(checkFooterProximity);
      }
    };

    checkFooterProximity();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const currentTimeLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
    } catch {
      return 'Now';
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setIsChatTyping(false);
      return;
    }

    setIsChatTyping(true);
    trackSiteEvent('whatsapp_open', window.location.pathname, 'WhatsApp Desk');
    const timer = window.setTimeout(
      () => setIsChatTyping(false),
      prefersReducedMotion ? 250 : 850
    );

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen, prefersReducedMotion]);

  const showExpandedLabel = isHovered || isOpen;

  const composerMessage =
    draftMessage.trim() ||
    "Hi SattvikMinds, I'd like to connect with your team regarding clinician-led VR Therapy.";

  const handleComposerSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendLinkRef.current?.click();
    setDraftMessage('');
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className={`fixed right-4 z-40 flex flex-col items-end transition-[bottom] duration-300 ease-out sm:right-6 ${
        isNearFooterBottom ? 'bottom-16 sm:bottom-18' : 'bottom-4 sm:bottom-5'
      }`}
    >
      {/* =====================================================================
          HOVER TYPING PREVIEW ("SattvikMinds Desk is typing...") BEFORE CHAT OPENS
          ===================================================================== */}
      <AnimatePresence>
        {isHovered && !isOpen && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 4, scale: 0.96 }
            }
            transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
            className="mb-2 flex items-center gap-2 rounded-[14px] rounded-br-none border border-black/10 bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#111B21] shadow-[0_12px_28px_-10px_rgba(11,20,26,0.28)]"
          >
            <TypingDots reduced={prefersReducedMotion} />
            <span className="whitespace-nowrap text-[#075E54]">
              SattvikMinds Desk is typing...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          COMPACT WHATSAPP CHAT WALL DIALOG (FITS CLEANLY IN VIEWPORT)
          ===================================================================== */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="WhatsApp Desk chat"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.97 }
            }
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="mb-2.5 flex max-h-[calc(100svh-5.75rem)] w-[calc(100vw-2rem)] max-w-[300px] flex-col overflow-hidden rounded-[20px] border border-black/12 bg-[#EFEAE2] shadow-[0_22px_54px_-14px_rgba(11,20,26,0.4)] sm:max-w-[312px]"
          >
            {/* 1. Compact WhatsApp Header (#075E54) — Neutral status, zero phone number */}
            <div className="flex shrink-0 items-center justify-between gap-2.5 bg-[#075E54] px-3.5 py-2.5 text-white">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#16324F] ring-1 ring-white/25">
                  <span className="font-display text-[11px] font-semibold tracking-[-0.03em] text-white">
                    SM
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 h-2 w-2 rounded-full border border-[#075E54] bg-[#25D366]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="truncate font-display text-[13.5px] font-semibold leading-tight text-white">
                      {BRAND_DETAILS.name}
                    </p>
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 text-[#53BDEB]"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <p className="mt-0.5 truncate text-[10.5px] text-white/80">
                    {isChatTyping ? (
                      <span className="font-medium text-[#A7F3D0]">
                        SattvikMinds Desk is typing...
                      </span>
                    ) : (
                      'Clinical & demo desk'
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close WhatsApp chat"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/12 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 2. Scrollable WhatsApp Wallpaper & Chat Bubbles */}
            <div className="relative min-h-0 flex-1 overflow-y-auto bg-[#EFEAE2] px-3 py-2.5">
              <WhatsAppWallpaperPattern />

              <div className="relative z-10 flex flex-col gap-2">
                {/* Date pill */}
                <div className="flex justify-center">
                  <span className="rounded-md bg-white/92 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#54656F] shadow-[0_1px_1px_rgba(11,20,26,0.08)]">
                    Today
                  </span>
                </div>

                {isChatTyping ? (
                  <div className="relative inline-flex max-w-[85%] items-center gap-2 self-start rounded-[10px] rounded-tl-none bg-white px-3 py-2 text-[#111B21] shadow-[0_1px_2px_rgba(11,20,26,0.14)]">
                    <span
                      aria-hidden="true"
                      className="absolute top-0 -left-1.5 h-0 w-0 border-t-[7px] border-l-[7px] border-t-white border-l-transparent"
                    />
                    <TypingDots reduced={prefersReducedMotion} />
                    <span className="text-[11.5px] font-medium text-[#54656F]">
                      SattvikMinds Desk is typing...
                    </span>
                  </div>
                ) : (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="flex flex-col gap-2"
                  >
                    {/* Incoming Chat Bubble */}
                    <div className="relative max-w-[92%] self-start rounded-[10px] rounded-tl-none bg-white px-3 py-2 text-[#111B21] shadow-[0_1px_2px_rgba(11,20,26,0.14)]">
                      <span
                        aria-hidden="true"
                        className="absolute top-0 -left-1.5 h-0 w-0 border-t-[7px] border-l-[7px] border-t-white border-l-transparent"
                      />
                      <p className="text-[10.5px] font-semibold text-[#075E54]">
                        {BRAND_DETAILS.name} Desk
                      </p>
                      <p className="mt-0.5 text-[12px] leading-[1.38] text-[#111B21]">
                        Namaste! How can we assist your clinic, hospital, or team today?
                      </p>
                      <div className="mt-0.5 flex items-center justify-end text-[9.5px] text-[#667781]">
                        <span>{currentTimeLabel}</span>
                      </div>
                    </div>

                    {/* Compact Quick Reply Outgoing-Style Green Bubbles */}
                    <div className="flex flex-col items-end gap-1.5 pt-0.5">
                      {WHATSAPP_QUICK_OPTIONS.map((option) => (
                        <a
                          key={option.id}
                          href={buildWhatsAppHref(option.prefillMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setIsOpen(false)}
                          className="inline-flex max-w-[94%] items-center gap-1.5 rounded-[10px] rounded-tr-none bg-[#D9FDD3] px-2.5 py-1.5 text-[11.5px] font-medium leading-[1.3] text-[#111B21] shadow-[0_1px_2px_rgba(11,20,26,0.14)] transition-colors hover:bg-[#C6F6BF]"
                        >
                          <span>{option.label}</span>
                          <CheckCheck className="h-3 w-3 shrink-0 text-[#53BDEB]" />
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* 3. Compact WhatsApp Composer Bar (#F0F2F5) */}
            <form
              onSubmit={handleComposerSubmit}
              className="flex shrink-0 items-center gap-1.5 bg-[#F0F2F5] px-2.5 py-2"
            >
              <input
                type="text"
                value={draftMessage}
                onChange={(e) => setDraftMessage(e.target.value)}
                placeholder="Type a message..."
                aria-label="Type your WhatsApp message"
                className="h-8.5 min-w-0 flex-1 rounded-full bg-white px-3.5 text-[12px] text-[#111B21] placeholder:text-[#667781] shadow-[0_1px_1px_rgba(11,20,26,0.06)] focus:outline-none focus:ring-1 focus:ring-[#00A884]"
              />
              <a
                ref={sendLinkRef}
                href={buildWhatsAppHref(composerMessage)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setDraftMessage('');
                  setIsOpen(false);
                }}
                aria-label="Send message on WhatsApp"
                className="inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full bg-[#00A884] text-white shadow-xs transition-colors hover:bg-[#008F70]"
              >
                <SendHorizontal className="h-3.5 w-3.5 translate-x-[0.5px]" />
              </a>
            </form>

            {/* Compact Safety Footer */}
            <div className="shrink-0 border-t border-black/8 bg-[#E9EDF0] px-3 py-1.5 text-center text-[10px] leading-[1.35] text-[#54656F]">
              24×7 Crisis Helpline:{' '}
              <a
                href={`tel:${CRISIS_HELPLINE.primaryNumber}`}
                className="font-medium text-[#075E54] underline underline-offset-2"
              >
                Tele-MANAS {CRISIS_HELPLINE.primaryNumber}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          DESKTOP: SYMBOL-ONLY TRIGGER THAT EXPANDS LEFT -> "WhatsApp Desk"
          ===================================================================== */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        aria-expanded={isOpen}
        aria-label={
          isOpen ? 'Close WhatsApp chat' : 'Open WhatsApp Desk chat'
        }
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        className={`group hidden sm:flex h-[50px] items-center justify-end rounded-full transition-colors duration-200 cursor-pointer ${
          showExpandedLabel
            ? 'bg-[#075E54] pl-3.5 pr-1 shadow-[0_16px_34px_-10px_rgba(7,94,84,0.55)] ring-1 ring-white/15'
            : 'bg-transparent p-0'
        }`}
      >
        <motion.span
          initial={false}
          animate={{
            width: showExpandedLabel ? 'auto' : 0,
            opacity: showExpandedLabel ? 1 : 0,
            marginRight: showExpandedLabel ? 8 : 0,
          }}
          transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
          className="overflow-hidden whitespace-nowrap text-[12.5px] font-medium tracking-[-0.01em] text-white"
        >
          WhatsApp Desk
        </motion.span>

        <span className="relative inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-[0_12px_26px_-6px_rgba(18,140,126,0.55)] ring-2 ring-white/85 transition-transform duration-200 group-hover:scale-105">
          {isOpen ? (
            <X className="h-4.5 w-4.5 text-white" />
          ) : (
            <WhatsAppGlyph className="h-5.5 w-5.5" />
          )}
        </span>
      </motion.button>

      {/* =====================================================================
          MOBILE (<640px): WHATSAPP BUTTON ONLY
          ===================================================================== */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={
          isOpen ? 'Close WhatsApp chat' : 'Open WhatsApp Desk chat'
        }
        className="flex sm:hidden h-[46px] w-[46px] items-center justify-center rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-[0_12px_26px_-6px_rgba(18,140,126,0.55)] ring-2 ring-white/85 transition-transform active:scale-95 cursor-pointer"
      >
        {isOpen ? (
          <X className="h-4.5 w-4.5 text-white" />
        ) : (
          <WhatsAppGlyph className="h-5.5 w-5.5" />
        )}
      </button>
    </div>
  );
}
