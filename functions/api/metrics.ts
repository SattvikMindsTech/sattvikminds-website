import {
  checkRateLimit,
  errorResponse,
  getClientIp,
  guardFailedAdminAuth,
  isBodyTooLarge,
  jsonResponse,
  safeText,
  type PagesContext,
} from './_shared';

type DateRangePreset = 'today' | '7d' | '30d' | '90d' | 'all' | 'custom';

interface RawEventRow {
  event_type: string;
  path: string;
  label: string;
  session_id: string;
  device_type: string;
  referrer: string;
  value_num: number;
  is_returning: number;
  created_at: string;
}

interface RawInquiryRow {
  role: string;
  status: string;
  created_at: string;
}

interface DateWindow {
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

const ALLOWED_EVENTS = new Set([
  'page_view',
  'scroll_depth',
  'page_exit',
  'demo_click',
  'whatsapp_open',
  'form_submit',
  'module_view',
  'insight_read',
]);

const ALLOWED_DEVICES = new Set(['Desktop', 'Mobile', 'Tablet']);
const ALLOWED_RANGES = new Set<DateRangePreset>([
  'today',
  '7d',
  '30d',
  '90d',
  'all',
  'custom',
]);
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ROWS = 5000;

function isValidDateStr(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`));
}

function toUtcDateStr(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function startOfDayIso(dateStr: string): string {
  return `${dateStr}T00:00:00.000Z`;
}

function endOfDayIso(dateStr: string): string {
  return `${dateStr}T23:59:59.999Z`;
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
  const day = dt.getUTCDay(); // 0=Sun .. 6=Sat
  const diffToMon = (day + 6) % 7;
  return toUtcDateStr(dt.getTime() - diffToMon * DAY_MS);
}

function resolveDateWindow(
  rawRange: string | null,
  fromParam: string | null,
  toParam: string | null
): DateWindow {
  const range: DateRangePreset = ALLOWED_RANGES.has(rawRange as DateRangePreset)
    ? (rawRange as DateRangePreset)
    : '7d';
  const todayMs = Date.parse(`${toUtcDateStr(Date.now())}T00:00:00.000Z`);
  const todayStr = toUtcDateStr(todayMs);

  if (range === 'all') {
    return {
      range,
      rangeLabel: 'All Time',
      fromDate: '',
      toDate: todayStr,
      startIso: null,
      endIso: endOfDayIso(todayStr),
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
    const fValid = isValidDateStr(fromParam) ? Date.parse(`${fromParam}T00:00:00.000Z`) : todayMs - 13 * DAY_MS;
    const tValid = isValidDateStr(toParam) ? Date.parse(`${toParam}T00:00:00.000Z`) : todayMs;
    startMs = Math.min(fValid, tValid);
    endMs = Math.max(fValid, tValid);
    const maxSpanMs = 364 * DAY_MS;
    if (endMs - startMs > maxSpanMs) {
      startMs = endMs - maxSpanMs;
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
    startIso: startOfDayIso(fromDate),
    endIso: endOfDayIso(toDate),
    prevStartIso: startOfDayIso(toUtcDateStr(prevStartMs)),
    prevEndIso: endOfDayIso(toUtcDateStr(prevEndMs)),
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

function computeCoreAggregates(
  events: RawEventRow[],
  inquiriesCount: number
) {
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
    const sid = (ev.session_id || '').trim() || 'legacy-session';
    const val = Number(ev.value_num) || 0;
    if (ev.event_type === 'page_view') {
      pageViews += 1;
      uniqueSessions.add(sid);
      if (ev.is_returning) returningSessions.add(sid);
    } else if (ev.event_type === 'demo_click') {
      demoClicks += 1;
    } else if (ev.event_type === 'whatsapp_open') {
      whatsappOpens += 1;
    } else if (ev.event_type === 'form_submit') {
      formSubmits += 1;
    } else if (ev.event_type === 'page_exit' && val > 0) {
      dwellSum += val;
      dwellCount += 1;
    } else if (ev.event_type === 'scroll_depth' && val > 0) {
      const spKey = `${sid}::${ev.path}`;
      const prev = sessionPageMaxScroll.get(spKey) ?? 0;
      if (val > prev) sessionPageMaxScroll.set(spKey, val);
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

function buildTimeSeries(
  events: RawEventRow[],
  inquiries: RawInquiryRow[],
  win: DateWindow
) {
  let effectiveStartDate = win.fromDate;
  if (!effectiveStartDate) {
    let earliest = win.toDate;
    for (const ev of events) {
      const d = ev.created_at.slice(0, 10);
      if (d && d < earliest) earliest = d;
    }
    for (const inq of inquiries) {
      const d = inq.created_at.slice(0, 10);
      if (d && d < earliest) earliest = d;
    }
    // Keep chart clean when all-time spans a single day or has no events
    const minStartMs = Date.parse(`${win.toDate}T00:00:00.000Z`) - 6 * DAY_MS;
    const earliestMs = Date.parse(`${earliest}T00:00:00.000Z`);
    effectiveStartDate = toUtcDateStr(Math.min(minStartMs, earliestMs));
  }

  const startMs = Date.parse(`${effectiveStartDate}T00:00:00.000Z`);
  const endMs = Date.parse(`${win.toDate}T00:00:00.000Z`);
  const spanDays = Math.max(1, Math.round((endMs - startMs) / DAY_MS) + 1);
  const weekly = win.range === 'all' ? spanDays > 31 : win.useWeeklyBuckets;

  const bucketMap = new Map<
    string,
    {
      views: number;
      sessions: Set<string>;
      actions: number;
      leads: number;
    }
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
    const day = ev.created_at.slice(0, 10);
    if (!day) continue;
    const key = weekly ? weekStartDateStr(day) : day;
    const b = bucketMap.get(key);
    if (!b) continue;
    const sid = (ev.session_id || '').trim() || 'legacy-session';
    if (ev.event_type === 'page_view') {
      b.views += 1;
      b.sessions.add(sid);
    } else if (
      ev.event_type === 'demo_click' ||
      ev.event_type === 'whatsapp_open'
    ) {
      b.actions += 1;
    } else if (ev.event_type === 'form_submit') {
      b.actions += 1;
    }
  }

  for (const inq of inquiries) {
    const day = inq.created_at.slice(0, 10);
    if (!day) continue;
    const key = weekly ? weekStartDateStr(day) : day;
    const b = bucketMap.get(key);
    if (!b) continue;
    b.leads += 1;
  }

  return Array.from(bucketMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([bucket, data]) => ({
      bucket,
      label: formatBucketLabel(bucket, weekly),
      views: data.views,
      sessions: data.sessions.size,
      actions: data.actions,
      leads: data.leads,
    }));
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ ok: true, skipped: true });
  }
  if (isBodyTooLarge(request, 4_096)) {
    return errorResponse('Metric payload too large.', 413);
  }
  const rl = checkRateLimit(`metrics-post:${getClientIp(request)}`, 120, 60_000);
  if (rl.limited) {
    return jsonResponse(
      { ok: false, error: 'Rate limit exceeded.', throttled: true },
      429,
      { 'Retry-After': String(rl.retryAfterSec) }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  const eventType = safeText(body.eventType, 40);
  if (!ALLOWED_EVENTS.has(eventType)) {
    return errorResponse('Unsupported eventType.', 400);
  }

  const path = safeText(body.path, 200) || '/';
  const label = safeText(body.label, 120);
  const sessionId = safeText(body.sessionId, 80);
  const rawDevice = safeText(body.deviceType, 20);
  const deviceType = ALLOWED_DEVICES.has(rawDevice) ? rawDevice : 'Desktop';
  const referrer = safeText(body.referrer, 80) || 'Direct';
  const rawValue = Number(body.valueNum);
  const valueNum = Number.isFinite(rawValue)
    ? Math.max(0, Math.min(1800, Math.round(rawValue)))
    : 0;
  const isReturning = body.isReturning ? 1 : 0;
  const now = new Date().toISOString();

  try {
    await env.DB.prepare(
      `INSERT INTO analytics_events
        (event_type, path, label, session_id, device_type, referrer, value_num, is_returning, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        eventType,
        path,
        label,
        sessionId,
        deviceType,
        referrer,
        valueNum,
        isReturning,
        now
      )
      .run();

    return jsonResponse({ ok: true });
  } catch (err) {
    console.error('POST /api/metrics failed:', err);
    return errorResponse('Failed to record metric.', 500);
  }
}

