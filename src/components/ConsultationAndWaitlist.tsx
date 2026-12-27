import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Clock, Download, Mail } from 'lucide-react';
import { BRAND_DETAILS } from '../data/sattvikData';
import {
  BlurParagraphReveal,
  BlurTextReveal,
  EDITORIAL_EASE,
  FadeInUp,
  MagneticButton,
  SectionKicker,
  SubmissionToast,
  SubmittedCheckmark,
  staggeredChildVariants,
  staggeredContainerVariants,
} from './LuxuryPrimitives';
import { ContactResponseFlowSvg } from './svg/ClinicalDiagrams';
import {
  ClinicalMicroIcon,
  type ClinicalIconName,
} from './svg/SattvikBrandAndIcons';
import { CopyActionButton, GlidingTabBar } from './ui/ExperienceToolkit';
import {
  buildInquiryMailtoHref,
  clearInquiryHistory,
  formatInquirySummaryText,
  loadInquiryHistory,
  removeInquiryFromHistory,
  saveInquiryToHistory,
  type SavedInquiryItem,
} from '../utils/inquiryHistory';
import { LocalInquiryHistoryPanel } from './LocalInquiryHistoryPanel';

export type InquiryIntent = 'vr-demo' | 'consultation' | 'partnership' | 'other';

const SMART_TOPIC_CHIPS = [
  'Hospital OPD Setup',
  'Private Clinic Setup',
  'Physical Staff Training',
  'Corporate Workshop',
  'Rehab Programme',
];

const DEMO_TIME_SLOTS = [
  'Morning (10 AM – 1 PM)',
  'Afternoon (1 PM – 4 PM)',
  'Evening (4 PM – 7 PM)',
  'Flexible',
] as const;

interface ConsultationAndWaitlistProps {
  activeIntent: InquiryIntent;
  onChangeIntent: (intent: InquiryIntent) => void;
  preselectedTopic: string | null;
  preselectedRole?: string | null;
  onClearPreselectedTopic: () => void;
  onNavigateSupport?: () => void;
  hideBannerAndFooter?: boolean;
  showThreeStepPromise?: boolean;
  kickerLabel?: string;
}

const NEXT_STEPS_PROMISE = [
  {
    step: '01',
    title: `Reply within ${BRAND_DETAILS.replyWindow}`,
    detail: `Direct email response from ${BRAND_DETAILS.email}.`,
  },
  {
    step: '02',
    title: 'Walk through the VR environments',
    detail:
      'See condition-specific VR sessions, intensity controls, and clinician dashboard.',
  },
  {
    step: '03',
    title: 'Plain answers for your setting',
    detail:
      'Discuss hospital OPDs, private clinics, or workplace workshops.',
  },
];

const INTENT_TABS: {
  id: InquiryIntent;
  label: string;
  icon: ClinicalIconName;
  subtitle: string;
}[] = [
  {
    id: 'vr-demo',
    label: 'VR demo',
    icon: 'demo-play',
    subtitle:
      'Request a live VR demonstration for your hospital, clinic, or institutional team.',
  },
  {
    id: 'consultation',
    label: 'Free consultation',
    icon: 'consultation',
    subtitle:
      'Book a free walkthrough consultation to discuss how SattvikMinds fits inside your workflow.',
  },
  {
    id: 'partnership',
    label: 'Partnership',
    icon: 'partnership',
    subtitle:
      'Hospital deployments, workplace sessions & workshops, or institutional partnerships.',
  },
];

const CONTACT_ROLE_OPTIONS = [
  'Psychiatrist',
  'Clinical Psychologist',
  'Hospital Director / Medical Superintendent',
  'Rehab / De-Addiction Lead',
  'Corporate HR / Wellness Lead',
  'Medical Educator / Faculty',
  'Other',
];

const CONTACT_ORG_OPTIONS = [
  'Multi-Specialty / Psychiatry Hospital',
  'Private Psychiatry / Psychology Clinic',
  'Rehab & De-Addiction Center',
  'Corporate / Workplace Wellness',
  'Medical College / University',
  'Other',
];

interface FormErrors {
  fullName?: string;
  role?: string;
  organisation?: string;
  city?: string;
  email?: string;
  phone?: string;
}

