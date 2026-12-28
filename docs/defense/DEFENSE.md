# DEFENSE: SattvikMinds Web Platform

## What it does (2 sentences)
SattvikMinds is a 100% B2B website showcasing clinician-led wireless VR exposure therapy for hospitals, private practices, rehab centers, and corporate wellness teams across India. It lets organizations explore 8 clinical specialty areas, read research-backed guides, book demos via a contact form or WhatsApp desk (`8081236209`), and manage leads, articles, and visitor analytics inside a protected `/admin` console.

## How it works (sketch the flow)
```text
Visitor Browser
  -> Cloudflare Pages CDN (React 19 + Vite 8 static app, HSTS + CSP + fast caching)
     ├── Public pages load instantly (all public routes bundled together, zero flash)
     ├── Contact form (/contact) sends in parallel to:
     │     1. FormSubmit email relay -> info@sattvikminds.com
     │     2. POST /api/inquiries -> Cloudflare D1 database (leads CRM)
     │     3. Local receipt + pre-filled Email/WhatsApp fallback if both fail
     ├── Lightweight analytics (page views, scroll depth, time spent, clicks)
     │     -> POST /api/metrics -> Cloudflare D1 (analytics_events)
     └── Admin console (/admin, lazy-loaded, noindex)
           -> Checked by Cloudflare Access OR ADMIN_PASSWORD secret
           -> Reads/updates D1 tables: inquiries, insights, analytics_events
```
*(On `localhost`, `/admin` automatically runs in **Local Preview Mode** using browser storage so everything can be tested before Cloudflare setup.)*

## Key decisions and why X over Y
1. **Cloudflare Pages + Functions + D1 over a dedicated Node/Postgres VPS:** Everything (global CDN, serverless APIs, SQLite database, SSL, optional Zero Trust login) lives inside one Cloudflare account with zero always-on server maintenance and a generous free tier.
2. **Eager public routes + lazy-only `/admin` over lazy-loading every page:** Lazy-loading public pages caused brief `#EDF1F6` blank flashes and made the footer jump to the top while chunks loaded. Keeping public pages synchronous gives instant same-frame switching while keeping admin code out of visitors' initial download.
3. **Dual-delivery contact form (`FormSubmit` + D1 + fallback) over email-only or DB-only:** Even if one service is temporarily down or D1 isn't bound on day one, leads still reach the team or offer a 1-click Email/WhatsApp fallback.
4. **Built-in `/admin` console + optional free Microsoft Clarity over paid SaaS CMS/CRM/analytics:** Avoids extra vendor subscriptions, cookie-banner friction, and setup delays for Launch v1.
5. **Clean wordmark only (`SattvikMinds`) over an AI-generated logo icon:** Kept the header, footer, and CTAs crisp and credible until a custom designer-made mark is finalized.

## Data structures and why
- **Cloudflare D1 SQLite — 3 tables (`migrations/0001_admin_tables.sql`):**
  - `inquiries`: Stores B2B leads, CRM status (`New` / `Demo Scheduled` / `Follow-up` / `Closed`), and internal follow-up notes. Indexed by date and status; `UNIQUE reference_id` with `INSERT OR IGNORE` prevents accidental duplicate retries.
  - `insights`: Stores CMS articles with `key_takeaways_json` and `sections_json` stored as JSON strings to avoid unnecessary join tables for simple article reads (`LIMIT 100`).
  - `analytics_events`: Append-only event log (page views, scroll milestones, dwell time, clicks, device, referrer, session ID) so `/admin` can flexibly slice any date range (`Today` to `Custom`), compare vs. the previous period, and replay chronological **Visitor Journeys**.
- **Worker in-memory `RATE_BUCKETS` (`Map<string, number[]>`):** Tracks sliding-window request timestamps per IP, capped at `2,000` keys to keep Worker memory bounded with zero external Redis cost.
- **7 browser storage keys:** Power `localhost` preview mode, local inquiry receipts, tab-only admin session tokens, and cookie-free returning-visitor grouping (`sessionStorage` for session ID, `localStorage` for first-seen flag).

## How a malicious actor could abuse it
- **Spam bots flooding `/contact` or `/api/metrics`:** Stopped by a hidden `_honey` honeypot field, strict payload size caps (`4 KB` metrics / `16 KB` inquiries / `64 KB` insights), event/device allowlists, email validation, and per-IP sliding-window rate limits (`10 req/60s` inquiries, `120 req/60s` metrics).
- **Attackers guessing `ADMIN_PASSWORD` on `/admin`:** Fails closed if the secret isn't set, compares tokens in constant time, throttles failed auth attempts (`15 / 5 min` per IP → `429`), and supports Cloudflare Zero Trust Access for SSO/2FA.
- **XSS, clickjacking, or malicious CMS image links:** React escapes all text (zero `dangerouslySetInnerHTML`), `safeAssetUrl()` allows only `/...` relative or `https://...` URLs (blocking `javascript:` / `data:`), parameterized D1 `.bind(...)` SQL prevents SQL injection, and `public/_headers` enforces `HSTS`, `CSP`, `X-Frame-Options: DENY`, and `nosniff`.
- **CSV formula injection in `/admin` exports:** Resolved — `escapeCsvCell()` prefixes leading `=`, `+`, `-`, `@`, `\t`, or `\r` with `'` before quoting so Excel/Sheets never execute formulas submitted inside a lead's name or notes.
- **Honest gaps to add post-launch:** In-memory rate limits reset per edge isolate, so adding **1 Cloudflare WAF edge rate-limit rule** on `/api/*`, **Cloudflare Zero Trust Access** on `/admin`, and optional **Cloudflare Turnstile** on `/contact` will lock down distributed abuse.

## Where it fails and how we notice
- **If D1 is unbound or down:** Public pages keep running normally from the CDN. `/contact` still delivers via FormSubmit email. `/admin` shows a clear error (or `Local Preview Mode` on `localhost`).
- **If FormSubmit is down or unactivated:** Leads are still saved safely in D1 when bound; if both fail, the UI displays pre-filled Email & WhatsApp retry buttons so no inquiry is silently lost.
- **First scale limits:** `metrics.ts` reads `LIMIT 5000` events per selected date window (older events truncate past ~350–500 multi-page visits in one range), `inquiries.ts` reads `LIMIT 500`, and free-tier D1 write quotas feel scroll-milestone bursts first.
- **How we notice:** Cloudflare Worker logs/traces (`observability.enabled: true` in `wrangler.jsonc`), the `/admin` Overdue Lead banner (`24h+` in `New`), and the Live vs. Local badge. **Blind spot:** Automated uptime monitoring (e.g., UptimeRobot) and crash alerting (Sentry) are not wired yet.

## What I would change with more time
1. Turn on **Cloudflare Zero Trust Access** on `/admin` and a global **Cloudflare WAF** rate-limit rule on `/api/*`.
2. Add basic **uptime monitoring**, error alerting, and automated **Playwright / Vitest** smoke tests for `/contact` and `/admin`.
3. Add **D1 daily rollup tables** once analytics pass `5,000` events per date window, and check actual request byte length (not only `Content-Length`).
4. Swap in the final custom **5-scene Hero Video**, custom designer-made **brand logo**, and free **Microsoft Clarity** heatmaps.
5. Split the largest grouped files (`AdminDashboardPage.tsx`, `ProductPages.tsx`) into smaller sub-components after Launch v1 is live and stable.
