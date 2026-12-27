import { BRAND_DETAILS } from '../data/sattvikData';

export interface SavedInquiryItem {
  referenceId: string;
  createdAt: string;
  intentLabel: string;
  fullName: string;
  role: string;
  organisation: string;
  city: string;
  email: string;
  phone: string;
  topic: string;
  preferredTimeSlot?: string;
  notes: string;
}

const STORAGE_KEY = 'sattvik_inquiry_history_v1';
const MAX_HISTORY_ITEMS = 10;

export function loadInquiryHistory(): SavedInquiryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInquiryToHistory(
  item: Omit<SavedInquiryItem, 'createdAt'> & { createdAt?: string }
): SavedInquiryItem[] {
  const entry: SavedInquiryItem = {
    ...item,
    createdAt: item.createdAt ?? new Date().toISOString(),
  };
  const existing = loadInquiryHistory().filter(
    (prev) => prev.referenceId !== entry.referenceId
  );
  const next = [entry, ...existing].slice(0, MAX_HISTORY_ITEMS);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }
  return next;
}

export function removeInquiryFromHistory(referenceId: string): SavedInquiryItem[] {
  const next = loadInquiryHistory().filter(
    (item) => item.referenceId !== referenceId
  );
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage issues
    }
  }
  return next;
}

export function clearInquiryHistory(): SavedInquiryItem[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage issues
    }
  }
  return [];
}

export function formatInquirySummaryText(item: SavedInquiryItem): string {
  return [
    'SATTVIKMINDS REQUEST SUMMARY',
    '==============================',
    `Reference ID:   ${item.referenceId}`,
    `Interested in:  ${item.intentLabel}`,
    `Full name:      ${item.fullName}`,
    `Role:           ${item.role}`,
    `Organisation:   ${item.organisation}`,
    `City:           ${item.city}`,
    `Work email:     ${item.email}`,
    item.phone ? `Phone:          ${item.phone}` : '',
    `Topic:          ${item.topic}`,
    item.preferredTimeSlot ? `Preferred slot: ${item.preferredTimeSlot}` : '',
    item.notes ? `Message:        ${item.notes}` : '',
    '',
    `Direct email: ${BRAND_DETAILS.email}`,
    `Expected response: Within ${BRAND_DETAILS.replyWindow}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildInquiryMailtoHref(item: SavedInquiryItem): string {
  const subject = encodeURIComponent(
    `[${item.referenceId}] ${item.intentLabel}: ${item.organisation}`
  );
  const body = encodeURIComponent(
    [
      'Hello SattvikMinds Team,',
      '',
      'Request summary:',
      `Interested in: ${item.intentLabel}`,
      `Full name: ${item.fullName}`,
      `Role: ${item.role}`,
      `Organisation: ${item.organisation}`,
      `City: ${item.city}`,
      `Work email: ${item.email}`,
      item.phone ? `Phone: ${item.phone}` : '',
      `Topic: ${item.topic}`,
      item.preferredTimeSlot ? `Preferred time slot: ${item.preferredTimeSlot}` : '',
      item.notes ? `Message: ${item.notes}` : '',
      `Reference ID: ${item.referenceId}`,
    ]
      .filter(Boolean)
      .join('\n')
  );
  return `mailto:${BRAND_DETAILS.email}?subject=${subject}&body=${body}`;
}
