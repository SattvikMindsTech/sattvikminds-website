import type { BlogArticle, BlogCategory } from '../data/pagesData';
import { loadInquiryHistory, type SavedInquiryItem } from './inquiryHistory';

export type InquiryStatus = 'New' | 'Demo Scheduled' | 'Follow-up' | 'Closed';
export type BackendMode = 'cloudflare' | 'local';
export type AnalyticsEventType =
  | 'page_view'
  | 'scroll_depth'
  | 'page_exit'
  | 'demo_click'
  | 'whatsapp_open'
  | 'form_submit'
  | 'module_view'
  | 'insight_read';

export type DeviceType = 'Desktop' | 'Mobile' | 'Tablet';

export interface RecentActivityItem {
  eventType: AnalyticsEventType;
  path: string;
  label: string;
  deviceType: DeviceType;
  referrer: string;
  valueNum: number;
  isReturning: boolean;
  createdAt: string;
}

export interface AdminInquiry extends SavedInquiryItem {
  status: InquiryStatus;
  adminNotes: string;
  updatedAt: string;
}

export interface CustomInsightRecord extends BlogArticle {
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomInsightInput {
  id?: string;
  category: Exclude<BlogCategory, 'All'>;
  readTime: string;
  title: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: { heading: string; paragraphs: string[] }[];
  published: boolean;
  image?: string;
  imageAlt?: string;
}

export type DateRangePreset =
  | 'today'
  | '7d'
  | '30d'
  | '90d'
  | 'all'
  | 'custom';

export interface MetricsQueryOptions {
  range: DateRangePreset;
  from?: string;
  to?: string;
}

export interface TimeSeriesPoint {
  bucket: string;
  label: string;
  views: number;
  sessions: number;
  actions: number;
  leads: number;
}

export interface MetricsComparison {
  pageViews: number | null;
  uniqueSessions: number | null;
  avgDwellSeconds: number | null;
  avgScrollDepth: number | null;
  highIntentClicks: number | null;
  totalLeads: number | null;
}

export interface ChannelConversionItem {
  label: string;
  sessions: number;
  highIntent: number;
  leads: number;
}

export interface VisitorSessionStep {
  eventType: AnalyticsEventType;
  path: string;
  label: string;
  valueNum: number;
  createdAt: string;
}

export interface VisitorSessionSummary {
  sessionId: string;
  deviceType: DeviceType;
  referrer: string;
  isReturning: boolean;
  entryPage: string;
  startedAt: string;
  lastActiveAt: string;
  pageCount: number;
  maxScroll: number;
  totalDwellSeconds: number;
  converted: boolean;
  highIntent: boolean;
  steps: VisitorSessionStep[];
}

export interface MetricsSummary {
  range: DateRangePreset;
  rangeLabel: string;
  fromDate: string;
  toDate: string;
  pageViews: number;
  uniqueSessions: number;
  returningSessions: number;
  avgDwellSeconds: number;
  avgScrollDepth: number;
  demoClicks: number;
  whatsappOpens: number;
  formSubmits: number;
  totalLeads: number;
  comparison: MetricsComparison;
  funnel: {
    visited: number;
    engaged50: number;
    highIntent: number;
    submitted: number;
  };
  timeSeries: TimeSeriesPoint[];
  devices: { label: string; count: number }[];
  referrers: { label: string; count: number }[];
  convertingSources: ChannelConversionItem[];
  topPages: {
    path: string;
    views: number;
    avgSeconds: number;
    avgScroll: number;
  }[];
  topModules: { label: string; count: number }[];
  leadsByRole: { label: string; count: number }[];
  leadsByStatus: { label: string; count: number }[];
  sessions: VisitorSessionSummary[];
  recentActivity: RecentActivityItem[];
}

interface LocalEventRecord {
  eventType: AnalyticsEventType;
  path: string;
  label: string;
  sessionId?: string;
  deviceType?: DeviceType;
  referrer?: string;
  valueNum?: number;
  isReturning?: boolean;
  createdAt: string;
}

interface LocalInquiryMeta {
  status: InquiryStatus;
  adminNotes: string;
  updatedAt: string;
}

const LOCAL_METRICS_KEY = 'sm_local_metrics_v1';
const LOCAL_INQUIRY_META_KEY = 'sm_inquiry_meta_v1';
const LOCAL_CUSTOM_INSIGHTS_KEY = 'sm_custom_insights_v1';
const VISITOR_SESSION_KEY = 'sm_visitor_session_id_v1';
const VISITOR_SEEN_KEY = 'sm_visitor_seen_v1';
const DEFAULT_INSIGHT_IMAGE =
  '/src/assets/images/editorial_blogs_hero_1796983867979.jpg';

function getVisitorSession(): { sessionId: string; isReturning: boolean } {
  if (typeof window === 'undefined') {
    return { sessionId: 'ssr', isReturning: false };
  }
  try {
    let sessionId = window.sessionStorage.getItem(VISITOR_SESSION_KEY) ?? '';
    if (!sessionId) {
      const rand = Math.random().toString(36).slice(2, 8);
      sessionId = `s-${Date.now().toString(36)}-${rand}`;
      window.sessionStorage.setItem(VISITOR_SESSION_KEY, sessionId);

      // Mark browser as returning only if a previous session existed
      const prevSession = window.localStorage.getItem(VISITOR_SEEN_KEY);
      if (!prevSession) {
        window.localStorage.setItem(VISITOR_SEEN_KEY, sessionId);
        return { sessionId, isReturning: false };
      }
      return { sessionId, isReturning: prevSession !== sessionId };
    }
    const storedFirst = window.localStorage.getItem(VISITOR_SEEN_KEY);
    return {
      sessionId,
      isReturning: Boolean(storedFirst && storedFirst !== sessionId),
    };
  } catch {
    return { sessionId: 'anon', isReturning: false };
  }
}

function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'Desktop';
  const w = window.innerWidth;
  if (w < 768) return 'Mobile';
  if (w < 1024) return 'Tablet';
  return 'Desktop';
}

