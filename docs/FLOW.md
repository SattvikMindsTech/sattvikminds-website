# FLOW (End-to-End Request Traces)

Concrete execution traces grounded in the actual codebase for the two primary dynamic workflows.

---

## Flow A — B2B Contact / Demo Inquiry Submission

```text
User clicks Submit on /contact
  -> src/components/ContactAndSupportPages.tsx :: handleSubmit()
       1. Validates required fields (fullName, email, phone, role, organisation) + email regex
       2. Builds referenceId ("SM-<base36>") and SavedInquiryItem
       3. Checks hidden honeypot input (`honeypot.trim().length > 0`)
          -> If filled (bot): fakes success UI immediately, sends nothing
       4. src/utils/inquiryHistory.ts :: saveInquiryToHistory(entry)
          -> Writes local receipt to localStorage["sattvik_inquiry_history_v1"]
       5. src/utils/adminClient.ts :: trackSiteEvent('form_submit', '/contact', intentLabel)
          -> Prepends to localStorage["sm_local_metrics_v1"] (cap 1000)
          -> If non-localhost: fire-and-forget POST /api/metrics (keepalive: true)
       6. Parallel delivery via Promise.all:
          [a] src/utils/adminClient.ts :: submitInquiryToBackend(entry, honeypot)
                -> (Skipped on localhost/127.0.0.1)
                -> POST /api/inquiries (JSON payload + _honey)
                -> functions/api/inquiries.ts :: onRequestPost()
                     - Checks env.DB (503 if unbound)
                     - isBodyTooLarge(request, 16_384) -> 413
                     - checkRateLimit("inquiries-post:<ip>", 10, 60_000) -> 429 + Retry-After
                     - Silently returns 200 { referenceId: 'SM-BOT' } if _honey non-empty
                     - safeText() truncation + required fields + email regex -> 400
                     - Parameterized INSERT OR IGNORE INTO inquiries (...) VALUES (?, ...)
                     - Returns 201 { ok: true, referenceId }
          [b] Direct fetch("https://formsubmit.co/ajax/info@sattvikminds.com")
                -> Sends table-formatted email (_captcha: "false")
       7. Sets deliveryStatus = (d1Saved || emailOk) ? 'sent' : 'fallback'
          -> 'sent': shows confirmation card + WhatsApp deep-link with referenceId
          -> 'fallback': shows pre-filled mailto + WhatsApp retry buttons
```

---

## Flow B — `/admin` Metrics Dashboard Query

```text
Admin opens /admin & selects Date Range (e.g. "30D" or Custom From/To)
  -> src/App.tsx :: AppShell()
       - Renders lazy-loaded AdminDashboardPage inside <Suspense> (no SiteFooter)
  -> src/components/AdminDashboardPage.tsx :: loadAll() / refetchMetricsOnly()
       - Sends range + optional from/to to:
  -> src/utils/adminClient.ts :: adminFetchMetrics(token, options)
       - If localhost/127.0.0.1:
           -> buildLocalMetricsSummary(options) reads localStorage["sm_local_metrics_v1"]
              and localStorage["sattvik_inquiry_history_v1"] (returns mode: 'local')
       - If production:
           -> GET /api/metrics?range=...&from=...&to=... with header X-Admin-Token
           -> functions/api/metrics.ts :: onRequestGet()
                1. Checks env.DB (503 if unbound)
                2. functions/api/_shared.ts :: guardFailedAdminAuth(request, env, 'metrics-get')
                     - Trusts CF-Access-Authenticated-User-Email OR constant-time X-Admin-Token
                     - On failure: throttles 15 failed attempts / 5 min per IP (429) else 401
                3. resolveDateWindow(range, from, to) -> startIso, endIso, prevStartIso, prevEndIso,
                   useWeeklyBuckets (spanDays > 31)
                4. Parameterized SELECT from analytics_events & inquiries (LIMIT 5000 each)
                   for current window + previous window (if range !== 'all')
                5. In-Worker aggregation:
                     - computeCoreAggregates() + calcDelta() -> KPI cards + % comparison
                     - buildTimeSeries() -> daily or weekly chart buckets (zero-filled)
                     - Funnel (visited -> engaged50 -> highIntent -> submitted)
                     - Devices, convertingSources, topPages, topModules, leadsByRole/Status
                     - Top 20 visitor sessions sorted by lastActiveAt DESC (<= 40 chronological steps)
                     - Latest 25 recentActivity events
                6. Returns jsonResponse({ ok: true, summary }) (Cache-Control: no-store, nosniff)
  -> AdminDashboardPage renders KPIs, SVG trend chart, funnel, breakdowns, Top Pages,
     and Visitor Journeys timeline / Live Movement Feed.
```

---

## Flow C — Public Route Navigation (Zero-Flash Swap)

```text
Visitor clicks any nav link (e.g. /about) from scrolled footer of /
  -> SiteChrome.tsx calls onNavigate('about')
  -> src/App.tsx :: navigate('about')
       1. saveCurrentScrollToHistory() saves leaving scrollY in history.state & Map
       2. window.history.pushState(..., '/about')
       3. Calls applyExactScroll(0) SYNCHRONOUSLY before React swaps route
       4. setCurrentRoute('about') renders eagerly imported AboutUsPage in same frame
       5. useEffect calls updateRouteSeo('about', ...) + trackSiteEvent('page_view', '/about')
       6. Passive route useEffect attaches scroll-depth (25/50/75/100%) + exit dwell timer
```
