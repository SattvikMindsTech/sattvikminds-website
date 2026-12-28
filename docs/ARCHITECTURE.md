# ARCHITECTURE (1-Page System Map)

SattvikMinds is a **100% B2B static React 19 SPA** served globally on **Cloudflare Pages**, paired with optional **Cloudflare Pages Functions** and a **Cloudflare D1 (SQLite)** database for the `/admin` console and inquiry persistence.

```text
                        [ Visitor / Admin Browser ]
                                     |
        +----------------------------+----------------------------+
        | (TB-1: HTTPS / CORS)       | (TB-2: Public HTTPS)       | (TB-3: Admin Auth HTTPS)
        v                            v                            v
+---------------+       +-------------------------+   +------------------------+
| FormSubmit.co |       |   Cloudflare Pages CDN  |   | Cloudflare Pages Fn    |
| Email Relay   |       |  (dist/, _headers,      |   |  GET/PATCH /inquiries  |
| -> info@      |       |   _redirects, /assets/*)|   |  GET       /metrics    |
+---------------+       +-------------------------+   |  POST/DEL  /insights   |
                                     |                +------------------------+
                                     | Public POST               |
                                     | /api/inquiries            | (TB-4: Parameterized
                                     | /api/metrics              |  SQL via .bind())
                                     | GET /api/insights         v
                                     +-------------> +------------------------+
                                                     |  Cloudflare D1 SQLite  |
                                                     |  - inquiries           |
                                                     |  - insights            |
                                                     |  - analytics_events    |
                                                     +------------------------+
```

*(On `localhost` / `127.0.0.1`, `src/utils/adminClient.ts` bypasses `/api/*` and uses browser `localStorage` in **Local Preview Mode**.)*

---

## Modules & Ownership

| Layer / Directory | Owns |
| --- | --- |
| `index.html`, `src/main.tsx` | Document shell, static SEO/JSON-LD, fonts, root mount |
| `src/App.tsx` | History API routing, legacy `#/...` normalization, Lenis smooth scroll & Back/Forward scroll restoration, dynamic SEO hook, scroll-depth/dwell telemetry, synchronous public route rendering, lazy `/admin` |
| `src/components/*` | Public pages (`HomePage`, `ProductPages`, `ExtraPages`, `SpecialtiesPages`, `ChallengePage`, `AboutUsPage`, `ResourcePages`, `ContactAndSupportPages`), shared chrome (`SiteChrome`, `ui/footer-column`, `FloatingWhatsAppWidget`), crash/404 UI (`SystemPages`), lazy `AdminDashboardPage` |
| `src/data/*` | Pure content/config layer (`sattvikData`, `pagesData`, `extraPagesData`, `specialtiesData`, `challengeData`) — zero runtime side effects |
| `src/three/*` | Three.js procedural 3D scenes (`createHeadsetScene`, `createHallwayGalleryScene`) split into `vendor-three` |
| `src/utils/*` | `adminClient.ts` (API client + telemetry + local preview aggregator), `routeSeo.ts` (head/meta updater), `inquiryHistory.ts` (local receipts + mailto builder) |
| `public/_headers`, `public/_redirects` | Edge security headers (HSTS, CSP, `X-Frame-Options: DENY`, `nosniff`), immutable `/assets/*` caching, `/admin` & `/api/*` `noindex`/`no-store`, SPA fallback |
| `functions/api/_shared.ts` | D1 types, constant-time `ADMIN_PASSWORD` / Cloudflare Access auth, `guardFailedAdminAuth`, `checkRateLimit`, `isBodyTooLarge`, `safeText`, `safeAssetUrl` |
| `functions/api/{inquiries,metrics,insights}.ts` | Serverless HTTP handlers bound to `env.DB` (D1) |
| `migrations/0001_admin_tables.sql` | SQLite schema & indexes for `inquiries`, `insights`, and `analytics_events` |

---

## Trust Boundaries

- **TB-1 (Browser → `formsubmit.co`):** Untrusted user input exits the browser directly to a third-party email relay (`info@sattvikminds.com`). No secrets pass through this call.
- **TB-2 (Anonymous Browser → Public Pages & Write APIs):** Unauthenticated visitors hit static assets, `GET /api/insights` (published only), `POST /api/inquiries` (`_honey`, 16 KB cap, 10 req/60s), and `POST /api/metrics` (event allowlist, 4 KB cap, 120 req/60s).
- **TB-3 (Admin Browser → Protected APIs):** `GET/PATCH /api/inquiries`, `GET /api/metrics`, `POST/DELETE /api/insights`, and draft reads require either `CF-Access-Authenticated-User-Email` (Zero Trust) or matching `X-Admin-Token` (`ADMIN_PASSWORD`, constant-time check). Failed attempts are throttled (`15 / 5 min` per IP).
- **TB-4 (Pages Function → Cloudflare D1):** All queries use prepared statements with `.bind(...)`; zero user input is interpolated into SQL.

## Related Docs
- [`FLOW.md`](./FLOW.md) · [`DATA.md`](./DATA.md) · [`THREAT.md`](./THREAT.md) · [`FAILURE.md`](./FAILURE.md) · [`CONSTRAINTS.md`](./CONSTRAINTS.md) · [`DECISIONS.md`](./DECISIONS.md) · [`TESTING.md`](./TESTING.md) · [`ROLLBACK.md`](./ROLLBACK.md)