function detectReferrer(): string {
  if (typeof window === 'undefined') return 'Direct';
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = (params.get('utm_source') ?? '').trim();
    if (utmSource) {
      return utmSource.charAt(0).toUpperCase() + utmSource.slice(1, 32);
    }
    const raw = document.referrer;
    if (!raw) return 'Direct';
    const host = new URL(raw).hostname.replace(/^www\./, '').toLowerCase();
    if (!host || host === window.location.hostname.replace(/^www\./, '').toLowerCase()) {
      return 'Direct';
    }
    if (host.includes('google.')) return 'Google';
    if (host.includes('linkedin.')) return 'LinkedIn';
    if (host.includes('instagram.')) return 'Instagram';
    if (host.includes('whatsapp.') || host.includes('wa.me')) return 'WhatsApp';
    if (host.includes('youtube.') || host.includes('youtu.be')) return 'YouTube';
    if (host === 't.co' || host.includes('twitter.') || host === 'x.com') {
      return 'X / Twitter';
    }
    return host.slice(0, 40);
  } catch {
    return 'Direct';
  }
}

function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

function authHeaders(token: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (token.trim()) {
    headers['X-Admin-Token'] = token.trim();
  }
  return headers;
}

async function tryParseJson(res: Response): Promise<Record<string, unknown> | null> {
  const ct = res.headers.get('content-type') ?? '';
  if (!ct.includes('application/json')) return null;
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function isLocalDevHost(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
}

/* ============================================================================
   PUBLIC TELEMETRY & INQUIRY SUBMISSION
   ============================================================================ */
export function trackSiteEvent(
  eventType: AnalyticsEventType,
  path: string,
  label = '',
  valueNum = 0
) {
  if (typeof window === 'undefined') return;
  const now = new Date().toISOString();
  const { sessionId, isReturning } = getVisitorSession();
  const deviceType = detectDeviceType();
  const referrer = detectReferrer();
  const safeVal = Number.isFinite(valueNum)
    ? Math.max(0, Math.min(1800, Math.round(valueNum)))
    : 0;

  // Always record locally so /admin works immediately in local preview
  const events = readJsonStorage<LocalEventRecord[]>(LOCAL_METRICS_KEY, []);
  const next: LocalEventRecord[] = [
    {
      eventType,
      path,
      label,
      sessionId,
      deviceType,
      referrer,
      valueNum: safeVal,
      isReturning,
      createdAt: now,
    },
    ...events,
  ].slice(0, 1000);
  writeJsonStorage(LOCAL_METRICS_KEY, next);

  // Fire-and-forget to Cloudflare Pages Function (quietly ignored on plain Vite dev)
  if (!isLocalDevHost()) {
    void fetch('/api/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType,
        path,
        label,
        sessionId,
        deviceType,
        referrer,
        valueNum: safeVal,
        isReturning,
      }),
      keepalive: true,
    }).catch(() => undefined);
  }
}

