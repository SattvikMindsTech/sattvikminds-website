import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Globe,
  Inbox,
  Lock,
  LogOut,
  Monitor,
  MousePointerClick,
  Pencil,
  Plus,
  RefreshCw,
  Route,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { BLOG_ARTICLES, type BlogCategory } from '../data/pagesData';
import { BRAND_DETAILS } from '../data/sattvikData';
import {
  adminDeleteInsight,
  adminFetchInquiries,
  adminFetchInsights,
  adminFetchMetrics,
  adminSaveInsight,
  adminUpdateInquiry,
  isLocalDevHost,
  type AdminInquiry,
  type AnalyticsEventType,
  type BackendMode,
  type CustomInsightRecord,
  type DateRangePreset,
  type InquiryStatus,
  type MetricsQueryOptions,
  type MetricsSummary,
  type RecentActivityItem,
  type VisitorSessionSummary,
} from '../utils/adminClient';
import type { PageRoute } from './SiteChrome';

interface AdminDashboardPageProps {
  onNavigate: (
    route: PageRoute,
    options?: { insightId?: string | null }
  ) => void;
}

type AdminTab = 'metrics' | 'leads' | 'insights';

const STATUS_OPTIONS: InquiryStatus[] = [
  'New',
  'Demo Scheduled',
  'Follow-up',
  'Closed',
];

const INSIGHT_CATEGORY_OPTIONS: Exclude<BlogCategory, 'All'>[] = [
  'Clinical Practice',
  'Global Research',
  'Clinic Setup',
  'Rehab & Recovery',
  'Workplace Care',
];

const SESSION_TOKEN_KEY = 'sm_admin_session_token_v1';

const STATUS_BADGE_MAP: Record<InquiryStatus, string> = {
  New: 'bg-blue-50 text-[#192682] border-blue-200',
  'Demo Scheduled': 'bg-amber-50 text-amber-800 border-amber-200',
  'Follow-up': 'bg-purple-50 text-purple-800 border-purple-200',
  Closed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const EMPTY_METRICS: MetricsSummary = {
  range: '7d',
  rangeLabel: 'Last 7 Days',
  fromDate: '',
  toDate: '',
  pageViews: 0,
  uniqueSessions: 0,
  returningSessions: 0,
  avgDwellSeconds: 0,
  avgScrollDepth: 0,
  demoClicks: 0,
  whatsappOpens: 0,
  formSubmits: 0,
  totalLeads: 0,
  comparison: {
    pageViews: null,
    uniqueSessions: null,
    avgDwellSeconds: null,
    avgScrollDepth: null,
    highIntentClicks: null,
    totalLeads: null,
  },
  funnel: {
    visited: 0,
    engaged50: 0,
    highIntent: 0,
    submitted: 0,
  },
  timeSeries: [],
  devices: [],
  referrers: [],
  convertingSources: [],
  topPages: [],
  topModules: [],
  leadsByRole: [],
  leadsByStatus: [],
  sessions: [],
  recentActivity: [],
};

type ActivityFilter = 'all' | 'views' | 'scrolls' | 'clicks' | 'leads';
type ChartMetricKey = 'views' | 'sessions' | 'actions' | 'leads';
type MovementViewMode = 'journeys' | 'feed';

const DATE_PRESETS: { id: DateRangePreset; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
  { id: 'all', label: 'All' },
  { id: 'custom', label: 'Custom' },
];

const CHART_METRICS: {
  key: ChartMetricKey;
  label: string;
  stroke: string;
  fill: string;
  dot: string;
}[] = [
  {
    key: 'views',
    label: 'Views',
    stroke: '#192682',
    fill: 'rgba(25, 38, 130, 0.14)',
    dot: '#192682',
  },
  {
    key: 'sessions',
    label: 'Sessions',
    stroke: '#2438C9',
    fill: 'rgba(36, 56, 201, 0.14)',
    dot: '#2438C9',
  },
  {
    key: 'actions',
    label: 'High-Intent',
    stroke: '#D97706',
    fill: 'rgba(255, 201, 60, 0.28)',
    dot: '#D97706',
  },
  {
    key: 'leads',
    label: 'Leads',
    stroke: '#059669',
    fill: 'rgba(16, 185, 129, 0.18)',
    dot: '#059669',
  },
];

function todayDateInput(offsetDays = 0): string {
  const dt = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
  return dt.toISOString().slice(0, 10);
}

function formatClockTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(11, 16);
  }
}

function renderDeltaBadge(delta: number | null) {
  if (delta === null) return null;
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 tabular-nums">
        <TrendingUp className="h-3 w-3" />+{delta}%
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-semibold text-red-700 tabular-nums">
        <TrendingDown className="h-3 w-3" />
        {delta}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-site-surface px-2 py-0.5 text-[10.5px] font-semibold text-site-ink-muted tabular-nums">
      0%
    </span>
  );
}

