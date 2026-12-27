import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion';

export const EDITORIAL_EASE: [number, number, number, number] = [
  0.16, 1, 0.3, 1,
];

/* Subtle Scroll-Triggered Parallax Media Wrapper */
interface ParallaxMediaProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  scale?: number;
}

export function ParallaxMedia({
  children,
  className = '',
}: ParallaxMediaProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="h-full w-full">{children}</div>
    </div>
  );
}

/* Shared Reusable Framer Motion Entrance Variants (Compositor-Only Transform + Opacity) */
export const fadeInUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EDITORIAL_EASE,
    },
  },
};

export const staggeredContainerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.03,
    },
  },
};

export const staggeredChildVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: EDITORIAL_EASE,
    },
  },
};

/* 1. Viewport Staggered Blur-to-Clear Text Reveal (Words or Characters) */
interface BlurTextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  mode?: 'word' | 'char';
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  accentWord?: string;
  accentClassName?: string;
}

export function BlurTextReveal({
  text,
  as = 'h2',
  mode = 'word',
  className = '',
  delay = 0,
  stagger,
  immediate = false,
  accentWord,
  accentClassName = 'italic font-normal text-site-accent',
}: BlurTextRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = as;

  if (prefersReducedMotion) {
    if (!accentWord) {
      return <Tag className={className}>{text}</Tag>;
    }
    const words = text.split(' ');
    return (
      <Tag className={className}>
        {words.map((word, idx) => {
          const isAccent =
            word.toLowerCase().replace(/[^a-z-]/g, '') ===
            accentWord.toLowerCase().replace(/[^a-z-]/g, '');
          return (
            <span key={`${word}-${idx}`}>
              <span className={isAccent ? accentClassName : undefined}>
                {word}
              </span>
              {idx < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </Tag>
    );
  }

  const tokens = text.split(' ');
  const resolvedStagger = stagger ?? (mode === 'char' ? 0.022 : 0.03);

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: resolvedStagger,
        delayChildren: delay,
      },
    },
  };

  const tokenVariants: Variants = {
    hidden: {
      opacity: 0,
      y: mode === 'char' ? 5 : 8,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: mode === 'char' ? 0.28 : 0.36,
        ease: EDITORIAL_EASE,
      },
    },
  };

  return (
    <Tag className={className} aria-label={text}>
      <motion.span
        aria-hidden="true"
        variants={containerVariants}
        initial="hidden"
        {...(immediate
          ? { animate: 'visible' }
          : { whileInView: 'visible', viewport: { once: true, amount: 'some' } })}
        className="inline"
      >
        {tokens.map((token, idx) => {
          const isAccent =
            accentWord &&
            token.toLowerCase().replace(/[^a-z-]/g, '') ===
              accentWord.toLowerCase().replace(/[^a-z-]/g, '');

          return (
            <span key={`${token}-${idx}`} className="inline">
              <motion.span
                variants={tokenVariants}
                className={`inline-block ${
                  isAccent ? accentClassName : ''
                }`}
              >
                {token}
              </motion.span>
              {idx < tokens.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}

/* 2. Viewport Smooth Paragraph / Block Text Reveal (Compositor-Only) */
interface BlurParagraphRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export function BlurParagraphReveal({
  children,
  className = '',
  delay = 0.08,
  immediate = false,
}: BlurParagraphRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : {
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 'some' },
          })}
      transition={{ duration: 0.52, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* 3. Reusable Fade-In-Up Section / Container Wrapper */
interface FadeInUpProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function FadeInUp({
  children,
  delay = 0,
  className = '',
}: FadeInUpProps) {
  return (
    <motion.div
      variants={fadeInUpVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.68, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const EditorialReveal = FadeInUp;

/* 3b. Subtle Scroll-Triggered Major Section Fade-In (Compositor-Only, Reduced-Motion Safe) */
interface SectionFadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function SectionFadeIn({
  children,
  className = '',
  delay = 0,
  yOffset = 12,
}: SectionFadeInProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* 3c. Thin Editorial Horizontal Section Separator using --color-ink-muted */
interface SectionSeparatorProps {
  className?: string;
  contained?: boolean;
}

export function SectionSeparator({
  className = '',
  contained = true,
}: SectionSeparatorProps) {
  const prefersReducedMotion = useReducedMotion();

  const hairlineStyle = {
    backgroundColor: 'var(--color-ink-muted)',
    maskImage:
      'linear-gradient(90deg, transparent 0%, black 7%, black 93%, transparent 100%)',
    WebkitMaskImage:
      'linear-gradient(90deg, transparent 0%, black 7%, black 93%, transparent 100%)',
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 z-10 ${className}`}
    >
      <div
        className={
          contained ? 'mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8' : 'w-full'
        }
      >
        {prefersReducedMotion ? (
          <div className="h-px w-full opacity-[0.24]" style={hairlineStyle} />
        ) : (
          <motion.div
            initial={{ opacity: 0, scaleX: 0.94 }}
            whileInView={{ opacity: 0.24, scaleX: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
            className="h-px w-full origin-center will-change-[transform,opacity]"
            style={hairlineStyle}
          />
        )}
      </div>
    </div>
  );
}

/* 4. Reusable Staggered-Children Container & Item */
interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}

export function StaggerGroup({
  children,
  className = '',
  stagger = 0.085,
  delayChildren = 0.05,
}: StaggerGroupProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className = '' }: StaggerItemProps) {
  return (
    <motion.div variants={staggeredChildVariants} className={className}>
      {children}
    </motion.div>
  );
}

/* 5. Tactile Magnetic Button (subtle editorial spring tracking) */
interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  className?: string;
}

export function MagneticButton({
  children,
  onClick,
  type = 'button',
  className = '',
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    x.set(relX * 0.14);
    y.set(relY * 0.18);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.98 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

/* 6. Masked Editorial Line Reveal with Blur-to-Clear Focus Pull */
interface RevealLineProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function RevealLine({
  children,
  delay = 0,
  className = '',
}: RevealLineProps) {
  return (
    <span className={`block overflow-hidden py-0.5 ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{
          duration: 0.65,
          delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* 7. Architectural Museum Spotlight Card (whisper-subtle pointer luminance) */
interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  dark?: boolean;
}

export function SpotlightCard({
  children,
  className = '',
  dark = false,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, active: false });

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSpot({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: dark
            ? `radial-gradient(420px circle at ${spot.x}px ${spot.y}px, color-mix(in srgb, var(--sm-dark-highlight) 12%, transparent), transparent 65%)`
            : `radial-gradient(420px circle at ${spot.x}px ${spot.y}px, color-mix(in srgb, var(--sm-primary) 7%, transparent), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/* 8. Tactile Organic Linen Paper Layer (No expensive full-screen blend compositing) */
export function LinenGrainLayer() {
  return null;
}

/* 10. Architectural Curtain Image Reveal (Clip-Path Unveil + Gentle Zoom Settle) */
interface CurtainMediaRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  cursorLabel?: string;
}

export function CurtainMediaReveal({
  children,
  className = '',
  delay = 0.06,
  immediate = false,
  cursorLabel,
}: CurtainMediaRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className={className} data-cursor={cursorLabel}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-cursor={cursorLabel}
      initial={{
        clipPath: 'inset(12% 0% 0% 0% round 28px)',
        opacity: 0.25,
      }}
      {...(immediate
        ? {
            animate: {
              clipPath: 'inset(0% 0% 0% 0% round 28px)',
              opacity: 1,
            },
          }
        : {
            whileInView: {
              clipPath: 'inset(0% 0% 0% 0% round 28px)',
              opacity: 1,
            },
            viewport: { once: true, amount: 'some' },
          })}
      transition={{ duration: 0.92, delay, ease: EDITORIAL_EASE }}
      className={`will-change-[clip-path,opacity] ${className}`}
    >
      <motion.div
        initial={{ scale: 1.08 }}
        {...(immediate
          ? { animate: { scale: 1 } }
          : {
              whileInView: { scale: 1 },
              viewport: { once: true, amount: 'some' },
            })}
        transition={{ duration: 1.08, delay, ease: EDITORIAL_EASE }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* 11. Scroll-Driven Expanding Dark Architectural Studio Portal */
interface ExpandingStudioPortalProps {
  children: ReactNode;
  id?: string;
  className?: string;
}

export function ExpandingStudioPortal({
  children,
  id,
  className = '',
}: ExpandingStudioPortalProps) {
  const portalRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: portalRef,
    offset: ['start end', 'start 0.18'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
  });

  const scale = useTransform(smoothProgress, [0, 1], [0.945, 1]);
  const borderRadius = useTransform(smoothProgress, [0, 1], [42, 0]);

  return (
    <div id={id} ref={portalRef} className="bg-site-canvas overflow-x-clip">
      <motion.div
        style={prefersReducedMotion ? undefined : { scale, borderRadius }}
        className={`relative overflow-hidden will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* 12. Delicate Custom Hairline Botanical / Breath-Wave Chapter Signature */
interface BotanicalWaveDividerProps {
  dark?: boolean;
  className?: string;
}

export function BotanicalWaveDivider({
  dark = false,
  className = '',
}: BotanicalWaveDividerProps) {
  const prefersReducedMotion = useReducedMotion();
  const lineStroke = dark ? 'var(--sm-dark-border)' : 'var(--sm-border-strong)';
  const accentStroke = dark ? 'var(--sm-accent-dark)' : 'var(--sm-primary)';

  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex max-w-[1200px] items-center justify-center px-5 sm:px-8 ${className}`}
    >
      <svg
        viewBox="0 0 960 36"
        className="h-7 w-full max-w-[780px] overflow-visible"
        fill="none"
      >
        <motion.path
          d="M 12 18 C 145 18, 225 9, 340 18 C 398 22.5, 434 18, 456 18"
          stroke={lineStroke}
          strokeWidth="1"
          strokeLinecap="round"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
        />
        <motion.path
          d="M 948 18 C 815 18, 735 27, 620 18 C 562 13.5, 526 18, 504 18"
          stroke={lineStroke}
          strokeWidth="1"
          strokeLinecap="round"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
        />
        <motion.path
          d="M 480 6 C 487 12, 487 24, 480 30 C 473 24, 473 12, 480 6 Z"
          stroke={accentStroke}
          strokeWidth="1.15"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, delay: 0.25, ease: EDITORIAL_EASE }}
        />
        <motion.path
          d="M 465 18 C 470 13, 476 14, 480 22 C 484 14, 490 13, 495 18"
          stroke={accentStroke}
          strokeWidth="1"
          strokeLinecap="round"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, delay: 0.35, ease: EDITORIAL_EASE }}
        />
      </svg>
    </div>
  );
}

/* 13. Minimal Context-Aware Desktop Hover Cursor (Zero Touch Overhead) */
export function EditorialPointerCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const smoothX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;
    if (!finePointer) return;
    setEnabled(true);

    const onMove = (event: PointerEvent) => {
      rawX.set(event.clientX + 16);
      rawY.set(event.clientY + 16);
      const target = event.target as HTMLElement | null;
      const cueEl = target?.closest?.('[data-cursor]') as HTMLElement | null;
      const nextLabel = cueEl?.getAttribute('data-cursor') || null;
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onLeave = () => {
      setLabel(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [prefersReducedMotion, rawX, rawY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: smoothX, y: smoothY }}
      animate={{
        opacity: label ? 1 : 0,
        scale: label ? 1 : 0.85,
      }}
      transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden md:inline-flex items-center rounded-full bg-site-dark px-3.5 py-1.5 text-[11px] font-medium text-site-canvas shadow-[0_10px_28px_rgba(0,0,0,0.28)] will-change-transform"
    >
      {label || ''}
    </motion.div>
  );
}

/* 14. Subtle Animated "Submitted" Checkmark Ring (Compositor + SVG Stroke Draw-In) */
export function SubmittedCheckmark({ size = 40 }: { size?: number }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { scale: 0.78, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
      style={{ width: size, height: size }}
      className="relative inline-flex shrink-0 items-center justify-center rounded-full bg-site-tint text-site-primary ring-1 ring-site-primary/25"
    >
      <svg
        viewBox="0 0 24 24"
        width={Math.round(size * 0.54)}
        height={Math.round(size * 0.54)}
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M5 12.5L9.8 17.2L19 7.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.1, ease: EDITORIAL_EASE }}
        />
      </svg>
    </motion.div>
  );
}

/* 15. Reassuring Floating "Request Submitted" Toast Notification */
interface SubmissionToastProps {
  visible: boolean;
  title?: string;
  referenceId?: string;
  message: string;
  onClose: () => void;
}

export function SubmissionToast({
  visible,
  title = 'Request Submitted',
  referenceId,
  message,
  onClose,
}: SubmissionToastProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(onClose, 6500);
    return () => window.clearTimeout(timer);
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
      className="fixed right-3 bottom-16 z-[80] w-[calc(100%-1.5rem)] max-w-sm rounded-2xl border border-site-primary/45 bg-site-dark p-4 text-site-canvas shadow-[0_22px_54px_rgba(0,0,0,0.34)] sm:right-5 sm:bottom-20"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-site-primary text-white">
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M5 12.5L9.8 17.2L19 7.5"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={prefersReducedMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.08, ease: EDITORIAL_EASE }}
            />
          </svg>
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-serif text-sm font-medium text-white">
              {title}
            </p>
            {referenceId && (
              <span className="text-[10px] font-medium tabular-nums text-site-accent-dark">
                {referenceId}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-site-dark-text">
            {message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-site-dark-highlight/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <span aria-hidden="true" className="text-sm leading-none">
            ×
          </span>
        </button>
      </div>
    </motion.div>
  );
}

interface SectionKickerProps {
  label: string;
  dark?: boolean;
  className?: string;
}

export function SectionKicker({
  label,
  dark = false,
  className = '',
}: SectionKickerProps) {
  const parts = label.split('·').map((part) => part.trim());
  const firstPart = parts[0] || '';
  const hasNumber = /^\d+$/.test(firstPart) && parts.length > 1;
  const paddedNumber = hasNumber
    ? String(parseInt(firstPart, 10)).padStart(2, '0')
    : '';
  const textPart = hasNumber ? parts.slice(1).join(' · ') : label;

  return (
    <p
      className={`ws-kicker inline-flex items-center gap-2 text-[13.5px] font-semibold leading-[1.4] tracking-[0.01em] tabular-nums ${
        dark ? 'text-site-dark-highlight' : 'text-site-accent'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          dark ? 'bg-site-accent-spark' : 'bg-site-accent-spark ring-1 ring-site-primary/25'
        }`}
      />
      <span>{hasNumber ? `${paddedNumber} · ${textPart}` : label}</span>
    </p>
  );
}

/* Unified Pill CTA Primitives — Consistent height, radius, stroke, and hover craft */
interface ActionPillButtonProps {
  label: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'light' | 'secondary' | 'ghost-dark';
  size?: 'sm' | 'md';
  icon?: ReactNode;
  className?: string;
}

export function ActionPillButton({
  label,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
}: ActionPillButtonProps) {
  const sizeClass =
    size === 'sm'
      ? 'min-h-[40px] px-4 py-2 text-[13px]'
      : 'min-h-[46px] px-5 py-2.5 text-[14px]';

  const variantClass =
    variant === 'primary'
      ? 'bg-site-primary text-white shadow-[0_12px_28px_-10px_rgba(17,24,74,0.38)] hover:bg-site-primary-hover'
      : variant === 'light'
        ? 'bg-white text-site-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,0.35)] hover:bg-site-surface'
        : variant === 'ghost-dark'
          ? 'border border-white/40 bg-white/12 text-white backdrop-blur-md hover:border-white/75 hover:bg-white/20'
          : 'border border-site-border-strong bg-white text-site-ink hover:border-site-primary/45 hover:bg-site-surface';

  return (
    <button
      type={type}
      onClick={onClick}
      className={`group inline-flex items-center justify-center gap-2.5 rounded-full font-semibold tracking-[-0.01em] whitespace-nowrap transition-all duration-200 active:scale-[0.985] cursor-pointer ${sizeClass} ${variantClass} ${className}`}
    >
      <span>{label}</span>
      {icon}
    </button>
  );
}

interface MotionMarqueeProps {
  children: ReactNode;
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  gapClassName?: string;
  className?: string;
}

export function MotionMarquee({
  children,
  duration = 28,
  reverse = false,
  pauseOnHover = true,
  gapClassName = 'gap-4',
  className = '',
}: MotionMarqueeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  if (prefersReducedMotion) {
    return (
      <div
        className={`flex flex-wrap items-center ${gapClassName} ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => pauseOnHover && setIsPaused(true)}
      onMouseLeave={() => pauseOnHover && setIsPaused(false)}
      className={`group relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] ${className}`}
    >
      <motion.div
        className={`flex w-max flex-nowrap items-center ${gapClassName} will-change-transform`}
        animate={
          isPaused
            ? undefined
            : { x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }
        }
        transition={
          isPaused
            ? undefined
            : {
                x: {
                  repeat: Infinity,
                  repeatType: 'loop',
                  duration,
                  ease: 'linear',
                },
              }
        }
      >
        <div className={`flex shrink-0 flex-nowrap items-center ${gapClassName}`}>
          {children}
        </div>
        <div
          aria-hidden="true"
          className={`flex shrink-0 flex-nowrap items-center ${gapClassName}`}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
