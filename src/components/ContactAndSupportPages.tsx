import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  X,
} from 'lucide-react';
import { BRAND_DETAILS } from '../data/sattvikData';
import {
  buildInquiryMailtoHref,
  saveInquiryToHistory,
  type SavedInquiryItem,
} from '../utils/inquiryHistory';
import { submitInquiryToBackend, trackSiteEvent } from '../utils/adminClient';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import type { PageRoute } from './SiteChrome';
import { CopyActionButton } from './ui/ExperienceToolkit';

/* ============================================================================
   2. DEDICATED CONTACT US PAGE (Above-the-Fold Split · Fast 5-Field Form)
   ============================================================================ */
interface ContactUsPageProps {
  activeIntent: InquiryIntent;
  onChangeIntent: (intent: InquiryIntent) => void;
  preselectedTopic: string | null;
  preselectedRole: string | null;
  onClearPreselectedTopic: () => void;
  onNavigate: (route: PageRoute) => void;
  onBackHome: () => void;
}

const CARE_SETTING_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
  { label: 'Private Practices', route: 'private-practices' },
  { label: 'Rehab Centers', route: 'rehab-centers' },
  { label: 'Corporate Wellness', route: 'corporate-wellness' },
];

const INTENT_OPTIONS: {
  id: InquiryIntent;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'vr-demo',
    label: 'Book a VR demo',
    subtitle: 'See the headset, live controls, and VR modules in a 30-min walkthrough.',
  },
  {
    id: 'consultation',
    label: 'Clinical walkthrough',
    subtitle: 'Discuss protocol fit, room setup, hygiene, and team onboarding.',
  },
  {
    id: 'partnership',
    label: 'Partnership',
    subtitle: 'Hospital pilots, multi-site rollouts, research, or workplace programs.',
  },
];

const ROLE_OPTIONS = [
  'Psychiatrist',
  'Clinical Psychologist',
  'Hospital Director / Medical Superintendent',
  'Rehab / De-Addiction Lead',
  'Corporate HR / Wellness Lead',
  'Medical Educator / Faculty',
  'Other',
] as const;

const NEXT_STEPS = [
  {
    index: '01',
    title: `Direct reply within ${BRAND_DETAILS.replyWindow}`,
    detail: `Personal response from our New Delhi team via ${BRAND_DETAILS.email}.`,
  },
  {
    index: '02',
    title: '30-minute live VR walkthrough',
    detail:
      'Preview condition-specific VR environments and clinician pacing controls firsthand.',
  },
  {
    index: '03',
    title: 'Practical fit for your room',
    detail:
      'Clear answers on wireless setup, hygiene routines, onboarding, and pricing.',
  },
] as const;

