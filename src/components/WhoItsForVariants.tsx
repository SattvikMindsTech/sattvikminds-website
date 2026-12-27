import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import { EditorialImage } from './EditorialMedia';
import { EDITORIAL_EASE } from './LuxuryPrimitives';
import type { PageRoute } from './SiteChrome';

export interface WhoAudienceCardItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  settingLabel: string;
  editorialHeadline: string;
  editorialLead: string;
  editorialPoints: readonly [string, string, string];
  intent: InquiryIntent;
  topic: string;
  role: string;
  image: string;
  imageAlt: string;
  sessionImage: string;
  sessionImageAlt: string;
  detailRoute: PageRoute;
}

interface WhoVariantsShowcaseProps {
  cards: WhoAudienceCardItem[];
  onNavigate: (
    route: PageRoute,
    options?: { vrArea?: string | null; sectionId?: string | null }
  ) => void;
  onSelectContactAction: (
    intent: InquiryIntent,
    topic?: string | null,
    role?: string | null
  ) => void;
}

/* ============================================================================
   SECTION 01 FINAL: POLISHED 2x2 PHOTO-TOP EDITORIAL CARDS
   ============================================================================ */
export function WhoItsForVariantsPreview({
  cards,
  onNavigate,
  onSelectContactAction,
}: WhoVariantsShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
        {cards.map((card, idx) => (
          <motion.article
            key={card.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.42,
              delay: (idx % 2) * 0.06,
              ease: EDITORIAL_EASE,
            }}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-site-border bg-white shadow-[0_14px_36px_-24px_rgba(17,24,74,0.16)] transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-site-primary/45 hover:shadow-[0_26px_54px_-26px_rgba(36,56,201,0.22)]"
          >
            {/* Top 16:10 Crystal-Clear Untouched HD Photo (Zero Blue Wash) */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
              <EditorialImage
                src={card.image}
                alt={card.imageAlt}
                fallbackTitle={card.title}
                priority={idx < 2}
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
              />
              {/* Crisp Editorial Frosted-White Setting Tag */}
              <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/92 px-3.5 py-1.5 text-[11.5px] font-medium tracking-[0.01em] text-site-ink shadow-[0_6px_18px_-6px_rgba(17,24,74,0.22)] backdrop-blur-md">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
                />
                <span className="font-semibold text-site-primary">{card.index}</span>
                <span aria-hidden="true" className="text-site-ink-subtle">·</span>
                <span>{card.settingLabel}</span>
              </span>
            </div>

            {/* Crisp White Content Body */}
            <div className="flex flex-1 flex-col p-6 sm:p-7 lg:p-8">
              <p className="text-[12.5px] font-semibold tracking-[0.01em] text-site-primary">
                {card.title}
              </p>

              <h3 className="mt-1.5 font-display text-[clamp(1.38rem,2vw,1.72rem)] font-semibold leading-[1.18] tracking-[-0.022em] text-site-ink text-balance">
                {card.editorialHeadline}
              </h3>

              <p className="mt-2.5 text-[14.5px] leading-[1.62] text-site-ink-2">
                {card.editorialLead}
              </p>

              {/* Operational Proof Points */}
              <ul className="mt-5 space-y-2.5 border-t border-site-border/80 pt-4">
                {card.editorialPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-[13.5px] leading-[1.48] text-site-ink-2"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-site-surface text-site-primary transition-colors duration-200 group-hover:bg-site-primary group-hover:text-white"
                    >
                      <Check className="h-2.5 w-2.5 stroke-[2.75]" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {/* Optically Aligned Action Footer */}
              <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-6">
                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  onClick={() =>
                    onSelectContactAction(card.intent, card.topic, card.role)
                  }
                  className="group/btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-site-primary px-5 py-2.5 text-[13.5px] font-semibold leading-[1.2] tracking-[-0.01em] text-white whitespace-nowrap shrink-0 shadow-[0_10px_24px_-10px_rgba(36,56,201,0.45)] transition-[background-color,box-shadow] duration-200 hover:bg-site-primary-hover cursor-pointer"
                >
                  <span>Book a free VR demo</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  onClick={() => onNavigate(card.detailRoute)}
                  className="group/more inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-site-border-strong bg-white px-5 py-2.5 text-[13.5px] font-medium leading-[1.2] tracking-[-0.01em] text-site-ink whitespace-nowrap shrink-0 transition-[border-color,color] duration-200 hover:border-site-primary hover:text-site-primary cursor-pointer"
                >
                  <span>Learn more</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover/more:translate-x-1" />
                </motion.button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
