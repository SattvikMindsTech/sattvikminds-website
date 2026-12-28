# DECISIONS

<!-- Add one entry per meaningful decision BEFORE making the change. -->

## D-001: Serverless Stack — Cloudflare Pages + Pages Functions + D1 (SQLite)
Date: 2026-12-28  Model: Gemini Neon (High)
Context: SattvikMinds needs global CDN hosting for a React 19/Vite 8 B2B site plus lightweight backend storage for `/admin` (leads CRM, Insights CMS, visitor analytics) without running or paying for a dedicated VPS/server.
Options: 1) Cloudflare Pages + Pages Functions + D1 (SQLite)  2) Traditional Express/Node.js + PostgreSQL server  3) Static frontend only + third-party SaaS CMS/CRM
Chosen: 1
Why: Everything (static CDN, serverless APIs, SQLite database, SSL, optional Zero Trust Access) runs inside one existing `sattvikminds` Cloudflare account with zero always-on server maintenance and generous free tier.
Trade-off: D1/Workers run at the edge with per-isolate memory (no shared in-memory state across PoPs) and SQLite semantics; inline minimal D1 interfaces in `functions/api/_shared.ts` avoid `@cloudflare/workers-types` bloat but require keeping signatures manually aligned with Cloudflare's runtime.
Revisit if: Monthly write/analytics volume approaches D1 free-tier limits or the team needs relational cross-table joins/queues beyond a single SQLite database.

---

## D-002: Eager Synchronous Public Routes + Lazy-Only `/admin`
Date: 2026-12-28  Model: Gemini Neon (High)
Context: Code-splitting every public route with `React.lazy` + `<Suspense>` caused two visible UX glitches: a `#EDF1F6` fade-out flash during `AnimatePresence mode="wait"` and `<main>` collapsing to `0px` (flashing `<SiteFooter>` at the top before inner page content painted).
Options: 1) Keep all routes lazy with loading skeletons  2) Eagerly import all public routes synchronously and keep only `AdminDashboardPage` lazy  3) Move to SSR/SSG framework (Next.js/Astro)
Chosen: 2
Why: Eager public imports guarantee instant frame-0 swaps with zero footer/canvas flash while still keeping private admin code (`58.28 kB` / `13.34 kB` gzip) out of public visitors' bundles.
Trade-off: Slightly larger main JS chunk (`index` ~`575 kB` minified / `148.5 kB` gzip) compared to per-route lazy chunks.
Revisit if: Public bundle grows noticeably (e.g., > `250 kB` gzip) and harms mobile LCP on 4G.

---

## D-003: Dual-Delivery Contact Form (FormSubmit + Cloudflare D1 + Local History)
Date: 2026-12-28  Model: Gemini Neon (High)
Context: B2B inquiries on `/contact` must reliably reach `info@sattvikminds.com` immediately while also landing in `/admin` Leads CRM — and still degrade gracefully if one service fails or D1 isn't bound yet.
Options: 1) FormSubmit only (no DB)  2) Custom SMTP/Resend backend only  3) Parallel `Promise.all` delivery to FormSubmit AJAX + `POST /api/inquiries` (D1) + `localStorage` reference receipt + pre-filled Email/WhatsApp fallback
Chosen: 3
Why: Works even on day 1 before D1 is configured, gives instant email delivery once activated, preserves every lead in D1 when bound, and never loses a user's inquiry silently if the network fails.
Trade-off: Relies on a third-party service (`formsubmit.co`) for email delivery and requires a 1-time activation click on `info@sattvikminds.com`; client `_captcha: 'false'` relies on honeypot + backend rate limits rather than interactive CAPTCHA.
Revisit if: Lead volume warrants direct transactional email (Resend/Cloudflare Email Sending) with DKIM/delivery logs and Cloudflare Turnstile.

---

## D-004: Dual Admin Auth (Cloudflare Access OR Constant-Time `ADMIN_PASSWORD`) + Local Preview Mode
Date: 2026-12-28  Model: Gemini Neon (High)
Context: The founder needs to test `/admin` locally without Cloudflare setup, and the senior needs flexible production protection (simple passcode secret or Zero Trust SSO).
Options: 1) Hardcoded client-side password (insecure)  2) Full user-account DB with sessions/JWT/OAuth  3) Server-side check trusting `CF-Access-Authenticated-User-Email` or constant-time `X-Admin-Token === ADMIN_PASSWORD`, plus automatic `localStorage` Preview Mode on `localhost`
Chosen: 3
Why: Zero password table or auth dependency to maintain, safe fail-closed default when `ADMIN_PASSWORD` is unset, constant-time string comparison, brute-force lockout (`15` failed attempts / `5 min`), and effortless local testing.
Trade-off: Shared single admin passcode (if used without Cloudflare Access) gives no per-user audit trail; `sessionStorage` token is cleared on tab close.
Revisit if: Multiple staff members need separate logins, roles, or per-user action logs (prefer enabling Cloudflare Zero Trust Access in front of `/admin`).

---

## D-005: In-Worker Analytics Aggregation (`LIMIT 5000`) & Bounded Per-Isolate Rate Limiting
Date: 2026-12-28  Model: Gemini Neon (High)
Context: `/admin` Metrics Dashboard requires rich queries (date ranges `today/7d/30d/90d/all/custom`, previous-period `%` deltas, funnel, time series, channel conversion, top 20 chronological session timelines) without complex nested SQLite CTEs or extra infrastructure (Redis/Durable Objects).
Options: 1) Complex nested SQLite queries per widget  2) Fetch bounded recent rows (`LIMIT 5000`) and aggregate in Worker JS + per-isolate `Map` sliding-window rate limiter (`MAX_RATE_BUCKETS = 2000`)  3) External paid analytics platform (Mixpanel/Amplitude)
Chosen: 2
Why: Keeps SQL simple, parameterized, and identical in logic to Local Preview Mode (`adminClient.ts`), with bounded memory and zero extra paid services.
Trade-off: Windows exceeding 5,000 events silently truncate older rows; in-memory `RATE_BUCKETS` resets on isolate eviction and isn't shared across global Cloudflare PoPs.
Revisit if: Analytics events surpass ~5,000 per selected date window (move to SQL rollups / daily aggregates) or distributed abuse bypasses per-isolate limits (add Cloudflare WAF edge rate-limit rule).

---

## D-006: Clean History API URLs with Legacy Hash Auto-Normalization
Date: 2026-12-28  Model: Gemini Neon (High)
Context: Early prototypes used hash routes (`#/about`, `#/insights/...`), which hurt SEO canonicalization, social previews, and sitemap indexing.
Options: 1) Keep hash routing (`#/route`)  2) Migrate to History API clean URLs (`/route`) + SPA fallback (`public/_redirects`) + automatic `replaceState` normalization for legacy `#/...` links
Chosen: 2
Why: Gives clean canonical URLs matching all 33 entries in `public/sitemap.xml`, preserves old bookmarked `#/...` links, and works cleanly with `SiteChrome.tsx` canonical `href` attributes.
Trade-off: Requires host-level SPA rewrite (`public/_redirects` or `vercel.json`) so direct refreshes on inner paths return `index.html` with `200`.
Revisit if: Individual pages require distinct server-rendered Open Graph images per dynamic route (would need SSR or edge HTML rewriting).