export function ConsultationAndWaitlist({
  activeIntent,
  onChangeIntent,
  preselectedTopic,
  preselectedRole = null,
  onClearPreselectedTopic,
  onNavigateSupport,
  showThreeStepPromise = false,
  kickerLabel = 'Contact · Direct email inquiry',
}: ConsultationAndWaitlistProps) {
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState(() => {
    if (!preselectedRole) return '';
    return CONTACT_ROLE_OPTIONS.includes(preselectedRole)
      ? preselectedRole
      : 'Other';
  });
  const [roleOther, setRoleOther] = useState(() =>
    preselectedRole && !CONTACT_ROLE_OPTIONS.includes(preselectedRole)
      ? preselectedRole
      : ''
  );
  const [organisation, setOrganisation] = useState('');
  const [organisationOther, setOrganisationOther] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<string>('Flexible');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [receipt, setReceipt] = useState<SavedInquiryItem | null>(null);
  const [inquiryHistory, setInquiryHistory] = useState<SavedInquiryItem[]>(() =>
    loadInquiryHistory()
  );
  const [toastVisible, setToastVisible] = useState(false);

  const dismissToast = useCallback(() => setToastVisible(false), []);

  useEffect(() => {
    if (!preselectedRole) return;
    if (CONTACT_ROLE_OPTIONS.includes(preselectedRole)) {
      setRole(preselectedRole);
      setRoleOther('');
    } else {
      setRole('Other');
      setRoleOther(preselectedRole);
    }
  }, [preselectedRole]);

  useEffect(() => {
    setReceipt(null);
    setToastVisible(false);
    setErrors({});
  }, [activeIntent, preselectedTopic]);

  const appendSmartChip = (chip: string) => {
    setNotes((prev) => {
      if (prev.toLowerCase().includes(chip.toLowerCase())) return prev;
      const trimmed = prev.trim();
      return trimmed
        ? `${trimmed}\n• Interested in: ${chip}`
        : `Interested in: ${chip}`;
    });
  };

  const resolvedRole = role === 'Other' ? roleOther.trim() : role.trim();
  const resolvedOrg =
    organisation === 'Other' ? organisationOther.trim() : organisation.trim();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (resolvedRole.length < 2) {
      nextErrors.role =
        role === 'Other'
          ? 'Please specify your role.'
          : 'Please select your role.';
    }
    if (resolvedOrg.length < 2) {
      nextErrors.organisation =
        organisation === 'Other'
          ? 'Please specify your organisation.'
          : 'Please select your organisation type.';
    }
    if (city.trim().length < 2) {
      nextErrors.city = 'Please enter your city.';
    }
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = `Please enter a valid work email, or email ${BRAND_DETAILS.email}.`;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const refNumber = `SM-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const activeTab =
      INTENT_TABS.find((t) => t.id === activeIntent) || INTENT_TABS[0];

    const submittedEntry: SavedInquiryItem = {
      referenceId: refNumber,
      createdAt: new Date().toISOString(),
      intentLabel: activeTab.label,
      fullName: fullName.trim(),
      role: resolvedRole,
      organisation: resolvedOrg,
      city: city.trim(),
      email: email.trim(),
      phone: phone.trim(),
      topic: preselectedTopic || activeTab.label,
      preferredTimeSlot,
      notes: notes.trim(),
    };

    setReceipt(submittedEntry);
    setInquiryHistory(saveInquiryToHistory(submittedEntry));
    setToastVisible(true);
  };

  const handleDownloadReceipt = () => {
    if (!receipt) return;
    const lines = formatInquirySummaryText(receipt);

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${receipt.referenceId}-SattvikMinds-Request.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const currentTabMeta =
    INTENT_TABS.find((tab) => tab.id === activeIntent) || INTENT_TABS[0];

  return (
    <>
      <section
        id="contact"
        className="scroll-mt-24 relative overflow-hidden bg-site-surface py-6 sm:py-7 lg:py-9"
      >
        <div
          id="home-demo-form"
          className="scroll-mt-28 relative z-10 mx-auto max-w-[1260px] px-5 sm:px-8"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-10">
            {/* Mobile-First Intro Heading above Form */}
            <div className="order-1 lg:hidden">
              <SectionKicker label={kickerLabel} />
              <BlurTextReveal
                as="h2"
                mode="word"
                delay={0.04}
                text="Try the headset with your team."
                className="mt-2 sm-display text-[clamp(1.75rem,2.65vw,2.35rem)] text-site-ink"
              />
              <p className="mt-2 text-[14px] font-normal leading-[1.58] text-site-ink-2">
                Request a demo for your team or book a free consultation.
              </p>
            </div>

            {/* Left Direct Email & Clear Process (stays Left on Desktop, renders cleanly below form on Mobile) */}
            <div className="order-3 lg:order-1 lg:col-span-5">
              <div className="hidden lg:block">
                <SectionKicker label={kickerLabel} />
                <BlurTextReveal
                  as="h2"
                  mode="word"
                  delay={0.04}
                  text="Try the headset with your team."
                  className="mt-2 sm-display text-[clamp(1.75rem,2.65vw,2.35rem)] text-site-ink"
                />
                <BlurParagraphReveal delay={0.12}>
                  <p className="mt-2.5 text-[14px] font-normal leading-[1.58] text-site-ink-2">
                    Request a demo for your team or book a free consultation.
                  </p>
                </BlurParagraphReveal>
              </div>

              <motion.dl
                variants={staggeredContainerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                className="divide-y divide-site-border border-y border-site-border lg:mt-7"
              >
                <motion.div
                  variants={staggeredChildVariants}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <dt className="text-xs font-medium text-site-ink">Email</dt>
                  <dd className="flex items-center gap-2 text-sm text-site-primary">
                    <a
                      href={`mailto:${BRAND_DETAILS.email}`}
                      className="font-medium hover:underline"
                    >
                      {BRAND_DETAILS.email}
                    </a>
                    <CopyActionButton
                      value={BRAND_DETAILS.email}
                      toastLabel="Email address copied"
                    />
                  </dd>
                </motion.div>
                <motion.div
                  variants={staggeredChildVariants}
                  className="flex items-baseline justify-between gap-4 py-3.5"
                >
                  <dt className="text-xs font-medium text-site-ink">
                    Response time
                  </dt>
                  <dd className="text-sm text-site-ink-2">
                    Within {BRAND_DETAILS.replyWindow}
                  </dd>
                </motion.div>
                <motion.div
                  variants={staggeredChildVariants}
                  className="flex items-baseline justify-between gap-4 py-3.5"
                >
                  <dt className="text-xs font-medium text-site-ink">
                    Location
                  </dt>
                  <dd className="text-sm text-site-ink-2">
                    {BRAND_DETAILS.location}
                  </dd>
                </motion.div>
              </motion.dl>

              {showThreeStepPromise && (
                <div className="mt-6 space-y-2.5 rounded-[22px] border border-site-border bg-site-card p-5">
                  <p className="text-xs font-medium text-site-ink">
                    What happens next
                  </p>
                  <ContactResponseFlowSvg />
                  {NEXT_STEPS_PROMISE.map((item) => (
                    <div
                      key={item.step}
                      className="flex items-start gap-3 border-t border-site-border pt-2.5"
                    >
                      <span className="sm-clock text-xs text-site-ink-subtle tabular-nums">
                        {item.step}
                      </span>
                      <div>
                        <p className="text-xs font-medium text-site-ink">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-[1.5] text-site-ink-muted">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {onNavigateSupport && (
                <div className="mt-5 rounded-[20px] border border-site-border bg-site-canvas p-4">
                  <p className="text-xs font-medium text-site-ink">
                    Looking for support yourself?
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.55] text-site-ink-muted">
                    We connect individuals with clinics offering SattvikMinds.
                  </p>
                  <button
                    type="button"
                    onClick={onNavigateSupport}
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-site-ink underline underline-offset-4 hover:text-site-accent cursor-pointer"
                  >
                    <span>Go to individual support</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Right Structured Form with GlidingTabBar & Smart Topic Quick-Chips */}
            <FadeInUp
              delay={0.08}
              className="order-2 rounded-[26px] border border-site-border bg-site-card p-5 shadow-[0_16px_42px_rgba(31,28,24,0.05)] sm:p-7 lg:order-2 lg:col-span-7"
            >
              <div id="contact-form-panel">
                <p className="mb-2 text-xs font-medium text-site-ink">
                  I’m interested in
                </p>

                <GlidingTabBar
                  layoutId="contact-intent-gliding-tabs"
                  ariaLabel="Choose inquiry type"
                  value={activeIntent}
                  onChange={(v) => onChangeIntent(v as InquiryIntent)}
                  fullWidthGrid
                  options={INTENT_TABS.map((tab) => ({
                    id: tab.id,
                    label: tab.label,
                    icon: tab.icon,
                  }))}
                />

                <p className="mt-3.5 border-b border-site-border pb-3.5 text-xs text-site-ink-muted">
                  {currentTabMeta.subtitle}
                </p>

                {receipt ? (
                  <motion.div
                    key={receipt.referenceId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className="mt-5 py-1"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-site-border pb-3.5">
                      <div className="flex items-center gap-3">
                        <SubmittedCheckmark size={36} />
                        <div>
                          <span className="block text-[11px] font-medium text-site-primary">
                            Request received
                          </span>
                          <span className="text-xs font-medium text-site-ink">
                            {receipt.intentLabel}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs text-site-ink-muted sm-clock tabular-nums">
                        {receipt.referenceId}
                      </span>
                    </div>

                    <h3 className="mt-4 sm-h2 text-2xl font-medium text-site-ink">
                      Thank you, {receipt.fullName}.
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-site-ink-2">
                      We’ve received your request and will be in touch at{' '}
                      <span className="font-medium text-site-ink">
                        {receipt.email}
                      </span>{' '}
                      within {BRAND_DETAILS.replyWindow}.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <a
                        href={buildInquiryMailtoHref(receipt)}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-[6px] bg-site-primary px-5 py-2.5 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-site-primary-hover"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Send email copy</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleDownloadReceipt}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-[6px] border border-site-border-strong bg-site-card px-4 py-2.5 text-xs font-medium text-site-ink whitespace-nowrap shrink-0 hover:bg-site-surface cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download summary</span>
                      </button>
                      <CopyActionButton
                        value={formatInquirySummaryText(receipt)}
                        buttonLabel="Copy summary"
                        toastLabel="Request summary copied"
                        className="min-h-[42px] px-4 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setReceipt(null);
                          setToastVisible(false);
                          setPreferredTimeSlot('Flexible');
                          setNotes('');
                        }}
                        className="text-xs font-medium text-site-ink-muted underline underline-offset-4 hover:text-site-ink cursor-pointer"
                      >
                        New request
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    {preselectedTopic && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-site-border bg-site-surface px-3.5 py-2 text-xs text-site-ink">
                        <span>
                          Topic:{' '}
                          <span className="font-medium text-site-primary">
                            {preselectedTopic}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={onClearPreselectedTopic}
                          className="text-site-ink-muted hover:text-site-ink cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-site-ink"
                        >
                          Full name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName)
                              setErrors((prev) => ({
                                ...prev,
                                fullName: undefined,
                              }));
                          }}
                          placeholder="Your full name"
                          className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2.5 text-sm text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-site-card focus:outline-none"
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-xs text-site-accent">
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-role"
                          className="block text-xs font-medium text-site-ink"
                        >
                          Role *
                        </label>
                        <select
                          id="contact-role"
                          required
                          value={role}
                          onChange={(e) => {
                            setRole(e.target.value);
                            if (errors.role)
                              setErrors((prev) => ({ ...prev, role: undefined }));
                          }}
                          className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2.5 text-sm text-site-ink focus:border-site-primary focus:bg-site-card focus:outline-none cursor-pointer"
                        >
                          <option value="" disabled>
                            Select your role
                          </option>
                          {CONTACT_ROLE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {role === 'Other' && (
                          <input
                            type="text"
                            required
                            value={roleOther}
                            onChange={(e) => {
                              setRoleOther(e.target.value);
                              if (errors.role)
                                setErrors((prev) => ({
                                  ...prev,
                                  role: undefined,
                                }));
                            }}
                            placeholder="Specify your role"
                            aria-label="Specify your role"
                            className="mt-2 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2 text-sm text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-site-card focus:outline-none"
                          />
                        )}
                        {errors.role && (
                          <p className="mt-1 text-xs text-site-accent">
                            {errors.role}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-org"
                          className="block text-xs font-medium text-site-ink"
                        >
                          Organisation *
                        </label>
                        <select
                          id="contact-org"
                          required
                          value={organisation}
                          onChange={(e) => {
                            setOrganisation(e.target.value);
                            if (errors.organisation)
                              setErrors((prev) => ({
                                ...prev,
                                organisation: undefined,
                              }));
                          }}
                          className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2.5 text-sm text-site-ink focus:border-site-primary focus:bg-site-card focus:outline-none cursor-pointer"
                        >
                          <option value="" disabled>
                            Select organisation type
                          </option>
                          {CONTACT_ORG_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {organisation === 'Other' && (
                          <input
                            type="text"
                            required
                            value={organisationOther}
                            onChange={(e) => {
                              setOrganisationOther(e.target.value);
                              if (errors.organisation)
                                setErrors((prev) => ({
                                  ...prev,
                                  organisation: undefined,
                                }));
                            }}
                            placeholder="Specify your organisation"
                            aria-label="Specify your organisation"
                            className="mt-2 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2 text-sm text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-site-card focus:outline-none"
                          />
                        )}
                        {errors.organisation && (
                          <p className="mt-1 text-xs text-site-accent">
                            {errors.organisation}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-site-ink"
                        >
                          Work email *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email)
                              setErrors((prev) => ({
                                ...prev,
                                email: undefined,
                              }));
                          }}
                          placeholder="Enter your work email"
                          className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2.5 text-sm text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-site-card focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-site-accent">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-city"
                          className="block text-xs font-medium text-site-ink"
                        >
                          City *
                        </label>
                        <input
                          id="contact-city"
                          type="text"
                          required
                          autoComplete="address-level2"
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            if (errors.city)
                              setErrors((prev) => ({
                                ...prev,
                                city: undefined,
                              }));
                          }}
                          placeholder="Enter your city"
                          className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2.5 text-sm text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-site-card focus:outline-none"
                        />
                        {errors.city && (
                          <p className="mt-1 text-xs text-site-accent">
                            {errors.city}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="block text-xs font-medium text-site-ink"
                        >
                          Phone *
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone)
                              setErrors((prev) => ({
                                ...prev,
                                phone: undefined,
                              }));
                          }}
                          placeholder="Enter phone number"
                          className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2.5 text-sm text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-site-card focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-site-accent">
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-site-accent" />
                          <span className="text-xs font-medium text-site-ink">
                            Preferred time slot (optional)
                          </span>
                        </div>
                        <div
                          role="radiogroup"
                          aria-label="Preferred callback or demo time slot"
                          className="mt-2 flex flex-wrap gap-2"
                        >
                          {DEMO_TIME_SLOTS.map((slot) => {
                            const selected = preferredTimeSlot === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => setPreferredTimeSlot(slot)}
                                className={`rounded-[8px] border px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-site-primary bg-site-primary text-white shadow-xs'
                                    : 'border-site-border bg-site-canvas text-site-ink-2 hover:border-site-primary/40 hover:bg-white'
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="contact-notes"
                          className="block text-xs font-medium text-site-ink"
                        >
                          Message (optional)
                        </label>
                        <textarea
                          id="contact-notes"
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Tell us about your clinical setting, team, or questions..."
                          className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-3.5 py-2.5 text-sm text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-site-card focus:outline-none"
                        />

                        {/* Dynamic Smart Topic Quick-Chips */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-site-ink-muted">
                            Quick add:
                          </span>
                          {SMART_TOPIC_CHIPS.map((chip) => {
                            const added = notes
                              .toLowerCase()
                              .includes(chip.toLowerCase());
                            return (
                              <button
                                key={chip}
                                type="button"
                                onClick={() => appendSmartChip(chip)}
                                className={`rounded-[6px] border px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                  added
                                    ? 'border-site-accent bg-site-tint text-site-accent'
                                    : 'border-site-border bg-white text-site-ink-2 hover:border-site-accent/45 hover:bg-site-tint/70'
                                }`}
                              >
                                {added ? `✓ ${chip}` : `+ ${chip}`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-3 border-t border-site-border pt-4 sm:flex-row sm:items-center">
                      <MagneticButton
                        type="submit"
                        className="min-h-[46px] rounded-[6px] bg-site-primary px-7 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-site-primary-hover cursor-pointer"
                      >
                        Send request
                      </MagneticButton>
                      <p className="text-[11.5px] leading-snug text-site-ink-muted">
                        We use your details only to respond to your request.
                        Please do not include patient information.
                      </p>
                    </div>
                  </form>
                )}

                <LocalInquiryHistoryPanel
                  items={inquiryHistory}
                  onRemoveItem={(referenceId) =>
                    setInquiryHistory(removeInquiryFromHistory(referenceId))
                  }
                  onClearAll={() => setInquiryHistory(clearInquiryHistory())}
                />
              </div>
            </FadeInUp>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {toastVisible && receipt && (
          <SubmissionToast
            visible={toastVisible}
            title="Request received"
            referenceId={receipt.referenceId}
            message={`Thank you. We will reply to ${receipt.email} within ${BRAND_DETAILS.replyWindow}.`}
            onClose={dismissToast}
          />
        )}
      </AnimatePresence>
    </>
  );
}
