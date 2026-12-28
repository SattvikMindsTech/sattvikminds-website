# FAILURE (Failure Modes, Limits & Detection)

What happens when each dependency is slow, down, wrong, or empty — where the system hits its first limit, and how we notice.

---

## 1. Dependency Failure Matrix

| Dependency | If Slow / Down | If Wrong / Empty | Impact on User | How We Notice Today |
| --- | --- | --- | --- | --- |
| **Cloudflare D1 (`env.DB`)** | API calls hang/return `500` | Unbound (`!env.DB`): `/api/inquiries` `GET/POST/PATCH`, `/api/metrics` `GET`, `/api/insights` `POST/DELETE` return `503`; `POST /api/metrics` returns `{ ok: true, skipped: true }`; `GET /api/insights` returns `{ ok: true, insights: [] }` | Public site keeps rendering fine; contact form still succeeds via FormSubmit email if reachable; `/admin` falls back to **Local Preview Mode** on `localhost` or fails to load/save on prod | **Gap:** No automated alert today — only `console.error` in Cloudflare Worker logs / `observability.traces` and manual `/admin` badge check. |
| **FormSubmit (`formsubmit.co`)** | `/contact` Submit waits until timeout, then resolves `false` | Unactivated domain (`info@sattvikminds.com` link not clicked yet) silently holds emails | If D1 saved (`d1Saved === true`), UI still shows `'sent'` (lead safe in `/admin`!). If both fail, UI shows `'fallback'` with pre-filled `mailto:` + WhatsApp buttons | **Gap:** Manual test inquiry required to confirm email activation; no dead-letter queue or delivery webhook. |
| **Cloudflare Pages Functions Runtime** | Cold start or error returns `500` | Missing `ADMIN_PASSWORD` secret fails closed (`401`) | Static public pages remain 100% online via CDN; only `/admin` & `/api/*` are affected | Cloudflare Dashboard → Workers & Pages → Observability/Logs & manual check. |
| **Local Preview Fallback (`localhost` `localStorage`)** | Synchronous | Quota exceeded or private browsing disables storage | `try/catch` ignores write errors silently; UI never crashes (`readJsonStorage` returns fallback) | Missing history/metrics inside `/admin` Local Preview. |
| **Three.js / WebGL Scenes** | Heavy GPU work on old phones | WebGL context lost / unsupported | `AppErrorBoundary` prevents full white screen if a React error escapes; 3D scenes are isolated in `vendor-three` chunk | Manual device testing / user report (**no Sentry/error tracker wired yet**). |
| **External Fonts (`rsms.me`, `fonts.googleapis.com`)** | Brief delay before font swap | Blocked / offline | Falls back cleanly to system sans/serif fonts — layout stays usable | Visual check / Lighthouse. |
| **Static Assets (`/assets/hero-clinical-montage.mp4`, `/src/assets/images/*`)** | Slow mobile 4G download | Missing file (e.g., if `copy-unbundled-src-assets` removed) | Hero displays `hero-clinical-montage-poster.jpg` while video loads; broken images if Vite plugin is deleted | Browser Network tab (`status >= 400`) / Lighthouse / manual QA. |

---

## 2. First Limits Expected to Hit as Usage Grows

1. **Analytics Truncation at `5,000` Rows per Query (`functions/api/metrics.ts`):**
   - `MAX_ROWS = 5000`. Each single visitor browsing 3 pages fires ~10–15 events (`page_view`, 2–4 `scroll_depth`, `page_exit`, `module_view`). So ~350–500 visits in a single date range (`90D` or `All`) will silently hit `LIMIT 5000`, dropping older events from KPIs/funnel/sessions.
   - *Fix when approaching:* Add daily rollup summary table in D1 or run aggregate SQL queries.
2. **D1 Daily Write Quota (Free Tier):**
   - Scroll-depth milestones generate up to 4 extra writes per page view. Traffic spikes or bots hitting `POST /api/metrics` can burn write quotas before reads ever saturate.
   - *Fix when approaching:* Cloudflare WAF edge rate-limit rule on `/api/*` + optional batching of scroll events on `page_exit`.
3. **Inquiries CRM Cap at `500` Rows (`functions/api/inquiries.ts`):**
   - `GET /api/inquiries` uses `LIMIT 500` (no pagination yet). Older leads beyond the 500 newest won't show in `/admin` UI (though they stay in D1 & `export` would miss them).
4. **In-Memory Rate Limiter Eviction (`MAX_RATE_BUCKETS = 2000`):**
   - Under a broad multi-IP burst (> 2,000 unique IPs per isolate), old keys get evicted and limits reset per PoP/isolate.
5. **Insights List Cap at `100` Rows (`functions/api/insights.ts`):**
   - `GET /api/insights` returns `LIMIT 100`.

---

## 3. How You Would Notice (Current Blind Spot — Be Honest!)

- **Currently available:**
  - `wrangler.jsonc` enables `observability.enabled: true` and `observability.traces.enabled: true` (Cloudflare logs/traces once deployed).
  - `/admin` shows an **Overdue Lead SLA banner** for `New` leads waiting `24h+`.
  - `/admin` header shows green **`Live Cloudflare D1`** vs amber **`Local Preview Mode`**.
- **NOT yet configured (Lane B blind spot):**
  - No uptime monitor (e.g., UptimeRobot / Better Stack / Cloudflare Health Checks).
  - No frontend crash reporting (e.g., Sentry).
  - No Slack/WhatsApp/email alert when `POST /api/inquiries` returns `500` or `503`.
  - **Recommended before scale:** Add a free uptime check on `https://sattvikminds.com/` + `GET /api/insights` (expects HTTP `200`) and enable Cloudflare Notifications for Pages build/error alerts.
