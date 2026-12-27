import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Plus } from 'lucide-react';
import { EDITORIAL_EASE, SectionFadeIn } from './LuxuryPrimitives';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const CLINICAL_FAQS_LIST: FaqItem[] = [
  {
    id: 'how-vr-works',
    question: 'How does a SattvikMinds VR session work?',
    answer:
      'The patient wears a standalone wireless headset while the clinician guides the session live from a tablet. You choose the environment, adjust trigger intensity in real time, and pause or reset to a relaxation space anytime.',
  },
  {
    id: 'areas-covered',
    question: 'Which conditions and therapy protocols are covered?',
    answer:
      'SattvikMinds covers 8 core areas: VRET and CBT for anxiety and phobias, ERP for OCD, Cue Exposure Therapy (CET) for alcohol and smoking cravings, Behavioural Activation for depression, attention training for ADHD, and guided stress relief, with new modules added regularly.',
  },
  {
    id: 'room-and-setup',
    question: 'Do we need a dedicated room, cables, or hospital IT setup?',
    answer:
      'No. Everything runs on a standalone wireless kit with zero external PCs, cables, or wall sensors. It fits inside any regular consultation or wellness room and sanitizes between visits in about two minutes.',
  },
  {
    id: 'clinician-training',
    question: 'Do clinicians need technical training to run VR sessions?',
    answer:
      'No technical background is needed. Our team provides hands-on onboarding, screening checklists, and practical session guides so your clinicians can start running sessions in week one.',
  },
  {
    id: 'safety-non-invasive',
    question: 'Are virtual reality sessions safe for patients?',
    answer:
      'Yes. Every protocol is non-invasive, seated, glasses-friendly, and clinician-paced, with a one-tap return to a calm relaxation space if discomfort ever rises.',
  },
  {
    id: 'privacy-confidential',
    question: 'How are session records and patient privacy handled?',
    answer:
      'All session logs, progress statistics, and patient details stay strictly confidential inside your practice workflow. No identifiable data is ever shared without explicit consent.',
  },
  {
    id: 'referrals-and-demos',
    question:
      'Can individuals book directly, or is this only for clinics and organisations?',
    answer:
      'SattvikMinds works through partner hospitals, private clinics, rehab centers, and wellness programs rather than direct online counselling. Individuals can still reach out and we will privately connect them with a nearby partner clinic. Organisations can book a free live VR demo anytime.',
  },
];

interface ClinicalFaqSectionProps {
  bgClass?: string;
  headline?: string;
  subheadline?: string;
  onContactClick?: () => void;
}

export function ClinicalFaqSection({
  bgClass = 'bg-site-surface',
  headline,
  subheadline = 'Quick answers on how SattvikMinds fits real clinical workflows.',
  onContactClick,
}: ClinicalFaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const renderContactCard = (className: string) => (
    <div
      data-header-dark="true"
      className={`rounded-[22px] border border-[#2438C9]/35 bg-[#192682] p-6 text-white shadow-[0_20px_44px_-24px_rgba(17,24,74,0.48)] sm:p-7 ${className}`}
    >
      <h3 className="font-editorial text-[24px] font-medium leading-[1.2] tracking-[-0.015em] text-white sm:text-[26px]">
        Still wondering?
      </h3>
      <p className="mt-2.5 text-[14px] leading-[1.6] text-white/80">
        Schedule a live VR walkthrough with our team or write to{' '}
        <a
          href="mailto:info@sattvikminds.com?subject=SattvikMinds%20Inquiry"
          className="text-white underline decoration-site-accent-spark/70 underline-offset-4 hover:decoration-site-accent-spark"
        >
          info@sattvikminds.com
        </a>
        .
      </p>

      <div className="mt-6">
        {onContactClick ? (
          <button
            type="button"
            onClick={onContactClick}
            className="group inline-flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-full bg-site-accent-spark px-5 py-2.5 text-[13.5px] font-semibold tracking-[-0.01em] text-site-ink shadow-[0_10px_24px_-12px_rgba(0,0,0,0.35)] transition-colors duration-200 hover:bg-[#FFD35C] sm:w-auto sm:justify-start cursor-pointer"
          >
            <span>Book a free VR demo</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.25}
            />
          </button>
        ) : (
          <a
            href="mailto:info@sattvikminds.com?subject=SattvikMinds%20Live%20VR%20Demo%20Inquiry"
            className="group inline-flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-full bg-site-accent-spark px-5 py-2.5 text-[13.5px] font-semibold tracking-[-0.01em] text-site-ink shadow-[0_10px_24px_-12px_rgba(0,0,0,0.35)] transition-colors duration-200 hover:bg-[#FFD35C] sm:w-auto sm:justify-start"
          >
            <span>Book a free VR demo</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.25}
            />
          </a>
        )}
      </div>
    </div>
  );

  return (
    <section
      id="faq"
      className={`scroll-mt-24 ${bgClass} py-6 sm:py-8 lg:py-10`}
    >
      <SectionFadeIn className="mx-auto max-w-[1220px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left Column: Clean Editorial Headline & Desktop Sticky Royal Cobalt Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <h2 className="font-display text-[clamp(2.15rem,3.6vw,3.15rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-site-ink text-balance">
              {headline ?? (
                <>
                  Common{' '}
                  <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                    questions.
                  </em>
                </>
              )}
            </h2>

            <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.64] text-site-ink-2 sm:text-[15.5px]">
              {subheadline}
            </p>

            {renderContactCard('mt-8 hidden max-w-[380px] lg:block')}
          </div>

          {/* Right Column: Option B — Cobalt-Active Inverted Accordion */}
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-3 sm:gap-3.5">
              {CLINICAL_FAQS_LIST.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const buttonId = `faq-trigger-${item.id}`;

                return (
                  <div
                    key={item.id}
                    className={`rounded-[20px] border transition-colors duration-250 ${
                      isOpen
                        ? 'border-[#192682] bg-[#192682] text-white shadow-[0_20px_44px_-24px_rgba(17,24,74,0.45)]'
                        : 'border-site-border bg-white text-site-ink shadow-[0_4px_14px_-10px_rgba(17,24,74,0.1)] hover:border-site-primary/35'
                    }`}
                  >
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="group flex min-h-[66px] w-full items-center justify-between gap-4 px-5 py-4 text-left sm:min-h-[76px] sm:px-7 sm:py-5 cursor-pointer"
                    >
                      <h3
                        className={`font-display text-[15.5px] font-semibold leading-[1.36] tracking-[-0.015em] transition-colors sm:text-[17px] ${
                          isOpen
                            ? 'text-white'
                            : 'text-site-ink group-hover:text-site-primary'
                        }`}
                      >
                        {item.question}
                      </h3>

                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.22, ease: EDITORIAL_EASE }
                        }
                        aria-hidden="true"
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isOpen
                            ? 'border-site-accent-spark bg-site-accent-spark text-site-ink'
                            : 'border-site-border bg-site-surface text-site-ink-muted group-hover:border-site-primary/35 group-hover:text-site-primary'
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1, height: 'auto' }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0, height: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-white/15 px-5 pt-4 pb-5 sm:px-7 sm:pb-6">
                            <p className="text-[14.5px] font-normal leading-[1.68] text-white/86 sm:text-[15px]">
                              {item.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {renderContactCard('mt-6 lg:hidden')}
          </div>
        </div>
      </SectionFadeIn>
    </section>
  );
}