export async function submitInquiryToBackend(
  entry: SavedInquiryItem,
  honeypot = ''
): Promise<boolean> {
  if (isLocalDevHost()) return false;
  try {
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        referenceId: entry.referenceId,
        intentLabel: entry.intentLabel,
        fullName: entry.fullName,
        role: entry.role,
        organisation: entry.organisation,
        email: entry.email,
        phone: entry.phone,
        topic: entry.topic,
        notes: entry.notes,
        _honey: honeypot,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/* ============================================================================
   LOCAL STORAGE HELPERS (FOR LOCAL PREVIEW MODE)
   ============================================================================ */
function loadLocalAdminInquiries(): AdminInquiry[] {
  const base = loadInquiryHistory();
  const metaMap = readJsonStorage<Record<string, LocalInquiryMeta>>(
    LOCAL_INQUIRY_META_KEY,
    {}
  );
  return base.map((item) => {
    const meta = metaMap[item.referenceId];
    return {
      ...item,
      status: meta?.status ?? 'New',
      adminNotes: meta?.adminNotes ?? '',
      updatedAt: meta?.updatedAt ?? item.createdAt,
    };
  });
}

function loadLocalCustomInsights(): CustomInsightRecord[] {
  return readJsonStorage<CustomInsightRecord[]>(LOCAL_CUSTOM_INSIGHTS_KEY, []);
}

const DAY_MS = 24 * 60 * 60 * 1000;

function isValidIsoDate(value?: string): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`));
}

function toUtcDateStr(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function formatBucketLabel(dateStr: string, weekly: boolean): string {
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const [, m, d] = dateStr.split('-').map(Number);
  const short = `${d} ${months[(m ?? 1) - 1] ?? ''}`;
  return weekly ? `Wk ${short}` : short;
}

function weekStartDateStr(dateStr: string): string {
  const dt = new Date(`${dateStr}T00:00:00.000Z`);
  const diffToMon = (dt.getUTCDay() + 6) % 7;
  return toUtcDateStr(dt.getTime() - diffToMon * DAY_MS);
}

interface ResolvedDateWindow {
  range: DateRangePreset;
  rangeLabel: string;
  fromDate: string;
  toDate: string;
  startIso: string | null;
  endIso: string;
  prevStartIso: string | null;
  prevEndIso: string | null;
  spanDays: number;
  useWeeklyBuckets: boolean;
}

function resolveLocalDateWindow(
  options: MetricsQueryOptions
): ResolvedDateWindow {
  const range: DateRangePreset = options.range ?? '7d';
  const todayMs = Date.parse(`${toUtcDateStr(Date.now())}T00:00:00.000Z`);
  const todayStr = toUtcDateStr(todayMs);

  if (range === 'all') {
    return {
      range,
      rangeLabel: 'All Time',
      fromDate: '',
      toDate: todayStr,
      startIso: null,
      endIso: `${todayStr}T23:59:59.999Z`,
      prevStartIso: null,
      prevEndIso: null,
      spanDays: 0,
      useWeeklyBuckets: true,
    };
  }

  let startMs = todayMs - 6 * DAY_MS;
  let endMs = todayMs;
  let rangeLabel = 'Last 7 Days';

  if (range === 'today') {
    startMs = todayMs;
    endMs = todayMs;
    rangeLabel = 'Today';
  } else if (range === '30d') {
    startMs = todayMs - 29 * DAY_MS;
    endMs = todayMs;
    rangeLabel = 'Last 30 Days';
  } else if (range === '90d') {
    startMs = todayMs - 89 * DAY_MS;
    endMs = todayMs;
    rangeLabel = 'Last 90 Days';
  } else if (range === 'custom') {
    const fMs = isValidIsoDate(options.from)
      ? Date.parse(`${options.from}T00:00:00.000Z`)
      : todayMs - 13 * DAY_MS;
    const tMs = isValidIsoDate(options.to)
      ? Date.parse(`${options.to}T00:00:00.000Z`)
      : todayMs;
    startMs = Math.min(fMs, tMs);
    endMs = Math.max(fMs, tMs);
    if (endMs - startMs > 364 * DAY_MS) {
      startMs = endMs - 364 * DAY_MS;
    }
    rangeLabel = `${formatBucketLabel(toUtcDateStr(startMs), false)} – ${formatBucketLabel(toUtcDateStr(endMs), false)}`;
  }

  const spanDays = Math.max(1, Math.round((endMs - startMs) / DAY_MS) + 1);
  const fromDate = toUtcDateStr(startMs);
  const toDate = toUtcDateStr(endMs);
  const prevEndMs = startMs - DAY_MS;
  const prevStartMs = prevEndMs - (spanDays - 1) * DAY_MS;

  return {
    range,
    rangeLabel,
    fromDate,
    toDate,
    startIso: `${fromDate}T00:00:00.000Z`,
    endIso: `${toDate}T23:59:59.999Z`,
    prevStartIso: `${toUtcDateStr(prevStartMs)}T00:00:00.000Z`,
    prevEndIso: `${toUtcDateStr(prevEndMs)}T23:59:59.999Z`,
    spanDays,
    useWeeklyBuckets: spanDays > 31,
  };
}

function calcDelta(
  current: number,
  previous: number,
  hasComparison: boolean
): number | null {
  if (!hasComparison) return null;
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function computeLocalCore(events: LocalEventRecord[], inquiriesCount: number) {
  let pageViews = 0;
  let demoClicks = 0;
  let whatsappOpens = 0;
  let formSubmits = 0;
  let dwellSum = 0;
  let dwellCount = 0;
  const uniqueSessions = new Set<string>();
  const returningSessions = new Set<string>();
  const sessionPageMaxScroll = new Map<string, number>();

  for (const ev of events) {
    const sid = ev.sessionId || 'local-session';
    const val = Number(ev.valueNum) || 0;
    if (ev.eventType === 'page_view') {
      pageViews += 1;
      uniqueSessions.add(sid);
      if (ev.isReturning) returningSessions.add(sid);
    } else if (ev.eventType === 'demo_click') {
      demoClicks += 1;
    } else if (ev.eventType === 'whatsapp_open') {
      whatsappOpens += 1;
    } else if (ev.eventType === 'form_submit') {
      formSubmits += 1;
    } else if (ev.eventType === 'page_exit' && val > 0) {
      dwellSum += val;
      dwellCount += 1;
    } else if (ev.eventType === 'scroll_depth' && val > 0) {
      const spKey = `${sid}::${ev.path}`;
      const prevMax = sessionPageMaxScroll.get(spKey) ?? 0;
      if (val > prevMax) sessionPageMaxScroll.set(spKey, val);
    }
  }

  let maxScrollSum = 0;
  for (const v of sessionPageMaxScroll.values()) {
    maxScrollSum += v;
  }

  return {
    pageViews,
    uniqueSessions: uniqueSessions.size,
    returningSessions: returningSessions.size,
    avgDwellSeconds: dwellCount > 0 ? Math.round(dwellSum / dwellCount) : 0,
    avgScrollDepth:
      sessionPageMaxScroll.size > 0
        ? Math.round(maxScrollSum / sessionPageMaxScroll.size)
        : 0,
    demoClicks,
    whatsappOpens,
    formSubmits,
    highIntentClicks: demoClicks + whatsappOpens,
    totalLeads: Math.max(inquiriesCount, formSubmits),
  };
}

function buildLocalMetricsSummary(
  options: MetricsQueryOptions = { range: '7d' }
): MetricsSummary {
  const win = resolveLocalDateWindow(options);
  const allEvents = readJsonStorage<LocalEventRecord[]>(LOCAL_METRICS_KEY, []);
  const allInquiries = loadLocalAdminInquiries();

  const events = win.startIso
    ? allEvents.filter(
        (ev) => ev.createdAt >= win.startIso! && ev.createdAt <= win.endIso
      )
    : allEvents;
  const inquiries = win.startIso
    ? allInquiries.filter(
        (inq) => inq.createdAt >= win.startIso! && inq.createdAt <= win.endIso
      )
    : allInquiries;

  const hasComparison = Boolean(win.prevStartIso && win.prevEndIso);
  const prevEvents =
    hasComparison && win.prevStartIso && win.prevEndIso
      ? allEvents.filter(
          (ev) =>
            ev.createdAt >= win.prevStartIso! && ev.createdAt <= win.prevEndIso!
        )
      : [];
  const prevInquiriesCount =
    hasComparison && win.prevStartIso && win.prevEndIso
      ? allInquiries.filter(
          (inq) =>
            inq.createdAt >= win.prevStartIso! &&
            inq.createdAt <= win.prevEndIso!
        ).length
      : 0;

  const core = computeLocalCore(events, inquiries.length);
  const prevCore = computeLocalCore(prevEvents, prevInquiriesCount);

  const comparison: MetricsComparison = {
    pageViews: calcDelta(core.pageViews, prevCore.pageViews, hasComparison),
    uniqueSessions: calcDelta(
      core.uniqueSessions,
      prevCore.uniqueSessions,
      hasComparison
    ),
    avgDwellSeconds: calcDelta(
      core.avgDwellSeconds,
      prevCore.avgDwellSeconds,
      hasComparison
    ),
    avgScrollDepth: calcDelta(
      core.avgScrollDepth,
      prevCore.avgScrollDepth,
      hasComparison
    ),
    highIntentClicks: calcDelta(
      core.highIntentClicks,
      prevCore.highIntentClicks,
      hasComparison
    ),
    totalLeads: calcDelta(core.totalLeads, prevCore.totalLeads, hasComparison),
  };

  const engaged50Sessions = new Set<string>();
  const highIntentSessions = new Set<string>();
  const submittedSessions = new Set<string>();
  const deviceMap = new Map<string, number>();
  const referrerMap = new Map<string, number>();
  const channelMap = new Map<
    string,
    { sessions: Set<string>; highIntent: Set<string>; leads: Set<string> }
  >();
  const moduleMap = new Map<string, number>();
  const pageViewMap = new Map<string, number>();
  const pageDwellMap = new Map<string, { sum: number; count: number }>();
  const pageScrollMap = new Map<string, { sum: number; count: number }>();
  const sessionBuckets = new Map<string, LocalEventRecord[]>();

  for (const ev of events) {
    const sid = ev.sessionId || 'local-session';
    const dev = ev.deviceType || 'Desktop';
    const ref = ev.referrer || 'Direct';
    const val = Number(ev.valueNum) || 0;

    const list = sessionBuckets.get(sid) ?? [];
    list.push(ev);
    sessionBuckets.set(sid, list);

    let ch = channelMap.get(ref);
    if (!ch) {
      ch = { sessions: new Set(), highIntent: new Set(), leads: new Set() };
      channelMap.set(ref, ch);
    }

    if (ev.eventType === 'page_view') {
      deviceMap.set(dev, (deviceMap.get(dev) ?? 0) + 1);
      referrerMap.set(ref, (referrerMap.get(ref) ?? 0) + 1);
      pageViewMap.set(ev.path, (pageViewMap.get(ev.path) ?? 0) + 1);
      ch.sessions.add(sid);
    } else if (ev.eventType === 'scroll_depth' && val > 0) {
      if (val >= 50) engaged50Sessions.add(sid);
      const curScroll = pageScrollMap.get(ev.path) ?? { sum: 0, count: 0 };
      curScroll.sum += val;
      curScroll.count += 1;
      pageScrollMap.set(ev.path, curScroll);
    } else if (ev.eventType === 'page_exit' && val > 0) {
      const curDwell = pageDwellMap.get(ev.path) ?? { sum: 0, count: 0 };
      curDwell.sum += val;
      curDwell.count += 1;
      pageDwellMap.set(ev.path, curDwell);
    } else if (
      ev.eventType === 'demo_click' ||
      ev.eventType === 'whatsapp_open'
    ) {
      highIntentSessions.add(sid);
      ch.highIntent.add(sid);
    } else if (ev.eventType === 'form_submit') {
      submittedSessions.add(sid);
      ch.highIntent.add(sid);
      ch.leads.add(sid);
    } else if (ev.eventType === 'module_view' && ev.label) {
      moduleMap.set(ev.label, (moduleMap.get(ev.label) ?? 0) + 1);
    }
  }

  // Time series buckets
  let effectiveStartDate = win.fromDate;
  if (!effectiveStartDate) {
    let earliest = win.toDate;
    for (const ev of events) {
      const d = ev.createdAt.slice(0, 10);
      if (d && d < earliest) earliest = d;
    }
    for (const inq of inquiries) {
      const d = inq.createdAt.slice(0, 10);
      if (d && d < earliest) earliest = d;
    }
    const minStartMs = Date.parse(`${win.toDate}T00:00:00.000Z`) - 6 * DAY_MS;
    const earliestMs = Date.parse(`${earliest}T00:00:00.000Z`);
    effectiveStartDate = toUtcDateStr(Math.min(minStartMs, earliestMs));
  }

  const startMs = Date.parse(`${effectiveStartDate}T00:00:00.000Z`);
  const endMs = Date.parse(`${win.toDate}T00:00:00.000Z`);
  const effectiveSpanDays = Math.max(
    1,
    Math.round((endMs - startMs) / DAY_MS) + 1
  );
  const weekly =
    win.range === 'all' ? effectiveSpanDays > 31 : win.useWeeklyBuckets;

  const bucketMap = new Map<
    string,
    { views: number; sessions: Set<string>; actions: number; leads: number }
  >();
  const ensureBucket = (key: string) => {
    let b = bucketMap.get(key);
    if (!b) {
      b = { views: 0, sessions: new Set(), actions: 0, leads: 0 };
      bucketMap.set(key, b);
    }
    return b;
  };

  if (weekly) {
    const firstWk = weekStartDateStr(effectiveStartDate);
    const lastWk = weekStartDateStr(win.toDate);
    let cursor = Date.parse(`${firstWk}T00:00:00.000Z`);
    const endWkMs = Date.parse(`${lastWk}T00:00:00.000Z`);
    while (cursor <= endWkMs) {
      ensureBucket(toUtcDateStr(cursor));
      cursor += 7 * DAY_MS;
    }
  } else {
    let cursor = startMs;
    while (cursor <= endMs) {
      ensureBucket(toUtcDateStr(cursor));
      cursor += DAY_MS;
    }
  }

  for (const ev of events) {
    const day = ev.createdAt.slice(0, 10);
    if (!day) continue;
    const b = bucketMap.get(weekly ? weekStartDateStr(day) : day);
    if (!b) continue;
    const sid = ev.sessionId || 'local-session';
    if (ev.eventType === 'page_view') {
      b.views += 1;
      b.sessions.add(sid);
    } else if (
      ev.eventType === 'demo_click' ||
      ev.eventType === 'whatsapp_open' ||
      ev.eventType === 'form_submit'
    ) {
      b.actions += 1;
    }
  }
  for (const inq of inquiries) {
    const day = inq.createdAt.slice(0, 10);
    if (!day) continue;
    const b = bucketMap.get(weekly ? weekStartDateStr(day) : day);
    if (!b) continue;
    b.leads += 1;
  }

  const timeSeries: TimeSeriesPoint[] = Array.from(bucketMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([bucket, data]) => ({
      bucket,
      label: formatBucketLabel(bucket, weekly),
      views: data.views,
      sessions: data.sessions.size,
      actions: data.actions,
      leads: data.leads,
    }));

  const sessions: VisitorSessionSummary[] = Array.from(sessionBuckets.entries())
    .map(([sessionId, rows]) => {
      const chronological = [...rows].sort((a, b) =>
        a.createdAt.localeCompare(b.createdAt)
      );
      const first = chronological[0];
      const last = chronological[chronological.length - 1];
      const firstView = chronological.find((r) => r.eventType === 'page_view');
      let pageCount = 0;
      let maxScroll = 0;
      let totalDwellSeconds = 0;
      let highIntent = false;
      let converted = false;
      let isReturning = false;

      for (const r of chronological) {
        if (r.eventType === 'page_view') pageCount += 1;
        if (r.eventType === 'scroll_depth' && Number(r.valueNum) > maxScroll) {
          maxScroll = Number(r.valueNum);
        }
        if (r.eventType === 'page_exit' && Number(r.valueNum) > 0) {
          totalDwellSeconds += Number(r.valueNum);
        }
        if (
          r.eventType === 'demo_click' ||
          r.eventType === 'whatsapp_open' ||
          r.eventType === 'form_submit'
        ) {
          highIntent = true;
        }
        if (r.eventType === 'form_submit') converted = true;
        if (r.isReturning) isReturning = true;
      }

      return {
        sessionId,
        deviceType: first?.deviceType ?? 'Desktop',
        referrer: first?.referrer ?? 'Direct',
        isReturning,
        entryPage: firstView?.path ?? first?.path ?? '/',
        startedAt: first?.createdAt ?? '',
        lastActiveAt: last?.createdAt ?? '',
        pageCount,
        maxScroll,
        totalDwellSeconds,
        converted,
        highIntent,
        steps: chronological.slice(0, 40).map((s) => ({
          eventType: s.eventType,
          path: s.path,
          label: s.label,
          valueNum: Number(s.valueNum) || 0,
          createdAt: s.createdAt,
        })),
      };
    })
    .sort((a, b) => b.lastActiveAt.localeCompare(a.lastActiveAt))
    .slice(0, 20);

  const roleMap = new Map<string, number>();
  const statusMap = new Map<string, number>();
  for (const inq of inquiries) {
    roleMap.set(inq.role, (roleMap.get(inq.role) ?? 0) + 1);
    statusMap.set(inq.status, (statusMap.get(inq.status) ?? 0) + 1);
  }

  const convertingSources: ChannelConversionItem[] = Array.from(
    channelMap.entries()
  )
    .map(([label, stats]) => ({
      label,
      sessions: stats.sessions.size,
      highIntent: stats.highIntent.size,
      leads: stats.leads.size,
    }))
    .sort(
      (a, b) =>
        b.leads - a.leads ||
        b.highIntent - a.highIntent ||
        b.sessions - a.sessions
    )
    .slice(0, 6);

  return {
    range: win.range,
    rangeLabel: win.rangeLabel,
    fromDate: win.fromDate,
    toDate: win.toDate,
    pageViews: core.pageViews,
    uniqueSessions: core.uniqueSessions,
    returningSessions: core.returningSessions,
    avgDwellSeconds: core.avgDwellSeconds,
    avgScrollDepth: core.avgScrollDepth,
    demoClicks: core.demoClicks,
    whatsappOpens: core.whatsappOpens,
    formSubmits: core.formSubmits,
    totalLeads: core.totalLeads,
    comparison,
    funnel: {
      visited: core.uniqueSessions,
      engaged50: engaged50Sessions.size,
      highIntent: highIntentSessions.size,
      submitted: Math.max(submittedSessions.size, core.totalLeads),
    },
    timeSeries,
    devices: Array.from(deviceMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
    referrers: Array.from(referrerMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    convertingSources,
    topPages: Array.from(pageViewMap.entries())
      .map(([path, views]) => {
        const d = pageDwellMap.get(path);
        const s = pageScrollMap.get(path);
        return {
          path,
          views,
          avgSeconds: d && d.count > 0 ? Math.round(d.sum / d.count) : 0,
          avgScroll: s && s.count > 0 ? Math.round(s.sum / s.count) : 0,
        };
      })
      .sort((a, b) => b.views - a.views)
      .slice(0, 8),
    topModules: Array.from(moduleMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    leadsByRole: Array.from(roleMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    leadsByStatus: Array.from(statusMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
    sessions,
    recentActivity: events.slice(0, 25).map((ev) => ({
      eventType: ev.eventType,
      path: ev.path,
      label: ev.label,
      deviceType: ev.deviceType ?? 'Desktop',
      referrer: ev.referrer ?? 'Direct',
      valueNum: Number(ev.valueNum) || 0,
      isReturning: Boolean(ev.isReturning),
      createdAt: ev.createdAt,
    })),
  };
}

/* ============================================================================
   ADMIN API CLIENT (AUTO-FALLS BACK TO LOCAL PREVIEW ON PLAIN VITE DEV)
   ============================================================================ */
export async function adminFetchInquiries(token: string): Promise<{
  mode: BackendMode;
  inquiries: AdminInquiry[];
  unauthorized?: boolean;
}> {
  if (!isLocalDevHost()) {
    try {
      const res = await fetch('/api/inquiries', {
        method: 'GET',
        headers: authHeaders(token),
      });
      if (res.status === 401) {
        return { mode: 'cloudflare', inquiries: [], unauthorized: true };
      }
      const data = await tryParseJson(res);
      if (res.ok && data && Array.isArray(data.inquiries)) {
        return {
          mode: 'cloudflare',
          inquiries: data.inquiries as AdminInquiry[],
        };
      }
    } catch {
      // Fallback below
    }
  }
  return { mode: 'local', inquiries: loadLocalAdminInquiries() };
}

export async function adminUpdateInquiry(
  token: string,
  referenceId: string,
  patch: { status?: InquiryStatus; adminNotes?: string }
): Promise<{ mode: BackendMode; ok: boolean }> {
  if (!isLocalDevHost()) {
    try {
      const res = await fetch('/api/inquiries', {
        method: 'PATCH',
        headers: authHeaders(token),
        body: JSON.stringify({ referenceId, ...patch }),
      });
      if (res.ok) return { mode: 'cloudflare', ok: true };
      if (res.status === 401 || res.status === 503) {
        return { mode: 'cloudflare', ok: false };
      }
    } catch {
      // Fallback below
    }
  }

  const metaMap = readJsonStorage<Record<string, LocalInquiryMeta>>(
    LOCAL_INQUIRY_META_KEY,
    {}
  );
  const existing = metaMap[referenceId] ?? {
    status: 'New' as InquiryStatus,
    adminNotes: '',
    updatedAt: new Date().toISOString(),
  };
  metaMap[referenceId] = {
    status: patch.status ?? existing.status,
    adminNotes:
      typeof patch.adminNotes === 'string'
        ? patch.adminNotes
        : existing.adminNotes,
    updatedAt: new Date().toISOString(),
  };
  writeJsonStorage(LOCAL_INQUIRY_META_KEY, metaMap);
  return { mode: 'local', ok: true };
}

export async function adminFetchMetrics(
  token: string,
  options: MetricsQueryOptions = { range: '7d' }
): Promise<{
  mode: BackendMode;
  summary: MetricsSummary;
  unauthorized?: boolean;
}> {
  if (!isLocalDevHost()) {
    try {
      const qs = new URLSearchParams({ range: options.range });
      if (options.range === 'custom') {
        if (options.from) qs.set('from', options.from);
        if (options.to) qs.set('to', options.to);
      }
      const res = await fetch(`/api/metrics?${qs.toString()}`, {
        method: 'GET',
        headers: authHeaders(token),
      });
      if (res.status === 401) {
        return {
          mode: 'cloudflare',
          summary: buildLocalMetricsSummary(options),
          unauthorized: true,
        };
      }
      const data = await tryParseJson(res);
      if (res.ok && data && data.summary) {
        return {
          mode: 'cloudflare',
          summary: data.summary as MetricsSummary,
        };
      }
    } catch {
      // Fallback below
    }
  }
  return { mode: 'local', summary: buildLocalMetricsSummary(options) };
}

export async function adminFetchInsights(token: string): Promise<{
  mode: BackendMode;
  insights: CustomInsightRecord[];
}> {
  if (!isLocalDevHost()) {
    try {
      const res = await fetch('/api/insights', {
        method: 'GET',
        headers: authHeaders(token),
      });
      const data = await tryParseJson(res);
      if (res.ok && data && Array.isArray(data.insights)) {
        return {
          mode: 'cloudflare',
          insights: data.insights as CustomInsightRecord[],
        };
      }
    } catch {
      // Fallback below
    }
  }
  return { mode: 'local', insights: loadLocalCustomInsights() };
}

export async function adminSaveInsight(
  token: string,
  input: CustomInsightInput
): Promise<{ mode: BackendMode; ok: boolean; record?: CustomInsightRecord }> {
  const now = new Date().toISOString();
  const slug = (input.id?.trim() || input.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);

  const record: CustomInsightRecord = {
    id: slug || `insight-${Date.now().toString(36)}`,
    category: input.category,
    readTime: input.readTime.trim() || '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    image: input.image || DEFAULT_INSIGHT_IMAGE,
    imageAlt: input.imageAlt || input.title.trim(),
    keyTakeaways: input.keyTakeaways.filter(Boolean),
    sections: input.sections.filter(
      (s) => s.heading.trim() && s.paragraphs.length > 0
    ),
    published: input.published,
    createdAt: now,
    updatedAt: now,
  };

  if (!isLocalDevHost()) {
    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify(record),
      });
      if (res.ok) return { mode: 'cloudflare', ok: true, record };
      if (res.status === 401 || res.status === 503) {
        return { mode: 'cloudflare', ok: false };
      }
    } catch {
      // Fallback below
    }
  }

  const list = loadLocalCustomInsights().filter((item) => item.id !== record.id);
  writeJsonStorage(LOCAL_CUSTOM_INSIGHTS_KEY, [record, ...list]);
  return { mode: 'local', ok: true, record };
}

export async function adminDeleteInsight(
  token: string,
  id: string
): Promise<{ mode: BackendMode; ok: boolean }> {
  if (!isLocalDevHost()) {
    try {
      const res = await fetch(`/api/insights?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (res.ok) return { mode: 'cloudflare', ok: true };
      if (res.status === 401 || res.status === 503) {
        return { mode: 'cloudflare', ok: false };
      }
    } catch {
      // Fallback below
    }
  }

  const next = loadLocalCustomInsights().filter((item) => item.id !== id);
  writeJsonStorage(LOCAL_CUSTOM_INSIGHTS_KEY, next);
  return { mode: 'local', ok: true };
}

export async function fetchPublishedCustomInsights(): Promise<BlogArticle[]> {
  if (!isLocalDevHost()) {
    try {
      const res = await fetch('/api/insights', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      const data = await tryParseJson(res);
      if (res.ok && data && Array.isArray(data.insights)) {
        return (data.insights as CustomInsightRecord[]).filter(
          (item) => item.published
        );
      }
    } catch {
      // Fallback below
    }
  }
  return loadLocalCustomInsights().filter((item) => item.published);
}