export function ContactUsPage({
  activeIntent,
  onChangeIntent,
  preselectedTopic,
  preselectedRole,
  onClearPreselectedTopic,
  onNavigate,
  onBackHome,
}: ContactUsPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(preselectedRole ?? '');
  const [organisation, setOrganisation] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<'sent' | 'fallback' | null>(
    null
  );
  const [submittedItem, setSubmittedItem] = useState<SavedInquiryItem | null>(
    null
  );

  useEffect(() => {
    if (preselectedRole) {
      setRole(preselectedRole);
    }
  }, [preselectedRole]);

  const effectiveIntent: InquiryIntent =
    activeIntent === 'other' ? 'vr-demo' : activeIntent;

  const activeIntentMeta =
    INTENT_OPTIONS.find((item) => item.id === effectiveIntent) ??
    INTENT_OPTIONS[0];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedOrg = organisation.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !role || !trimmedOrg) {
      setErrorMsg(
        'Please complete your name, work email, phone / WhatsApp, role, and organization.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }

    setErrorMsg(null);

    const referenceId = `SM-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const entry: SavedInquiryItem = {
      referenceId,
      createdAt: new Date().toISOString(),
      intentLabel: activeIntentMeta.label,
      fullName: trimmedName,
      role,
      organisation: trimmedOrg,
      city: 'Not specified',
      email: trimmedEmail,
      phone: trimmedPhone,
      topic: preselectedTopic || activeIntentMeta.label,
      notes: notes.trim(),
    };

    // Silently ignore bot submissions caught by the hidden honeypot input
    if (honeypot.trim().length > 0) {
      setDeliveryStatus('sent');
      setSubmittedItem(entry);
      return;
    }

    setIsSubmitting(true);
    saveInquiryToHistory(entry);
    trackSiteEvent('form_submit', '/contact', entry.intentLabel);

    const [d1Saved, emailOk] = await Promise.all([
      submitInquiryToBackend(entry, honeypot),
      fetch('https://formsubmit.co/ajax/info@sattvikminds.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `SattvikMinds ${activeIntentMeta.label}: ${trimmedOrg}`,
          _template: 'table',
          _captcha: 'false',
          referenceId,
          intent: activeIntentMeta.label,
          fullName: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          role,
          organisation: trimmedOrg,
          topic: entry.topic,
          notes: entry.notes || 'Not provided',
        }),
      })
        .then((res) => res.ok)
        .catch(() => false),
    ]);

    setDeliveryStatus(d1Saved || emailOk ? 'sent' : 'fallback');
    setIsSubmitting(false);
    setSubmittedItem(entry);
  };

  const resetForm = () => {
    setSubmittedItem(null);
    setDeliveryStatus(null);
    setErrorMsg(null);
    setNotes('');
  };

  const whatsappHref = submittedItem
    ? `https://wa.me/${BRAND_DETAILS.whatsappNumber}?text=${encodeURIComponent(
        `Hello SattvikMinds, I submitted a request (${submittedItem.referenceId}) for ${submittedItem.intentLabel}. Name: ${submittedItem.fullName}, Organization: ${submittedItem.organisation}.`
      )}`
    : `https://wa.me/${BRAND_DETAILS.whatsappNumber}`;

  return (
    <div className="flex min-h-screen w-full flex-col gap-3 overflow-x-clip bg-[#EDF1F6] px-2.5 pt-3 pb-3 sm:px-3 sm:pt-3 sm:pb-3">
      {/* Top Utility Bar + Breadcrumb */}
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-3 py-1 sm:px-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-site-ink-2 transition-colors hover:text-site-primary cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[12.5px] font-medium text-site-ink-muted"
        >
          <button
            type="button"
            onClick={onBackHome}
            className="transition-colors hover:text-site-ink cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-site-ink">Contact Us</span>
        </nav>
      </div>

      {/* Main Above-the-Fold 12-Col Split (Warm Ivory) */}
      <section
        id="contact-form-section"
        className="scroll-mt-24 overflow-clip rounded-[24px] bg-[#FAF7F0] py-10 sm:rounded-[32px] sm:py-14 lg:py-16"
      >
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            {/* Left 5 Cols: Headline + Matte Royal Cobalt Direct Channels + What Happens Next */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-site-primary">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
                  />
                  <span>Contact SattvikMinds</span>
                </p>

                <h1 className="mt-3.5 font-display text-[clamp(2.15rem,3.8vw,3.15rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-site-ink text-balance">
                  Start with a live{' '}
                  <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-primary">
                    VR walkthrough.
                  </em>
                </h1>

                <p className="mt-3 max-w-[46ch] text-[15.5px] leading-[1.6] text-site-ink-2">
                  For hospitals, private clinics, rehab centers, and corporate wellness teams across India.
                </p>
              </div>

              <div
                data-header-dark="true"
                className="rounded-[26px] bg-[#192682] p-7 text-white shadow-[0_22px_50px_-28px_rgba(17,24,74,0.42)] sm:p-8"
              >
                <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-accent-spark">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-site-accent-spark"
                  />
                  <span>Direct channels</span>
                </p>

                <div className="mt-5 space-y-5 border-t border-white/15 pt-5">
                  {/* Email */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-site-accent-spark">
                        <Mail className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/65">
                          Email
                        </p>
                        <a
                          href={`mailto:${BRAND_DETAILS.email}`}
                          className="mt-0.5 block break-all text-[14px] font-semibold text-white transition-colors hover:text-site-accent-spark sm:break-normal sm:text-[15px]"
                        >
                          {BRAND_DETAILS.email}
                        </a>
                      </div>
                    </div>
                    <CopyActionButton
                      value={BRAND_DETAILS.email}
                      buttonLabel="Copy"
                      toastLabel="Email copied"
                      className="shrink-0 border-white/25 bg-white/10 text-white hover:bg-white/20"
                    />
                  </div>

                  {/* WhatsApp */}
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-site-accent-spark">
                      <MessageCircle className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/65">
                        WhatsApp
                      </p>
                      <a
                        href={`https://wa.me/${BRAND_DETAILS.whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-white transition-colors hover:text-site-accent-spark"
                      >
                        <span>{BRAND_DETAILS.whatsappDisplay}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Location & Reply Window */}
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-site-accent-spark">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/65">
                        Location
                      </p>
                      <p className="mt-0.5 text-[15px] font-semibold text-white">
                        {BRAND_DETAILS.location}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-white/76">
                        <Clock className="h-3.5 w-3.5 text-site-accent-spark" />
                        <span>Replies within {BRAND_DETAILS.replyWindow}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compact What Happens Next Card */}
              <div className="rounded-[26px] border border-site-border bg-white p-6 shadow-[0_14px_36px_-26px_rgba(17,24,74,0.14)] sm:p-7">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-primary">
                  What happens next
                </p>

                <div className="mt-3 divide-y divide-site-border">
                  {NEXT_STEPS.map((step) => (
                    <div
                      key={step.index}
                      className="flex items-start gap-3.5 py-3.5 first:pt-2 last:pb-0"
                    >
                      <span className="mt-0.5 font-mono text-[12px] font-semibold tracking-[0.06em] text-site-primary tabular-nums">
                        {step.index}
                      </span>
                      <div>
                        <h2 className="font-display text-[15.5px] font-semibold text-site-ink">
                          {step.title}
                        </h2>
                        <p className="mt-0.5 text-[13.5px] leading-[1.52] text-site-ink-2">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Fast 5-Field White Form Card */}
            <div className="rounded-[28px] border border-site-border bg-white p-6 shadow-[0_18px_46px_-30px_rgba(17,24,74,0.16)] sm:p-9 lg:sticky lg:top-24 lg:col-span-7">
              {submittedItem ? (
                <div className="py-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-site-tint text-site-primary">
                    <Check className="h-6 w-6" strokeWidth={2.5} />
                  </span>

                  <h2 className="mt-5 font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-site-ink">
                    {deliveryStatus === 'sent'
                      ? 'Request sent to our team.'
                      : 'Almost done — send your request.'}
                  </h2>

                  <p className="mt-2.5 max-w-[54ch] text-[15px] leading-[1.6] text-site-ink-2">
                    Your inquiry reference is{' '}
                    <span className="font-mono font-semibold text-site-primary">
                      {submittedItem.referenceId}
                    </span>
                    .{' '}
                    {deliveryStatus === 'sent'
                      ? `We received your details at ${BRAND_DETAILS.email} and will reply within ${BRAND_DETAILS.replyWindow}. You can also message us directly on WhatsApp below.`
                      : `We couldn't submit automatically right now. Please tap below to send your pre-filled request directly via email or WhatsApp so our New Delhi team replies within ${BRAND_DETAILS.replyWindow}.`}
                  </p>

                  <dl className="mt-6 grid grid-cols-1 gap-4 rounded-[20px] border border-site-border bg-[#FAF7F0] p-5 text-[14px] sm:grid-cols-2">
                    <div>
                      <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-site-ink-muted">
                        Request type
                      </dt>
                      <dd className="mt-1 font-semibold text-site-ink">
                        {submittedItem.intentLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-site-ink-muted">
                        Organization
                      </dt>
                      <dd className="mt-1 font-semibold text-site-ink">
                        {submittedItem.organisation}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-site-ink-muted">
                        Contact
                      </dt>
                      <dd className="mt-1 font-medium text-site-ink">
                        {submittedItem.fullName} · {submittedItem.role}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-site-ink-muted">
                        Focus topic
                      </dt>
                      <dd className="mt-1 font-medium text-site-ink">
                        {submittedItem.topic}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <a
                      href={buildInquiryMailtoHref(submittedItem)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold text-site-ink shadow-[0_12px_28px_-10px_rgba(17,24,74,0.2)] transition-colors hover:bg-[#FFD35C]"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Open pre-filled email</span>
                    </a>

                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-site-border-strong bg-white px-5 py-3 text-[14px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Message on WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-3 py-2 text-[13.5px] font-semibold text-site-ink-muted underline underline-offset-4 hover:text-site-ink cursor-pointer"
                    >
                      Submit another request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  {/* Intent Pill Tabs */}
                  <div
                    role="tablist"
                    aria-label="Select request type"
                    className="flex flex-wrap gap-2"
                  >
                    {INTENT_OPTIONS.map((option) => {
                      const active = effectiveIntent === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => onChangeIntent(option.id)}
                          className={`rounded-full px-4 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'bg-site-primary text-white'
                              : 'border border-site-border bg-site-canvas text-site-ink-2 hover:border-site-primary/40 hover:text-site-ink'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-3 text-[14px] leading-[1.55] text-site-ink-muted">
                    {activeIntentMeta.subtitle}
                  </p>

                  {/* Preselected Topic Banner */}
                  {preselectedTopic && (
                    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-site-primary/20 bg-site-surface px-4 py-2.5 text-[13px] text-site-ink">
                      <span className="min-w-0 truncate">
                        <span className="font-semibold text-site-primary">
                          Selected:
                        </span>{' '}
                        {preselectedTopic}
                      </span>
                      <button
                        type="button"
                        onClick={onClearPreselectedTopic}
                        aria-label="Clear selected topic"
                        className="shrink-0 rounded-full p-1 text-site-ink-muted hover:bg-white hover:text-site-ink cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Hidden Honeypot Anti-Spam Field */}
                  <input
                    type="text"
                    name="_honey"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  {/* Crisp 5 Required Fields */}
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-full-name"
                        className="block text-[13px] font-semibold text-site-ink"
                      >
                        Full name <span className="text-site-primary">*</span>
                      </label>
                      <input
                        id="contact-full-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dr. / Name"
                        className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-[13px] font-semibold text-site-ink"
                      >
                        Work email <span className="text-site-primary">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@hospital.com"
                        className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-[13px] font-semibold text-site-ink"
                      >
                        Phone / WhatsApp{' '}
                        <span className="text-site-primary">*</span>
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-role"
                        className="block text-[13px] font-semibold text-site-ink"
                      >
                        Role <span className="text-site-primary">*</span>
                      </label>
                      <select
                        id="contact-role"
                        required
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] text-site-ink focus:border-site-primary focus:bg-white focus:outline-none"
                      >
                        <option value="">Select your role</option>
                        {ROLE_OPTIONS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="contact-org"
                        className="block text-[13px] font-semibold text-site-ink"
                      >
                        Organization / clinic{' '}
                        <span className="text-site-primary">*</span>
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        required
                        value={organisation}
                        onChange={(e) => setOrganisation(e.target.value)}
                        placeholder="Hospital, clinic, rehab unit, or company name"
                        className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Single Compact Optional Message Box */}
                  <div className="mt-4">
                    <label
                      htmlFor="contact-notes"
                      className="block text-[13px] font-semibold text-site-ink"
                    >
                      Message (optional)
                    </label>
                    <textarea
                      id="contact-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share anything helpful about your team, room setup, or preferred time."
                      className="mt-1.5 w-full resize-none rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:bg-white focus:outline-none"
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] font-medium text-red-700"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-site-border pt-5">
                    <p className="text-[12.5px] text-site-ink-muted">
                      Direct reply from {BRAND_DETAILS.email}. No spam.
                    </p>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-7 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(17,24,74,0.22)] transition-colors hover:bg-[#FFD35C] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
                    >
                      <span>{isSubmitting ? 'Sending request...' : 'Submit request'}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Care Settings Bar */}
      <div className="overflow-clip rounded-[24px] bg-white py-8 sm:rounded-[32px] sm:py-10">
        <div className="mx-auto flex max-w-[1260px] flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
            Explore care settings
          </p>
          <div className="flex flex-wrap gap-2">
            {CARE_SETTING_LINKS.map((setting) => (
              <button
                key={setting.route}
                type="button"
                onClick={() => onNavigate(setting.route)}
                className="inline-flex items-center gap-1.5 rounded-full border border-site-border bg-white px-4 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
              >
                <span>{setting.label}</span>
                <ArrowUpRight className="h-3 w-3 text-site-ink-subtle" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