// WHY: Prefix leading spreadsheet formula characters (=, +, -, @, tab, CR)
// with a single quote so exported CSVs cannot execute formulas in Excel/Sheets.
function escapeCsvCell(val: string | number | null | undefined): string {
  const raw = String(val ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function exportMetricsCsv(summary: MetricsSummary) {
  const escape = escapeCsvCell;
  const lines: string[] = [
    ['SattvikMinds Analytics Report', summary.rangeLabel].map(escape).join(','),
    ['Generated At', new Date().toISOString()].map(escape).join(','),
    '',
    ['KPI', 'Value'].map(escape).join(','),
    ['Page Views', summary.pageViews].map(escape).join(','),
    ['Unique Sessions', summary.uniqueSessions].map(escape).join(','),
    ['Returning Sessions', summary.returningSessions].map(escape).join(','),
    ['Avg Dwell (sec)', summary.avgDwellSeconds].map(escape).join(','),
    ['Avg Scroll (%)', summary.avgScrollDepth].map(escape).join(','),
    ['Demo Clicks', summary.demoClicks].map(escape).join(','),
    ['WhatsApp Opens', summary.whatsappOpens].map(escape).join(','),
    ['Total Leads', summary.totalLeads].map(escape).join(','),
    '',
    ['Time Series Bucket', 'Views', 'Sessions', 'High-Intent', 'Leads']
      .map(escape)
      .join(','),
    ...summary.timeSeries.map((pt) =>
      [pt.label, pt.views, pt.sessions, pt.actions, pt.leads]
        .map(escape)
        .join(',')
    ),
    '',
    ['Top Page Path', 'Views', 'Avg Dwell (sec)', 'Avg Scroll (%)']
      .map(escape)
      .join(','),
    ...summary.topPages.map((p) =>
      [p.path, p.views, p.avgSeconds, p.avgScroll].map(escape).join(',')
    ),
    '',
    ['Device', 'Views'].map(escape).join(','),
    ...summary.devices.map((d) => [d.label, d.count].map(escape).join(',')),
    '',
    ['Channel Source', 'Sessions', 'High-Intent Sessions', 'Leads']
      .map(escape)
      .join(','),
    ...summary.convertingSources.map((c) =>
      [c.label, c.sessions, c.highIntent, c.leads].map(escape).join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sattvikminds-metrics-${summary.range}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds || 0));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

function formatModuleLabel(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function describeMovement(ev: RecentActivityItem): string {
  switch (ev.eventType) {
    case 'page_view':
      return ev.isReturning
        ? `Returning visitor opened ${ev.path}`
        : `Opened page ${ev.path}`;
    case 'scroll_depth':
      return `Scrolled to ${ev.valueNum || ev.label || '0%'}% of page`;
    case 'page_exit':
      return `Spent ${formatDuration(ev.valueNum)} on page`;
    case 'demo_click':
      return ev.label
        ? `Clicked Demo CTA (${ev.label})`
        : 'Clicked Book a VR Demo';
    case 'whatsapp_open':
      return 'Opened WhatsApp Desk';
    case 'form_submit':
      return 'Submitted inquiry form';
    case 'module_view':
      return `Viewed VR module: ${formatModuleLabel(ev.label || ev.path)}`;
    case 'insight_read':
      return `Opened insight guide: ${formatModuleLabel(ev.label || ev.path)}`;
    default:
      return ev.eventType;
  }
}

function movementBadgeClass(eventType: AnalyticsEventType): string {
  switch (eventType) {
    case 'page_view':
      return 'border-blue-200 bg-blue-50 text-[#192682]';
    case 'scroll_depth':
      return 'border-slate-200 bg-slate-50 text-slate-700';
    case 'page_exit':
      return 'border-indigo-200 bg-indigo-50 text-indigo-700';
    case 'demo_click':
    case 'whatsapp_open':
      return 'border-amber-200 bg-amber-50 text-amber-800';
    case 'form_submit':
      return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    case 'module_view':
    case 'insight_read':
      return 'border-purple-200 bg-purple-50 text-purple-800';
    default:
      return 'border-site-border bg-site-surface text-site-ink-2';
  }
}

function movementTag(eventType: AnalyticsEventType): string {
  switch (eventType) {
    case 'page_view':
      return 'View';
    case 'scroll_depth':
      return 'Scroll';
    case 'page_exit':
      return 'Time';
    case 'demo_click':
      return 'Demo';
    case 'whatsapp_open':
      return 'WhatsApp';
    case 'form_submit':
      return 'Lead';
    case 'module_view':
      return 'Module';
    case 'insight_read':
      return 'Guide';
    default:
      return 'Event';
  }
}

function matchesActivityFilter(
  ev: RecentActivityItem,
  filter: ActivityFilter
): boolean {
  if (filter === 'all') return true;
  if (filter === 'views') {
    return (
      ev.eventType === 'page_view' ||
      ev.eventType === 'module_view' ||
      ev.eventType === 'insight_read'
    );
  }
  if (filter === 'scrolls') {
    return ev.eventType === 'scroll_depth' || ev.eventType === 'page_exit';
  }
  if (filter === 'clicks') {
    return ev.eventType === 'demo_click' || ev.eventType === 'whatsapp_open';
  }
  if (filter === 'leads') {
    return ev.eventType === 'form_submit';
  }
  return true;
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function exportInquiriesCsv(rows: AdminInquiry[]) {
  const headers = [
    'Reference ID',
    'Status',
    'Request Type',
    'Full Name',
    'Role',
    'Organization',
    'Email',
    'Phone',
    'Topic',
    'Message',
    'Admin Notes',
    'Created At',
  ];
  const escape = escapeCsvCell;
  const lines = [
    headers.map(escape).join(','),
    ...rows.map((r) =>
      [
        r.referenceId,
        r.status,
        r.intentLabel,
        r.fullName,
        r.role,
        r.organisation,
        r.email,
        r.phone,
        r.topic,
        r.notes,
        r.adminNotes,
        r.createdAt,
      ]
        .map((v) => escape(String(v ?? '')))
        .join(',')
    ),
  ];
  const blob = new Blob([lines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sattvikminds-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const [token, setToken] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.sessionStorage.getItem(SESSION_TOKEN_KEY) ?? '';
  });
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.sessionStorage.getItem(SESSION_TOKEN_KEY));
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('metrics');
  const [backendMode, setBackendMode] = useState<BackendMode>('local');
  const [loading, setLoading] = useState(false);

  // Data state
  const [metrics, setMetrics] = useState<MetricsSummary>(EMPTY_METRICS);
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [customInsights, setCustomInsights] = useState<CustomInsightRecord[]>(
    []
  );

  // Global date-range & interactive metrics state
  const [dateRange, setDateRange] = useState<DateRangePreset>('7d');
  const [customFrom, setCustomFrom] = useState<string>(() => todayDateInput(-13));
  const [customTo, setCustomTo] = useState<string>(() => todayDateInput(0));
  const [chartMetric, setChartMetric] = useState<ChartMetricKey>('views');
  const [hoveredBucketIdx, setHoveredBucketIdx] = useState<number | null>(null);
  const [movementView, setMovementView] = useState<MovementViewMode>('journeys');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('all');

  const currentQueryOptions = useCallback(
    (overrideRange?: DateRangePreset): MetricsQueryOptions => {
      const target = overrideRange ?? dateRange;
      if (target === 'custom') {
        return { range: 'custom', from: customFrom, to: customTo };
      }
      return { range: target };
    },
    [dateRange, customFrom, customTo]
  );

  // Leads filters & inline notes state
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<
    'All' | InquiryStatus
  >('All');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savedRef, setSavedRef] = useState<string | null>(null);

  // Insights CMS editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cmsTitle, setCmsTitle] = useState('');
  const [cmsCategory, setCmsCategory] =
    useState<Exclude<BlogCategory, 'All'>>('Clinical Practice');
  const [cmsReadTime, setCmsReadTime] = useState('4 min read');
  const [cmsExcerpt, setCmsExcerpt] = useState('');
  const [cmsTakeaways, setCmsTakeaways] = useState('');
  const [cmsSec1Heading, setCmsSec1Heading] = useState('');
  const [cmsSec1Body, setCmsSec1Body] = useState('');
  const [cmsSec2Heading, setCmsSec2Heading] = useState('');
  const [cmsSec2Body, setCmsSec2Body] = useState('');
  const [cmsPublished, setCmsPublished] = useState(true);
  const [cmsStatusMsg, setCmsStatusMsg] = useState<string | null>(null);

  const loadAll = useCallback(
    async (activeToken: string, metricsOpts?: MetricsQueryOptions) => {
      setLoading(true);
      setAuthError(null);
      const effectiveOpts = metricsOpts ?? currentQueryOptions();
      const [mRes, iRes, cRes] = await Promise.all([
        adminFetchMetrics(activeToken, effectiveOpts),
        adminFetchInquiries(activeToken),
        adminFetchInsights(activeToken),
      ]);

      if (mRes.unauthorized || iRes.unauthorized) {
        setIsUnlocked(false);
        setAuthError(
          'Invalid admin passcode. Please try again or sign in through Cloudflare Access.'
        );
        window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
        setLoading(false);
        return false;
      }

      setBackendMode(
        mRes.mode === 'cloudflare' || iRes.mode === 'cloudflare'
          ? 'cloudflare'
          : 'local'
      );
      setMetrics(mRes.summary);
      setInquiries(iRes.inquiries);
      setCustomInsights(cRes.insights);
      const nextDrafts: Record<string, string> = {};
      for (const row of iRes.inquiries) {
        nextDrafts[row.referenceId] = row.adminNotes ?? '';
      }
      setNotesDraft(nextDrafts);
      setLoading(false);
      return true;
    },
    [currentQueryOptions]
  );

  const refetchMetricsOnly = useCallback(
    async (opts: MetricsQueryOptions) => {
      if (!isUnlocked) return;
      setLoading(true);
      const mRes = await adminFetchMetrics(token, opts);
      if (mRes.unauthorized) {
        setIsUnlocked(false);
        window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
      } else {
        setMetrics(mRes.summary);
      }
      setLoading(false);
    },
    [isUnlocked, token]
  );

  const handleSelectDateRange = (nextRange: DateRangePreset) => {
    setDateRange(nextRange);
    setHoveredBucketIdx(null);
    if (nextRange !== 'custom') {
      void refetchMetricsOnly({ range: nextRange });
    }
  };

  const handleApplyCustomRange = () => {
    setHoveredBucketIdx(null);
    void refetchMetricsOnly({
      range: 'custom',
      from: customFrom,
      to: customTo,
    });
  };

  useEffect(() => {
    if (isUnlocked) {
      void loadAll(token);
    }
    // Load once upon unlocking; range changes call refetchMetricsOnly directly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUnlocked, token]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = passcodeInput.trim();
    if (!trimmed && !isLocalDevHost()) {
      setAuthError('Please enter your admin passcode.');
      return;
    }
    const ok = await loadAll(trimmed || 'local-preview');
    if (ok) {
      window.sessionStorage.setItem(
        SESSION_TOKEN_KEY,
        trimmed || 'local-preview'
      );
      setToken(trimmed || 'local-preview');
      setIsUnlocked(true);
      setPasscodeInput('');
    }
  };

  const handleLocalPreviewEnter = () => {
    window.sessionStorage.setItem(SESSION_TOKEN_KEY, 'local-preview');
    setToken('local-preview');
    setIsUnlocked(true);
  };

  const handleSignOut = () => {
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
    setToken('');
    setIsUnlocked(false);
  };

  const filteredInquiries = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return inquiries.filter((row) => {
      if (leadStatusFilter !== 'All' && row.status !== leadStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        row.fullName.toLowerCase().includes(q) ||
        row.organisation.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.role.toLowerCase().includes(q) ||
        row.referenceId.toLowerCase().includes(q)
      );
    });
  }, [inquiries, leadSearch, leadStatusFilter]);

  const handleStatusChange = async (
    referenceId: string,
    nextStatus: InquiryStatus
  ) => {
    setInquiries((prev) =>
      prev.map((item) =>
        item.referenceId === referenceId
          ? { ...item, status: nextStatus }
          : item
      )
    );
    await adminUpdateInquiry(token, referenceId, { status: nextStatus });
  };

  const handleSaveNotes = async (referenceId: string) => {
    const adminNotes = notesDraft[referenceId] ?? '';
    await adminUpdateInquiry(token, referenceId, { adminNotes });
    setInquiries((prev) =>
      prev.map((item) =>
        item.referenceId === referenceId ? { ...item, adminNotes } : item
      )
    );
    setSavedRef(referenceId);
    window.setTimeout(() => setSavedRef(null), 1800);
  };

  const resetCmsForm = () => {
    setEditingId(null);
    setCmsTitle('');
    setCmsCategory('Clinical Practice');
    setCmsReadTime('4 min read');
    setCmsExcerpt('');
    setCmsTakeaways('');
    setCmsSec1Heading('');
    setCmsSec1Body('');
    setCmsSec2Heading('');
    setCmsSec2Body('');
    setCmsPublished(true);
  };

  const handleEditInsight = (item: CustomInsightRecord) => {
    setEditingId(item.id);
    setCmsTitle(item.title);
    setCmsCategory(item.category);
    setCmsReadTime(item.readTime);
    setCmsExcerpt(item.excerpt);
    setCmsTakeaways(item.keyTakeaways.join('\n'));
    setCmsSec1Heading(item.sections[0]?.heading ?? '');
    setCmsSec1Body(item.sections[0]?.paragraphs.join('\n\n') ?? '');
    setCmsSec2Heading(item.sections[1]?.heading ?? '');
    setCmsSec2Body(item.sections[1]?.paragraphs.join('\n\n') ?? '');
    setCmsPublished(item.published);
    setCmsStatusMsg(null);
  };

  const handleSaveInsight = async (e: FormEvent) => {
    e.preventDefault();
    if (!cmsTitle.trim() || !cmsExcerpt.trim()) {
      setCmsStatusMsg('Please add a title and short excerpt.');
      return;
    }

    const sections: { heading: string; paragraphs: string[] }[] = [];
    if (cmsSec1Heading.trim() && cmsSec1Body.trim()) {
      sections.push({
        heading: cmsSec1Heading.trim(),
        paragraphs: cmsSec1Body
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      });
    }
    if (cmsSec2Heading.trim() && cmsSec2Body.trim()) {
      sections.push({
        heading: cmsSec2Heading.trim(),
        paragraphs: cmsSec2Body
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      });
    }
    if (sections.length === 0) {
      sections.push({
        heading: 'Overview',
        paragraphs: [cmsExcerpt.trim()],
      });
    }

    const res = await adminSaveInsight(token, {
      id: editingId ?? undefined,
      title: cmsTitle.trim(),
      category: cmsCategory,
      readTime: cmsReadTime.trim() || '4 min read',
      excerpt: cmsExcerpt.trim(),
      keyTakeaways: cmsTakeaways
        .split('\n')
        .map((k) => k.trim())
        .filter(Boolean),
      sections,
      published: cmsPublished,
    });

    if (res.ok && res.record) {
      setCmsStatusMsg(
        editingId
          ? 'Guide updated successfully.'
          : cmsPublished
            ? 'Guide published! It now appears live on /insights.'
            : 'Draft saved.'
      );
      resetCmsForm();
      await loadAll(token);
    } else {
      setCmsStatusMsg('Could not save guide. Verify admin connection.');
    }
  };

  const handleTogglePublished = async (item: CustomInsightRecord) => {
    await adminSaveInsight(token, {
      id: item.id,
      title: item.title,
      category: item.category,
      readTime: item.readTime,
      excerpt: item.excerpt,
      keyTakeaways: item.keyTakeaways,
      sections: item.sections,
      published: !item.published,
    });
    await loadAll(token);
  };

  const handleDeleteInsight = async (id: string) => {
    await adminDeleteInsight(token, id);
    await loadAll(token);
  };

  const overdueLeads = useMemo(() => {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    return inquiries.filter((lead) => {
      if (lead.status !== 'New') return false;
      const ts = Date.parse(lead.createdAt);
      return !Number.isNaN(ts) && ts < cutoff;
    });
  }, [inquiries]);

  const filteredActivity = useMemo(
    () =>
      (metrics.recentActivity ?? []).filter((ev) =>
        matchesActivityFilter(ev, activityFilter)
      ),
    [metrics.recentActivity, activityFilter]
  );

  const activeSession: VisitorSessionSummary | null = useMemo(() => {
    if (!metrics.sessions.length) return null;
    return (
      metrics.sessions.find((s) => s.sessionId === selectedSessionId) ??
      metrics.sessions[0]
    );
  }, [metrics.sessions, selectedSessionId]);

  const highIntentClicks = metrics.demoClicks + metrics.whatsappOpens;
  const returningPct =
    metrics.uniqueSessions > 0
      ? Math.round((metrics.returningSessions / metrics.uniqueSessions) * 100)
      : 0;

  const conversionRate =
    metrics.uniqueSessions > 0
      ? ((metrics.totalLeads / metrics.uniqueSessions) * 100).toFixed(1)
      : metrics.pageViews > 0
        ? ((metrics.totalLeads / metrics.pageViews) * 100).toFixed(1)
        : '0.0';

  const activeChartMeta =
    CHART_METRICS.find((m) => m.key === chartMetric) ?? CHART_METRICS[0];
  const chartSeries = metrics.timeSeries ?? [];
  const chartMax = Math.max(
    1,
    ...chartSeries.map((pt) => Number(pt[chartMetric]) || 0)
  );
  const svgW = 720;
  const svgH = 220;
  const padL = 34;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const chartPoints = chartSeries.map((pt, idx) => {
    const x =
      chartSeries.length > 1
        ? padL + (idx / (chartSeries.length - 1)) * plotW
        : padL + plotW / 2;
    const rawVal = Number(pt[chartMetric]) || 0;
    const y = padT + plotH - (rawVal / chartMax) * plotH;
    return { x, y, pt, rawVal, idx };
  });
  const linePath = chartPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    chartPoints.length > 0
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${chartPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';
  const activePoint =
    hoveredBucketIdx !== null && chartPoints[hoveredBucketIdx]
      ? chartPoints[hoveredBucketIdx]
      : chartPoints[chartPoints.length - 1] ?? null;

  const totalDeviceViews = Math.max(
    1,
    (metrics.devices ?? []).reduce((acc, item) => acc + item.count, 0)
  );
  const funnelMax = Math.max(
    1,
    metrics.funnel.visited,
    metrics.funnel.engaged50,
    metrics.funnel.highIntent,
    metrics.funnel.submitted
  );
  const funnelSteps = [
    {
      label: 'Visited Site',
      count: metrics.funnel.visited,
      pctOfPrev: metrics.funnel.visited > 0 ? '100%' : '0%',
      barClass: 'bg-[#192682]',
    },
    {
      label: 'Engaged 50%+ Scroll',
      count: metrics.funnel.engaged50,
      pctOfPrev:
        metrics.funnel.visited > 0
          ? `${Math.min(100, Math.round((metrics.funnel.engaged50 / metrics.funnel.visited) * 100))}%`
          : '0%',
      barClass: 'bg-[#2438C9]',
    },
    {
      label: 'High-Intent Action',
      count: metrics.funnel.highIntent,
      pctOfPrev:
        metrics.funnel.engaged50 > 0
          ? `${Math.min(100, Math.round((metrics.funnel.highIntent / metrics.funnel.engaged50) * 100))}%`
          : metrics.funnel.visited > 0
            ? `${Math.min(100, Math.round((metrics.funnel.highIntent / metrics.funnel.visited) * 100))}%`
            : '0%',
      barClass: 'bg-[#FFC93C]',
    },
    {
      label: 'Submitted Lead',
      count: metrics.funnel.submitted,
      pctOfPrev:
        metrics.funnel.highIntent > 0
          ? `${Math.min(100, Math.round((metrics.funnel.submitted / metrics.funnel.highIntent) * 100))}%`
          : metrics.funnel.visited > 0
            ? `${Math.min(100, Math.round((metrics.funnel.submitted / metrics.funnel.visited) * 100))}%`
            : '0%',
      barClass: 'bg-emerald-500',
    },
  ];

  /* ==========================================================================
     LOCKED LOGIN VIEW
     ========================================================================== */
  if (!isUnlocked) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#EDF1F6] px-4 py-12 text-site-ink">
        <div className="w-full max-w-[440px] rounded-[28px] border border-site-border bg-white p-8 shadow-[0_24px_60px_-28px_rgba(17,24,74,0.22)] sm:p-10">
          <div className="flex items-center">
            <div>
              <p className="font-display text-[19px] font-semibold leading-none tracking-[-0.03em] text-site-ink">
                {BRAND_DETAILS.name}
              </p>
              <p className="mt-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-site-primary">
                Admin &amp; Metrics Console
              </p>
            </div>
          </div>

          <h1 className="mt-7 font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-site-ink">
            Sign in to manage leads, insights &amp; metrics.
          </h1>
          <p className="mt-2 text-[14px] leading-[1.6] text-site-ink-2">
            Protected by Cloudflare Access or your server-side{' '}
            <code className="rounded bg-site-surface px-1.5 py-0.5 text-[12px]">
              ADMIN_PASSWORD
            </code>{' '}
            secret.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-[13px] font-semibold text-site-ink"
              >
                Admin Passcode
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-site-ink-subtle" />
                <input
                  id="admin-passcode"
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="w-full rounded-xl border border-site-border bg-site-canvas py-2.5 pr-4 pl-10 text-[14px] text-site-ink focus:border-site-primary focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {authError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-[13px] text-red-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#192682] px-6 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-site-primary cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Unlock Dashboard</span>
            </button>
          </form>

          {isLocalDevHost() && (
            <div className="mt-5 border-t border-site-border pt-5">
              <button
                type="button"
                onClick={handleLocalPreviewEnter}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-site-accent-spark px-5 py-2.5 text-[13.5px] font-semibold text-site-ink transition-colors hover:bg-[#FFD35C] cursor-pointer"
              >
                <span>Enter Local Preview Mode</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <p className="mt-2 text-center text-[12px] text-site-ink-muted">
                Local preview reads/saves data inside your browser so you can test everything before Cloudflare setup.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="mt-5 block w-full text-center text-[13px] font-medium text-site-ink-muted underline underline-offset-4 hover:text-site-ink cursor-pointer"
          >
            Back to main website
          </button>
        </div>
      </div>
    );
  }

  /* ==========================================================================
     AUTHENTICATED DASHBOARD WORKSPACE
     ========================================================================== */
  return (
    <div className="min-h-screen w-full bg-[#EDF1F6] px-2.5 py-3 text-site-ink sm:px-4 sm:py-4">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-3">
        {/* Top Floating Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-white px-5 py-4 shadow-[0_10px_30px_-20px_rgba(17,24,74,0.18)] sm:px-7">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center">
              <span className="font-display text-[19px] font-semibold tracking-[-0.03em] text-site-ink">
                {BRAND_DETAILS.name}
              </span>
            </div>
            <span className="h-4 w-px bg-site-border" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-site-primary">
              Admin &amp; Metrics
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                backendMode === 'cloudflare'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  backendMode === 'cloudflare'
                    ? 'bg-emerald-500'
                    : 'bg-amber-500'
                }`}
              />
              {backendMode === 'cloudflare'
                ? 'Live Cloudflare D1'
                : 'Local Preview Mode'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAll(token)}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-site-border bg-white px-3.5 text-[12.5px] font-semibold text-site-ink-2 transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-site-border bg-[#FAF7F0] px-3.5 text-[12.5px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Site</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-site-border bg-white px-3.5 text-[12.5px] font-semibold text-site-ink-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Primary Tab Navigation */}
        <nav
          aria-label="Admin sections"
          className="flex flex-wrap items-center gap-2 rounded-[20px] bg-white p-2 shadow-[0_8px_24px_-20px_rgba(17,24,74,0.16)]"
        >
          {[
            { id: 'metrics' as const, label: 'Metrics Dashboard', icon: BarChart3 },
            {
              id: 'leads' as const,
              label: `Leads & Demos (${inquiries.length})`,
              icon: Inbox,
            },
            {
              id: 'insights' as const,
              label: `Insights CMS (${BLOG_ARTICLES.length + customInsights.length})`,
              icon: BookOpen,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#192682] text-white'
                    : 'text-site-ink-2 hover:bg-site-surface hover:text-site-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ==================== TAB 1: METRICS DASHBOARD ==================== */}
        {activeTab === 'metrics' && (
          <div className="space-y-3">
            {/* Overdue Lead SLA Alert Banner */}
            {overdueLeads.length > 0 && (
              <div className="flex flex-col justify-between gap-3 rounded-[20px] border border-amber-300 bg-amber-50 px-5 py-3.5 text-amber-950 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5 text-[13.5px] font-medium">
                  <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-amber-600" />
                  <span>
                    <strong className="font-semibold">
                      {overdueLeads.length}{' '}
                      {overdueLeads.length === 1 ? 'lead has' : 'leads have'} been
                      waiting 24h+
                    </strong>{' '}
                    in <span className="font-semibold">New</span> status. Follow up
                    to keep response times sharp.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLeadStatusFilter('New');
                    setActiveTab('leads');
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-600 px-4 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-amber-700 cursor-pointer"
                >
                  <span>Review Overdue Leads</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Global Date-Range Filter & Export Bar */}
            <div className="flex flex-col gap-3 rounded-[22px] bg-white p-4 shadow-[0_10px_28px_-22px_rgba(17,24,74,0.18)] lg:flex-row lg:items-center lg:justify-between sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 pr-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-site-ink-muted">
                  <Calendar className="h-3.5 w-3.5 text-[#192682]" />
                  Range
                </span>
                {DATE_PRESETS.map((preset) => {
                  const active = dateRange === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectDateRange(preset.id)}
                      className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#192682] text-white'
                          : 'border border-site-border bg-[#FAF7F0] text-site-ink-2 hover:border-site-primary'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                {dateRange === 'custom' && (
                  <div className="flex flex-wrap items-center gap-2 pl-1">
                    <input
                      type="date"
                      value={customFrom}
                      max={customTo}
                      onChange={(e) => setCustomFrom(e.target.value)}
                      aria-label="Start date"
                      className="rounded-full border border-site-border bg-site-canvas px-3 py-1 text-[12.5px] text-site-ink focus:border-site-primary focus:bg-white focus:outline-none"
                    />
                    <span className="text-[12px] text-site-ink-muted">to</span>
                    <input
                      type="date"
                      value={customTo}
                      min={customFrom}
                      max={todayDateInput(0)}
                      onChange={(e) => setCustomTo(e.target.value)}
                      aria-label="End date"
                      className="rounded-full border border-site-border bg-site-canvas px-3 py-1 text-[12.5px] text-site-ink focus:border-site-primary focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCustomRange}
                      className="rounded-full bg-[#192682] px-3.5 py-1 text-[12px] font-semibold text-white hover:bg-site-primary cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-site-border bg-[#FAF7F0] px-3 py-1 text-[12px] font-medium text-site-ink-2">
                  Showing: <strong className="text-site-ink">{metrics.rangeLabel}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => exportMetricsCsv(metrics)}
                  className="inline-flex h-[36px] items-center gap-1.5 rounded-full bg-site-accent-spark px-4 text-[12.5px] font-semibold text-site-ink transition-colors hover:bg-[#FFD35C] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Report CSV</span>
                </button>
              </div>
            </div>

            {/* 6 Executive KPI Cards with Period Comparison Badges */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                {
                  label: 'Page Views',
                  value: String(metrics.pageViews),
                  sub: 'Across all tracked routes',
                  delta: metrics.comparison.pageViews,
                  icon: Eye,
                  accent: 'bg-blue-50 text-[#192682]',
                },
                {
                  label: 'Unique Sessions',
                  value: String(metrics.uniqueSessions),
                  sub: `${returningPct}% returning visitors`,
                  delta: metrics.comparison.uniqueSessions,
                  icon: Users,
                  accent: 'bg-indigo-50 text-indigo-700',
                },
                {
                  label: 'Avg. Time on Page',
                  value: formatDuration(metrics.avgDwellSeconds),
                  sub: 'Active dwell per exit',
                  delta: metrics.comparison.avgDwellSeconds,
                  icon: Clock,
                  accent: 'bg-sky-50 text-sky-700',
                },
                {
                  label: 'Avg. Scroll Depth',
                  value: `${metrics.avgScrollDepth}%`,
                  sub: 'Peak read depth per page',
                  delta: metrics.comparison.avgScrollDepth,
                  icon: ArrowDownToLine,
                  accent: 'bg-purple-50 text-purple-700',
                },
                {
                  label: 'High-Intent Clicks',
                  value: String(highIntentClicks),
                  sub: `${metrics.demoClicks} demo · ${metrics.whatsappOpens} WhatsApp`,
                  delta: metrics.comparison.highIntentClicks,
                  icon: MousePointerClick,
                  accent: 'bg-amber-50 text-amber-700',
                },
                {
                  label: 'Total Leads',
                  value: String(metrics.totalLeads),
                  sub: `${conversionRate}% session-to-lead`,
                  delta: metrics.comparison.totalLeads,
                  icon: Inbox,
                  accent: 'bg-emerald-50 text-emerald-700',
                },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="rounded-[24px] bg-white p-5 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.11em] text-site-ink-muted">
                        {kpi.label}
                      </p>
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${kpi.accent}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-[30px] font-semibold leading-none tracking-[-0.04em] text-site-ink tabular-nums">
                        {kpi.value}
                      </p>
                      {renderDeltaBadge(kpi.delta)}
                    </div>
                    <p className="mt-2 text-[12px] text-site-ink-muted">
                      {kpi.delta !== null ? `${kpi.sub} · vs prev` : kpi.sub}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Interactive Multi-Metric Trend Chart (7 cols) + Funnel (5 cols) */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              <section className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)] lg:col-span-7 sm:p-7">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-site-ink">
                      Trend Overview — {metrics.rangeLabel}
                    </h2>
                    {activePoint ? (
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-site-ink-2 tabular-nums">
                        <strong className="font-semibold text-site-ink">
                          {activePoint.pt.label}:
                        </strong>
                        <span>{activePoint.pt.views} views</span>
                        <span>{activePoint.pt.sessions} sessions</span>
                        <span>{activePoint.pt.actions} actions</span>
                        <span className="text-emerald-700 font-semibold">
                          {activePoint.pt.leads} leads
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 text-[13px] text-site-ink-muted">
                        Hover any point to inspect exact daily or weekly numbers.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {CHART_METRICS.map((m) => {
                      const active = chartMetric === m.key;
                      return (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => setChartMetric(m.key)}
                          className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#192682] text-white'
                              : 'border border-site-border bg-[#FAF7F0] text-site-ink-2 hover:border-site-primary'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 w-full overflow-hidden rounded-2xl bg-[#FAF7F0] p-2 sm:p-3">
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    className="h-[210px] w-full overflow-visible"
                    role="img"
                    aria-label={`${activeChartMeta.label} trend chart for ${metrics.rangeLabel}`}
                    onMouseLeave={() => setHoveredBucketIdx(null)}
                  >
                    <defs>
                      <linearGradient id="smTrendFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={activeChartMeta.stroke} stopOpacity="0.22" />
                        <stop offset="100%" stopColor={activeChartMeta.stroke} stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal gridlines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                      const gy = padT + plotH - frac * plotH;
                      const labelVal = Math.round(frac * chartMax);
                      return (
                        <g key={frac}>
                          <line
                            x1={padL}
                            y1={gy}
                            x2={svgW - padR}
                            y2={gy}
                            stroke="#E2E8F0"
                            strokeWidth="1"
                            strokeDasharray={frac === 0 ? undefined : '4 4'}
                          />
                          <text
                            x={padL - 8}
                            y={gy + 4}
                            textAnchor="end"
                            className="fill-[#64748B] text-[10px] font-medium tabular-nums"
                          >
                            {labelVal}
                          </text>
                        </g>
                      );
                    })}

                    {/* Area + line */}
                    {areaPath && (
                      <path d={areaPath} fill="url(#smTrendFill)" />
                    )}
                    {linePath && (
                      <path
                        d={linePath}
                        fill="none"
                        stroke={activeChartMeta.stroke}
                        strokeWidth="2.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}

                    {/* X-axis labels (thin out automatically for long ranges) */}
                    {chartPoints.map((p) => {
                      const stride =
                        chartPoints.length <= 10
                          ? 1
                          : Math.ceil(chartPoints.length / 8);
                      const showLabel =
                        p.idx === 0 ||
                        p.idx === chartPoints.length - 1 ||
                        p.idx % stride === 0;
                      const isActive = activePoint?.idx === p.idx;
                      const hitW =
                        chartPoints.length > 1
                          ? plotW / (chartPoints.length - 1)
                          : plotW;
                      return (
                        <g key={p.pt.bucket}>
                          {isActive && (
                            <line
                              x1={p.x}
                              y1={padT}
                              x2={p.x}
                              y2={padT + plotH}
                              stroke={activeChartMeta.stroke}
                              strokeOpacity="0.28"
                              strokeWidth="1.5"
                              strokeDasharray="3 3"
                            />
                          )}
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isActive ? 5.5 : chartPoints.length <= 16 ? 3.5 : 2.5}
                            fill={isActive ? activeChartMeta.dot : '#FFFFFF'}
                            stroke={activeChartMeta.stroke}
                            strokeWidth="2"
                          />
                          {showLabel && (
                            <text
                              x={p.x}
                              y={svgH - 10}
                              textAnchor="middle"
                              className="fill-[#64748B] text-[10px] font-medium"
                            >
                              {p.pt.label}
                            </text>
                          )}
                          <rect
                            x={Math.max(padL, p.x - hitW / 2)}
                            y={padT}
                            width={Math.max(18, hitW)}
                            height={plotH + 16}
                            fill="transparent"
                            tabIndex={0}
                            className="cursor-pointer outline-none"
                            aria-label={`${p.pt.label}: ${p.pt.views} views, ${p.pt.sessions} sessions, ${p.pt.actions} actions, ${p.pt.leads} leads`}
                            onMouseEnter={() => setHoveredBucketIdx(p.idx)}
                            onFocus={() => setHoveredBucketIdx(p.idx)}
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </section>

              <section className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)] lg:col-span-5 sm:p-7">
                <div>
                  <h2 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-site-ink">
                    Visitor Conversion Funnel
                  </h2>
                  <p className="mt-1 text-[13px] text-site-ink-muted">
                    How sessions progress from landing to inquiry.
                  </p>
                </div>
                <div className="mt-6 space-y-4">
                  {funnelSteps.map((step, idx) => {
                    const widthPct = Math.max(
                      step.count > 0 ? 6 : 2,
                      Math.round((step.count / funnelMax) * 100)
                    );
                    return (
                      <div key={step.label}>
                        <div className="flex items-baseline justify-between gap-3 text-[13px]">
                          <span className="font-semibold text-site-ink">
                            {idx + 1}. {step.label}
                          </span>
                          <span className="tabular-nums text-site-ink-2">
                            <strong className="font-semibold text-site-ink">
                              {step.count}
                            </strong>{' '}
                            <span className="text-[11.5px] text-site-ink-muted">
                              ({step.pctOfPrev} step)
                            </span>
                          </span>
                        </div>
                        <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#FAF7F0]">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className={`h-full rounded-full transition-all ${step.barClass}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* 3-Column Breakdown: Devices | Channel Performance | Modules & Roles */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              {/* Devices */}
              <section className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)]">
                <h2 className="font-display text-[18px] font-semibold text-site-ink">
                  Devices
                </h2>
                <div className="mt-4 space-y-3">
                  {metrics.devices.length === 0 ? (
                    <p className="text-[13px] text-site-ink-muted">
                      No device data in this range.
                    </p>
                  ) : (
                    metrics.devices.map((item) => {
                      const pct = Math.round(
                        (item.count / totalDeviceViews) * 100
                      );
                      const DevIcon =
                        item.label === 'Mobile'
                          ? Smartphone
                          : item.label === 'Tablet'
                            ? Tablet
                            : Monitor;
                      return (
                        <div key={item.label}>
                          <div className="flex items-center justify-between text-[13.5px]">
                            <span className="inline-flex items-center gap-2 font-medium text-site-ink-2">
                              <DevIcon className="h-4 w-4 text-[#192682]" />
                              {item.label}
                            </span>
                            <span className="font-semibold tabular-nums text-site-ink">
                              {item.count}{' '}
                              <span className="text-[11.5px] font-normal text-site-ink-muted">
                                ({pct}%)
                              </span>
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#FAF7F0]">
                            <div
                              style={{ width: `${Math.max(4, pct)}%` }}
                              className="h-full rounded-full bg-[#192682]"
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Channel Performance (Sessions → High-Intent → Leads) */}
              <section className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)]">
                <h2 className="font-display text-[18px] font-semibold text-site-ink">
                  Channel Performance
                </h2>
                <p className="mt-0.5 text-[12px] text-site-ink-muted">
                  Sessions → High-Intent → Leads
                </p>
                <div className="mt-4 space-y-2.5">
                  {metrics.convertingSources.length === 0 ? (
                    <p className="text-[13px] text-site-ink-muted">
                      No channel data in this range.
                    </p>
                  ) : (
                    metrics.convertingSources.map((src) => (
                      <div
                        key={src.label}
                        className="flex items-center justify-between gap-2 rounded-xl border border-site-border bg-[#FAF7F0] px-3 py-2 text-[12.5px]"
                      >
                        <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-site-ink">
                          <Globe className="h-3.5 w-3.5 shrink-0 text-[#2438C9]" />
                          <span className="truncate">{src.label}</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-site-ink-2">
                          <strong>{src.sessions}</strong> →{' '}
                          <span className="text-amber-700 font-semibold">
                            {src.highIntent}
                          </span>{' '}
                          →{' '}
                          <span className="text-emerald-700 font-semibold">
                            {src.leads}
                          </span>
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {/* Top VR Modules & Leads by Role */}
              <section className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)]">
                <h2 className="font-display text-[18px] font-semibold text-site-ink">
                  Top VR Modules &amp; Lead Roles
                </h2>
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-site-ink-muted">
                      Most Viewed Modules
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {metrics.topModules.length === 0 ? (
                        <p className="text-[12.5px] text-site-ink-muted">
                          Open a specialty page to track module interest.
                        </p>
                      ) : (
                        metrics.topModules.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between text-[13px]"
                          >
                            <span className="truncate text-site-ink-2">
                              {formatModuleLabel(item.label)}
                            </span>
                            <span className="font-semibold tabular-nums text-[#192682]">
                              {item.count}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="border-t border-site-border pt-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-site-ink-muted">
                      Leads by Role
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {metrics.leadsByRole.length === 0 ? (
                        <p className="text-[12.5px] text-site-ink-muted">
                          No leads in this range.
                        </p>
                      ) : (
                        metrics.leadsByRole.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between text-[13px]"
                          >
                            <span className="truncate text-site-ink-2">
                              {item.label}
                            </span>
                            <span className="font-semibold tabular-nums text-site-ink">
                              {item.count}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Top Pages Engagement Table */}
            <section className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)] sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-[19px] font-semibold text-site-ink">
                    Top Pages Engagement
                  </h2>
                  <p className="mt-1 text-[13px] text-site-ink-muted">
                    Views paired with average time spent and scroll depth per route.
                  </p>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                {metrics.topPages.length === 0 ? (
                  <p className="py-6 text-[13.5px] text-site-ink-muted">
                    No page views recorded in this range. Browse a few pages and hit Refresh.
                  </p>
                ) : (
                  <table className="w-full min-w-[520px] border-collapse text-left text-[13.5px]">
                    <thead>
                      <tr className="border-b border-site-border font-mono text-[10.5px] font-semibold uppercase tracking-[0.11em] text-site-ink-muted">
                        <th className="py-2.5 pr-4">Page Path</th>
                        <th className="px-4 py-2.5 text-right">Views</th>
                        <th className="px-4 py-2.5 text-right">Avg. Time</th>
                        <th className="py-2.5 pl-4 text-right">Avg. Scroll %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-site-border">
                      {metrics.topPages.map((p) => (
                        <tr key={p.path}>
                          <td className="py-3 pr-4">
                            <code className="rounded bg-site-surface px-2 py-0.5 text-[12.5px] text-site-ink">
                              {p.path}
                            </code>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#192682]">
                            {p.views}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-site-ink-2">
                            {p.avgSeconds > 0 ? formatDuration(p.avgSeconds) : '—'}
                          </td>
                          <td className="py-3 pl-4 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <div className="hidden h-2 w-16 overflow-hidden rounded-full bg-[#FAF7F0] sm:block">
                                <div
                                  style={{
                                    width: `${Math.min(100, Math.max(0, p.avgScroll))}%`,
                                  }}
                                  className="h-full rounded-full bg-[#2438C9]"
                                />
                              </div>
                              <span className="w-9 text-right font-semibold tabular-nums text-site-ink">
                                {p.avgScroll > 0 ? `${p.avgScroll}%` : '—'}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>

            {/* Visitor Journeys (Session Timeline) & Live Movement Feed */}
            <section className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)] sm:p-7">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMovementView('journeys')}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                      movementView === 'journeys'
                        ? 'bg-[#192682] text-white'
                        : 'border border-site-border bg-[#FAF7F0] text-site-ink-2 hover:border-site-primary'
                    }`}
                  >
                    <Route className="h-4 w-4" />
                    <span>Visitor Journeys ({metrics.sessions.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMovementView('feed')}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                      movementView === 'feed'
                        ? 'bg-[#192682] text-white'
                        : 'border border-site-border bg-[#FAF7F0] text-site-ink-2 hover:border-site-primary'
                    }`}
                  >
                    <Activity className="h-4 w-4" />
                    <span>
                      Live Movement Feed ({metrics.recentActivity.length})
                    </span>
                  </button>
                </div>

                {movementView === 'feed' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'views', label: 'Views' },
                        { id: 'scrolls', label: 'Scrolls' },
                        { id: 'clicks', label: 'Clicks' },
                        { id: 'leads', label: 'Leads' },
                      ] as { id: ActivityFilter; label: string }[]
                    ).map((pill) => {
                      const active = activityFilter === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setActivityFilter(pill.id)}
                          className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#192682] text-white'
                              : 'border border-site-border bg-[#FAF7F0] text-site-ink-2 hover:border-site-primary'
                          }`}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {movementView === 'journeys' ? (
                metrics.sessions.length === 0 ? (
                  <p className="py-8 text-[13.5px] text-site-ink-muted">
                    No visitor sessions recorded in this range yet. Browse a few pages and click Refresh.
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Left: Session List */}
                    <div className="space-y-2 lg:col-span-5 lg:max-h-[420px] lg:overflow-y-auto lg:pr-1">
                      {metrics.sessions.map((sess) => {
                        const isSelected =
                          activeSession?.sessionId === sess.sessionId;
                        const DevIcon =
                          sess.deviceType === 'Mobile'
                            ? Smartphone
                            : sess.deviceType === 'Tablet'
                              ? Tablet
                              : Monitor;
                        const intentBadge = sess.converted
                          ? {
                              label: 'Converted',
                              cls: 'border-emerald-200 bg-emerald-50 text-emerald-800',
                            }
                          : sess.highIntent
                            ? {
                                label: 'High-Intent',
                                cls: 'border-amber-200 bg-amber-50 text-amber-800',
                              }
                            : {
                                label: 'Browsing',
                                cls: 'border-site-border bg-white text-site-ink-muted',
                              };
                        return (
                          <button
                            key={sess.sessionId}
                            type="button"
                            onClick={() => setSelectedSessionId(sess.sessionId)}
                            className={`w-full rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#192682] bg-[#F2F5FF]'
                                : 'border-site-border bg-[#FAF7F0] hover:border-[#192682]/50'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-site-ink">
                                <DevIcon className="h-3.5 w-3.5 text-[#192682]" />
                                <span>{sess.referrer}</span>
                                {sess.isReturning && (
                                  <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-800">
                                    Returning
                                  </span>
                                )}
                              </div>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${intentBadge.cls}`}
                              >
                                {intentBadge.label}
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-site-ink-2">
                              <code className="max-w-[180px] truncate rounded bg-white px-1.5 py-0.5 text-[11px] text-site-ink">
                                {sess.entryPage}
                              </code>
                              <span className="tabular-nums">
                                {sess.pageCount} pg · {sess.maxScroll}% ·{' '}
                                {formatDuration(sess.totalDwellSeconds)}
                              </span>
                            </div>
                            <p className="mt-1.5 text-[11px] text-site-ink-muted tabular-nums">
                              {formatShortDate(sess.lastActiveAt)}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Right: Chronological Timeline Detail */}
                    <div className="rounded-2xl border border-site-border bg-[#FAF7F0] p-5 lg:col-span-7">
                      {activeSession && (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-site-border pb-3">
                            <div>
                              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                                Session Journey Timeline
                              </p>
                              <p className="mt-0.5 text-[14px] font-semibold text-site-ink">
                                {activeSession.referrer} · {activeSession.deviceType} · Entry{' '}
                                <code className="rounded bg-white px-1.5 py-0.5 text-[12px]">
                                  {activeSession.entryPage}
                                </code>
                              </p>
                            </div>
                            <span className="text-[12px] font-medium text-site-ink-2 tabular-nums">
                              {activeSession.steps.length} steps ·{' '}
                              {formatDuration(activeSession.totalDwellSeconds)} total
                            </span>
                          </div>

                          <ol className="relative mt-4 space-y-3 border-l-2 border-[#192682]/20 pl-5 lg:max-h-[320px] lg:overflow-y-auto">
                            {activeSession.steps.map((step, idx) => (
                              <li
                                key={`${step.createdAt}-${idx}`}
                                className="relative"
                              >
                                <span
                                  className={`absolute top-1.5 -left-[27px] h-3 w-3 rounded-full border-2 border-white ${
                                    step.eventType === 'form_submit'
                                      ? 'bg-emerald-500'
                                      : step.eventType === 'demo_click' ||
                                          step.eventType === 'whatsapp_open'
                                        ? 'bg-amber-500'
                                        : 'bg-[#192682]'
                                  }`}
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-[13px] shadow-[0_2px_8px_-6px_rgba(17,24,74,0.16)]">
                                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                                    <span
                                      className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${movementBadgeClass(step.eventType)}`}
                                    >
                                      {movementTag(step.eventType)}
                                    </span>
                                    <span className="font-medium text-site-ink">
                                      {describeMovement({
                                        eventType: step.eventType,
                                        path: step.path,
                                        label: step.label,
                                        deviceType: activeSession.deviceType,
                                        referrer: activeSession.referrer,
                                        valueNum: step.valueNum,
                                        isReturning: activeSession.isReturning,
                                        createdAt: step.createdAt,
                                      })}
                                    </span>
                                  </div>
                                  <span className="text-[11px] text-site-ink-muted tabular-nums">
                                    {formatClockTime(step.createdAt)}
                                  </span>
                                </div>
                              </li>
                            ))}
                          </ol>
                        </>
                      )}
                    </div>
                  </div>
                )
              ) : (
                <div className="mt-4 divide-y divide-site-border">
                  {filteredActivity.length === 0 ? (
                    <p className="py-6 text-[13.5px] text-site-ink-muted">
                      No matching movements in this range. Scroll or click around the website and hit Refresh.
                    </p>
                  ) : (
                    filteredActivity.map((ev, idx) => {
                      const DevIcon =
                        ev.deviceType === 'Mobile'
                          ? Smartphone
                          : ev.deviceType === 'Tablet'
                            ? Tablet
                            : Monitor;
                      return (
                        <div
                          key={`${ev.createdAt}-${ev.eventType}-${idx}`}
                          className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span
                              className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${movementBadgeClass(ev.eventType)}`}
                            >
                              {movementTag(ev.eventType)}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FAF7F0] px-2 py-0.5 text-[11px] font-medium text-site-ink-2">
                              <DevIcon className="h-3 w-3" />
                              {ev.deviceType}
                            </span>
                            <p className="truncate text-[13.5px] font-medium text-site-ink">
                              {describeMovement(ev)}
                            </p>
                            <code className="hidden rounded bg-site-surface px-1.5 py-0.5 text-[11.5px] text-site-ink-muted md:inline">
                              {ev.path}
                            </code>
                          </div>
                          <div className="flex shrink-0 items-center gap-3 text-[12px] text-site-ink-muted">
                            <span className="rounded-full border border-site-border px-2 py-0.5 text-[11px]">
                              {ev.referrer}
                            </span>
                            <span className="tabular-nums">
                              {formatShortDate(ev.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </section>

            {/* Bottom Analytics Integration Strip: Cloudflare + Microsoft Clarity */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div className="flex flex-col justify-between gap-4 rounded-[24px] bg-[#192682] p-6 text-white sm:flex-row sm:items-center sm:p-7">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-accent-spark">
                    Cloudflare Web Analytics
                  </p>
                  <p className="mt-1.5 text-[14.5px] text-white/86">
                    Cookie-free city, country, browser &amp; Core Web Vitals telemetry inside your Cloudflare account.
                  </p>
                </div>
                <a
                  href="https://dash.cloudflare.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full bg-site-accent-spark px-5 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:bg-[#FFD35C]"
                >
                  <span>Open Cloudflare</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-site-border bg-[#FAF7F0] p-6 sm:flex-row sm:items-center sm:p-7">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-primary">
                    Microsoft Clarity (Free Heatmaps)
                  </p>
                  <p className="mt-1.5 text-[14.5px] text-site-ink-2">
                    Optional free heatmaps, dead-click detection &amp; live cursor/scroll session replays (add 1 script after launch).
                  </p>
                </div>
                <a
                  href="https://clarity.microsoft.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#192682] px-5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-site-primary"
                >
                  <span>Open Clarity</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: LEADS / DEMO CRM ==================== */}
        {activeTab === 'leads' && (
          <section className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)] sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {(['All', ...STATUS_OPTIONS] as const).map((status) => {
                  const active = leadStatusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setLeadStatusFilter(status)}
                      className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#192682] text-white'
                          : 'border border-site-border bg-[#FAF7F0] text-site-ink-2 hover:border-site-primary'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative w-full sm:w-[250px]">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-site-ink-subtle" />
                  <input
                    type="search"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search name, hospital, email..."
                    className="w-full rounded-full border border-site-border bg-site-canvas py-2 pr-4 pl-10 text-[13px] text-site-ink focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => exportInquiriesCsv(filteredInquiries)}
                  disabled={filteredInquiries.length === 0}
                  className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-site-accent-spark px-4 text-[12.5px] font-semibold text-site-ink disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {filteredInquiries.length === 0 ? (
                <div className="rounded-[20px] border border-dashed border-site-border bg-[#FAF7F0] p-10 text-center">
                  <p className="font-display text-[18px] font-semibold text-site-ink">
                    No leads match this filter yet.
                  </p>
                  <p className="mt-1.5 text-[13.5px] text-site-ink-muted">
                    Any inquiry submitted on <code>/contact</code> will appear here automatically.
                  </p>
                </div>
              ) : (
                filteredInquiries.map((lead) => (
                  <article
                    key={lead.referenceId}
                    className="rounded-[20px] border border-site-border bg-[#FAF7F0] p-5 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[12px] font-semibold text-[#192682]">
                            {lead.referenceId}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_MAP[lead.status]}`}
                          >
                            {lead.status}
                          </span>
                          <span className="text-[12px] text-site-ink-muted">
                            {formatShortDate(lead.createdAt)}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-[19px] font-semibold text-site-ink">
                          {lead.fullName}{' '}
                          <span className="text-[14px] font-normal text-site-ink-muted">
                            · {lead.role}
                          </span>
                        </h3>
                        <p className="text-[14px] font-medium text-site-ink-2">
                          {lead.organisation} — {lead.intentLabel}
                        </p>
                      </div>

                      <select
                        value={lead.status}
                        aria-label={`Update status for ${lead.fullName}`}
                        onChange={(e) =>
                          void handleStatusChange(
                            lead.referenceId,
                            e.target.value as InquiryStatus
                          )
                        }
                        className="rounded-xl border border-site-border bg-white px-3 py-2 text-[13px] font-semibold text-site-ink focus:border-site-primary focus:outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-site-border bg-white p-4 text-[13.5px] sm:grid-cols-3">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-site-ink-muted">
                          Email
                        </span>
                        <a
                          href={`mailto:${lead.email}`}
                          className="block truncate font-medium text-[#192682] hover:underline"
                        >
                          {lead.email}
                        </a>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-site-ink-muted">
                          Phone / WhatsApp
                        </span>
                        <a
                          href={`tel:${lead.phone}`}
                          className="block font-medium text-site-ink hover:underline"
                        >
                          {lead.phone}
                        </a>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-site-ink-muted">
                          Topic
                        </span>
                        <p className="truncate font-medium text-site-ink">
                          {lead.topic}
                        </p>
                      </div>
                    </div>

                    {lead.notes && (
                      <p className="mt-3 text-[13.5px] leading-[1.55] text-site-ink-2">
                        <strong className="font-semibold text-site-ink">
                          Inquiry message:
                        </strong>{' '}
                        {lead.notes}
                      </p>
                    )}

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={notesDraft[lead.referenceId] ?? ''}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({
                            ...prev,
                            [lead.referenceId]: e.target.value,
                          }))
                        }
                        placeholder="Add internal follow-up note (e.g., Called HOD, demo Friday 3 PM)..."
                        className="flex-1 rounded-xl border border-site-border bg-white px-3.5 py-2 text-[13px] text-site-ink focus:border-site-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveNotes(lead.referenceId)}
                        className="inline-flex h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#192682] px-4 text-[12.5px] font-semibold text-white hover:bg-site-primary cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>
                          {savedRef === lead.referenceId ? 'Saved!' : 'Save note'}
                        </span>
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        )}

        {/* ==================== TAB 3: INSIGHTS CMS ==================== */}
        {activeTab === 'insights' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-start">
            {/* Left 7 Cols: Create / Edit Form */}
            <form
              onSubmit={handleSaveInsight}
              className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)] lg:col-span-7 sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-[22px] font-semibold text-site-ink">
                  {editingId ? 'Edit Insight Guide' : 'Publish New Insight Guide'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetCmsForm}
                    className="text-[12.5px] font-semibold text-site-ink-muted underline underline-offset-4 hover:text-site-ink cursor-pointer"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-site-ink">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={cmsTitle}
                    onChange={(e) => setCmsTitle(e.target.value)}
                    placeholder="e.g., How outpatient departments schedule weekly VR sessions"
                    className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-site-ink">
                    Category
                  </label>
                  <select
                    value={cmsCategory}
                    onChange={(e) =>
                      setCmsCategory(
                        e.target.value as Exclude<BlogCategory, 'All'>
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  >
                    {INSIGHT_CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-site-ink">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={cmsReadTime}
                    onChange={(e) => setCmsReadTime(e.target.value)}
                    placeholder="4 min read"
                    className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-site-ink">
                    Short Summary (Excerpt) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={cmsExcerpt}
                    onChange={(e) => setCmsExcerpt(e.target.value)}
                    placeholder="1–2 crisp sentences shown on the Insights card and Google preview."
                    className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-site-ink">
                    Key Takeaways (one bullet per line)
                  </label>
                  <textarea
                    rows={3}
                    value={cmsTakeaways}
                    onChange={(e) => setCmsTakeaways(e.target.value)}
                    placeholder={'Takeaway 1\nTakeaway 2\nTakeaway 3'}
                    className="mt-1.5 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2.5 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 border-t border-site-border pt-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                    Section 1
                  </p>
                  <input
                    type="text"
                    value={cmsSec1Heading}
                    onChange={(e) => setCmsSec1Heading(e.target.value)}
                    placeholder="Subheading 1"
                    className="mt-2 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={cmsSec1Body}
                    onChange={(e) => setCmsSec1Body(e.target.value)}
                    placeholder="Paragraphs separated by a blank line..."
                    className="mt-2 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 border-t border-site-border pt-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                    Section 2 (optional)
                  </p>
                  <input
                    type="text"
                    value={cmsSec2Heading}
                    onChange={(e) => setCmsSec2Heading(e.target.value)}
                    placeholder="Subheading 2"
                    className="mt-2 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={cmsSec2Body}
                    onChange={(e) => setCmsSec2Body(e.target.value)}
                    placeholder="Paragraphs separated by a blank line..."
                    className="mt-2 w-full rounded-xl border border-site-border bg-site-canvas px-4 py-2 text-[14px] focus:border-site-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-site-border pt-5">
                <label className="inline-flex items-center gap-2 text-[13.5px] font-medium text-site-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cmsPublished}
                    onChange={(e) => setCmsPublished(e.target.checked)}
                    className="h-4 w-4 accent-[#192682]"
                  />
                  <span>Publish live on /insights</span>
                </label>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-site-accent-spark px-6 py-2.5 text-[13.5px] font-semibold text-site-ink hover:bg-[#FFD35C] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{editingId ? 'Save Changes' : 'Save Guide'}</span>
                </button>
              </div>

              {cmsStatusMsg && (
                <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] font-medium text-emerald-800">
                  {cmsStatusMsg}
                </p>
              )}
            </form>

            {/* Right 5 Cols: Custom + Built-in Guides List */}
            <div className="space-y-3 lg:col-span-5">
              <div className="rounded-[24px] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(17,24,74,0.18)]">
                <h3 className="font-display text-[18px] font-semibold text-site-ink">
                  Your Published &amp; Draft Guides ({customInsights.length})
                </h3>
                <div className="mt-4 space-y-3">
                  {customInsights.length === 0 ? (
                    <p className="rounded-xl bg-[#FAF7F0] p-4 text-[13px] text-site-ink-muted">
                      No custom guides yet. Use the editor on the left to publish your first article directly from this dashboard.
                    </p>
                  ) : (
                    customInsights.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-site-border bg-[#FAF7F0] p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-site-primary">
                            {item.category} · {item.readTime}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleTogglePublished(item)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                              item.published
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-neutral-200 text-neutral-700'
                            }`}
                          >
                            {item.published ? 'Live' : 'Draft'}
                          </button>
                        </div>
                        <p className="mt-1.5 font-display text-[15.5px] font-semibold leading-snug text-site-ink">
                          {item.title}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditInsight(item)}
                            className="inline-flex items-center gap-1 rounded-full border border-site-border bg-white px-3 py-1 text-[12px] font-semibold text-site-ink hover:border-site-primary cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate('insight-detail', {
                                insightId: item.id,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-site-border bg-white px-3 py-1 text-[12px] font-semibold text-[#192682] hover:border-[#192682] cursor-pointer"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Preview</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteInsight(item.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-3 py-1 text-[12px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-[24px] bg-[#FAF7F0] p-6 border border-site-border">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                  Built-In Clinical Library
                </p>
                <p className="mt-1.5 text-[14px] leading-[1.6] text-site-ink-2">
                  <strong className="text-site-ink">
                    {BLOG_ARTICLES.length} evergreen clinical guides
                  </strong>{' '}
                  are built into the repository and live across all 5 categories. Any new guide you publish here automatically appears at the top of{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 text-[12px]">
                    /insights
                  </code>
                  .
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