export async function onRequestGet({ request, env }: PagesContext): Promise<Response> {
  if (!env.DB) {
    return errorResponse('D1 database binding (DB) is not configured yet.', 503);
  }
  const authDenied = guardFailedAdminAuth(request, env, 'metrics-get');
  if (authDenied) {
    return authDenied;
  }

  const url = new URL(request.url);
  const win = resolveDateWindow(
    url.searchParams.get('range'),
    url.searchParams.get('from'),
    url.searchParams.get('to')
  );

  try {
    const eventsQuery = win.startIso
      ? env.DB.prepare(
          `SELECT event_type, path, label, session_id, device_type, referrer, value_num, is_returning, created_at
           FROM analytics_events
           WHERE created_at >= ? AND created_at <= ?
           ORDER BY created_at DESC, id DESC
           LIMIT ${MAX_ROWS}`
        ).bind(win.startIso, win.endIso)
      : env.DB.prepare(
          `SELECT event_type, path, label, session_id, device_type, referrer, value_num, is_returning, created_at
           FROM analytics_events
           ORDER BY created_at DESC, id DESC
           LIMIT ${MAX_ROWS}`
        );

    const inquiriesQuery = win.startIso
      ? env.DB.prepare(
          `SELECT role, status, created_at
           FROM inquiries
           WHERE created_at >= ? AND created_at <= ?
           ORDER BY created_at DESC
           LIMIT ${MAX_ROWS}`
        ).bind(win.startIso, win.endIso)
      : env.DB.prepare(
          `SELECT role, status, created_at
           FROM inquiries
           ORDER BY created_at DESC
           LIMIT ${MAX_ROWS}`
        );

    const [eventsRes, inquiriesRes] = await Promise.all([
      eventsQuery.all<RawEventRow>(),
      inquiriesQuery.all<RawInquiryRow>(),
    ]);

    const events = eventsRes.results;
    const inquiries = inquiriesRes.results;

    let prevEvents: RawEventRow[] = [];
    let prevInquiriesCount = 0;
    const hasComparison = Boolean(win.prevStartIso && win.prevEndIso);

    if (hasComparison && win.prevStartIso && win.prevEndIso) {
      const [prevEventsRes, prevInqRes] = await Promise.all([
        env.DB.prepare(
          `SELECT event_type, path, label, session_id, device_type, referrer, value_num, is_returning, created_at
           FROM analytics_events
           WHERE created_at >= ? AND created_at <= ?
           LIMIT ${MAX_ROWS}`
        )
          .bind(win.prevStartIso, win.prevEndIso)
          .all<RawEventRow>(),
        env.DB.prepare(
          `SELECT COUNT(*) as cnt FROM inquiries WHERE created_at >= ? AND created_at <= ?`
        )
          .bind(win.prevStartIso, win.prevEndIso)
          .first<{ cnt: number }>(),
      ]);
      prevEvents = prevEventsRes.results;
      prevInquiriesCount = Number(prevInqRes?.cnt) || 0;
    }

    const core = computeCoreAggregates(events, inquiries.length);
    const prevCore = computeCoreAggregates(prevEvents, prevInquiriesCount);

    const comparison = {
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
    const sessionBuckets = new Map<string, RawEventRow[]>();

    for (const ev of events) {
      const sid = (ev.session_id || '').trim() || 'legacy-session';
      const dev = ev.device_type || 'Desktop';
      const ref = ev.referrer || 'Direct';
      const val = Number(ev.value_num) || 0;

      const list = sessionBuckets.get(sid) ?? [];
      list.push(ev);
      sessionBuckets.set(sid, list);

      let ch = channelMap.get(ref);
      if (!ch) {
        ch = { sessions: new Set(), highIntent: new Set(), leads: new Set() };
        channelMap.set(ref, ch);
      }

      if (ev.event_type === 'page_view') {
        deviceMap.set(dev, (deviceMap.get(dev) ?? 0) + 1);
        referrerMap.set(ref, (referrerMap.get(ref) ?? 0) + 1);
        pageViewMap.set(ev.path, (pageViewMap.get(ev.path) ?? 0) + 1);
        ch.sessions.add(sid);
      } else if (ev.event_type === 'scroll_depth' && val > 0) {
        if (val >= 50) engaged50Sessions.add(sid);
        const curScroll = pageScrollMap.get(ev.path) ?? { sum: 0, count: 0 };
        curScroll.sum += val;
        curScroll.count += 1;
        pageScrollMap.set(ev.path, curScroll);
      } else if (ev.event_type === 'page_exit' && val > 0) {
        const curDwell = pageDwellMap.get(ev.path) ?? { sum: 0, count: 0 };
        curDwell.sum += val;
        curDwell.count += 1;
        pageDwellMap.set(ev.path, curDwell);
      } else if (
        ev.event_type === 'demo_click' ||
        ev.event_type === 'whatsapp_open'
      ) {
        highIntentSessions.add(sid);
        ch.highIntent.add(sid);
      } else if (ev.event_type === 'form_submit') {
        submittedSessions.add(sid);
        ch.highIntent.add(sid);
        ch.leads.add(sid);
      } else if (ev.event_type === 'module_view' && ev.label) {
        moduleMap.set(ev.label, (moduleMap.get(ev.label) ?? 0) + 1);
      }
    }

    const sessions = Array.from(sessionBuckets.entries())
      .map(([sessionId, rows]) => {
        const chronological = [...rows].sort((a, b) =>
          a.created_at.localeCompare(b.created_at)
        );
        const first = chronological[0];
        const last = chronological[chronological.length - 1];
        const firstView = chronological.find((r) => r.event_type === 'page_view');
        let pageCount = 0;
        let maxScroll = 0;
        let totalDwellSeconds = 0;
        let highIntent = false;
        let converted = false;
        let isReturning = false;

        for (const r of chronological) {
          if (r.event_type === 'page_view') pageCount += 1;
          if (r.event_type === 'scroll_depth' && Number(r.value_num) > maxScroll) {
            maxScroll = Number(r.value_num);
          }
          if (r.event_type === 'page_exit' && Number(r.value_num) > 0) {
            totalDwellSeconds += Number(r.value_num);
          }
          if (
            r.event_type === 'demo_click' ||
            r.event_type === 'whatsapp_open' ||
            r.event_type === 'form_submit'
          ) {
            highIntent = true;
          }
          if (r.event_type === 'form_submit') converted = true;
          if (r.is_returning) isReturning = true;
        }

        return {
          sessionId,
          deviceType: first?.device_type || 'Desktop',
          referrer: first?.referrer || 'Direct',
          isReturning,
          entryPage: firstView?.path || first?.path || '/',
          startedAt: first?.created_at || '',
          lastActiveAt: last?.created_at || '',
          pageCount,
          maxScroll,
          totalDwellSeconds,
          converted,
          highIntent,
          steps: chronological.slice(0, 40).map((s) => ({
            eventType: s.event_type,
            path: s.path,
            label: s.label,
            valueNum: Number(s.value_num) || 0,
            createdAt: s.created_at,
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

    const convertingSources = Array.from(channelMap.entries())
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

    return jsonResponse({
      ok: true,
      summary: {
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
        timeSeries: buildTimeSeries(events, inquiries, win),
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
        recentActivity: events.slice(0, 25).map((r) => ({
          eventType: r.event_type,
          path: r.path,
          label: r.label,
          deviceType: r.device_type || 'Desktop',
          referrer: r.referrer || 'Direct',
          valueNum: Number(r.value_num) || 0,
          isReturning: Boolean(r.is_returning),
          createdAt: r.created_at,
        })),
      },
    });
  } catch (err) {
    console.error('GET /api/metrics failed:', err);
    return errorResponse('Failed to load metrics.', 500);
  }
}
