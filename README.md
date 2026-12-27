# SattvikMinds Website — Complete Architecture & Codebase Guide

Production B2B website for **SattvikMinds** — clinician-led virtual reality (VR) exposure therapy built for hospitals, private practices, rehab centers, and corporate wellness teams across India.

This README is written so **anyone** — from a beginner reading the code for the first time to a senior engineer deploying it to production — can understand how the entire codebase starts, runs, stores data, stays secure, and deploys.

> **New developer? Read [`docs/HANDOVER.md`](./docs/HANDOVER.md) first** — it covers 15-minute onboarding, "Do-Not-Touch" gotchas, locked brand/clinical copy rules, and troubleshooting.

---

## 1. Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| UI Framework | **React 19** + **TypeScript** | Component-based pages and strict type safety |
| Build Tool | **Vite 8** | Fast dev server & optimized production bundle (`dist/`) |
| Styling | **Tailwind CSS v4** | Utility styling & design tokens (`src/index.css`) |
| Motion & Scroll | **Framer Motion** + **Lenis** | Smooth editorial scrolling & subtle micro-interactions |
| 3D Visuals | **Three.js** | Interactive VR headset & hallway gallery scenes (isolated chunk) |
| Icons | **lucide-react** | Crisp minimal UI icons |
| Backend (Optional) | **Cloudflare Pages Functions** + **D1 (SQLite)** | Serverless APIs for `/admin` CRM, Insights CMS & visitor analytics |
| Email Delivery | **FormSubmit AJAX** | Zero-server inquiry email forwarding to `info@sattvikminds.com` |

---

## 2. Start-to-Finish Flow: What Happens When a Visitor Opens the Site?

Every page load follows this exact sequence from start to finish:

```text
1. Browser loads index.html
   └── Sets SEO metadata, JSON-LD (Organization + FAQPage), fonts, favicon & #root div

2. index.html executes src/main.tsx
   └── Mounts <App /> from src/App.tsx into #root

3. src/App.tsx wraps the app in 2 safety/context layers:
   ├── <AppErrorBoundary>      (prevents white screens if a script or 3D scene crashes)
   └── <UxExperienceProvider>  (handles copy-to-clipboard toasts & global UI helpers)

4. <AppShell> inside src/App.tsx runs the core runtime:
   ├── Reads the clean browser URL (e.g., /about, /specialties/anxiety, /insights/...)
   │   (Legacy "#/..." hash URLs automatically redirect to clean History API paths)
   ├── Applies the locked visual theme (src/theme/sattvikThemes.ts)
   ├── Starts Lenis smooth scrolling & tracks exact scrollY per history entry
   ├── Updates dynamic <title>, meta description, OG tags & canonical URL (src/utils/routeSeo.ts)
   └── Fires lightweight analytics events (page_view, scroll_depth, page_exit, module_view, insight_read)

5. Renders the page immediately (100% synchronous for public pages — zero flash or footer jump):
   ├── <SiteNavbar />            (sticky frosted-glass shrinking header, wordmark only)
   ├── Active Page Component     (from src/components/*)
   ├── <SiteFooter />            (links, legal/DPDP Privacy modal, social links)
   ├── <FloatingWhatsAppWidget />(SattvikMinds Desk -> wa.me/918081236209)
   └── <SpotlightSearchModal />  (quick keyboard navigation helper)
```

> **Why is `src/App.tsx` ~950 lines?** It holds 4 clearly separated jobs in one place: (1) clean URL parsing & legacy hash migration, (2) Lenis smooth scroll + exact Back/Forward scroll restoration, (3) passive scroll-depth & dwell-time telemetry, and (4) the synchronous route switch. **All public pages** are imported eagerly so clicking any link switches in the exact same frame with zero blank flash; only **`AdminDashboardPage`** is lazy-loaded (`React.lazy`) so public visitors never download admin code.

---

## 3. Complete Folder & File Map

### Root Configuration Files

| File | What It Does |
| --- | --- |
| `index.html` | HTML entry point with canonical URL, OG/Twitter tags, `Organization` & `FAQPage` JSON-LD schema, fonts, and manifest |
| `vite.config.ts` | Vite 8 config: React, Tailwind v4, chunk splitting (`vendor-three`, `vendor-motion`, `vendor-react`, `vendor-ui`), and copies `src/assets` into `dist/src/assets` |
| `tsconfig.json` | TypeScript compiler configuration (`npm run lint` runs `tsc --noEmit`) |
| `package.json` | Scripts (`dev`, `build`, `preview`, `lint`) and minimal, audited dependencies (`0` vulnerabilities) |
| `wrangler.jsonc` | Cloudflare Pages/Workers config (`compatibility_date: 2026-12-27`, observability/traces enabled; D1 binding commented out so first deploy succeeds out of the box) |
| `vercel.json` | Alternative SPA rewrite + security headers if ever deployed to Vercel |
| `.gitignore` | Blocks `node_modules/`, `dist/`, `.env*`, `.wrangler/`, and `.dev.vars` from Git |

### `public/` — Static Files Served Directly at Root

| File | Purpose |
| --- | --- |
| `public/_headers` | Cloudflare Pages security & caching rules: **HSTS**, **CSP**, `X-Frame-Options: DENY`, `nosniff`, immutable 1-year cache for `/assets/*`, and `noindex`/`no-store` on `/admin` & `/api/*` |
| `public/_redirects` | SPA fallback (`/* /index.html 200`) so refreshing `/about` or `/specialties/anxiety` never returns a server 404 |
| `public/robots.txt` | Crawler rules pointing search engines to `sitemap.xml` |
| `public/sitemap.xml` | 33 clean canonical URLs covering all public pages, specialties, and insights |
| `public/site.webmanifest` | Web app manifest metadata & theme color |
| `public/favicon.svg` | Vector site favicon |
| `public/assets/hero-clinical-montage.mp4` | Homepage hero background video (+ `hero-clinical-montage-poster.jpg` fallback) |

### `src/components/` — All UI & Page Components

#### A. Shared Chrome & System Wrappers
| File | What It Renders |
| --- | --- |
| `SiteChrome.tsx` | Sticky frosted-glass navbar (`SattvikMinds` wordmark, Products/Resources dropdowns, mobile menu) and footer wrapper (`SiteFooter`) |
| `ui/footer-column.tsx` | Footer layout, social links, copyright, and India DPDP Act Privacy & Terms modals (with Grievance Officer `info@sattvikminds.com`) |
| `FloatingWhatsAppWidget.tsx` | Bottom-right `SattvikMinds Desk` WhatsApp widget (`wa.me/918081236209`, clean `SM` avatar) |
| `SystemPages.tsx` | Branded `NotFoundPage` (`/404`) and React `AppErrorBoundary` crash fallback |
| `LuxuryPrimitives.tsx` | Shared animation primitives (`BlurTextReveal`, grain overlay, custom cursor, spacing/kicker helpers) |
| `ui/ExperienceToolkit.tsx` | Spotlight modal & reusable interactive card/chip helpers |

#### B. Route Pages (1 File per Page Group)
| File | Routes Handled |
| --- | --- |
| `HomePage.tsx` | `/` — Full landing page (hero video, partner trust card, About Us cutout, modules, how it works, FAQ, closing CTA) |
| `ProductPages.tsx` | `/healthcare-facilities`, `/private-practices`, `/corporate-wellness`, plus shared `EditorialClosingCtaCard` |
| `ExtraPages.tsx` | `/rehab-centers` |
| `SpecialtiesPages.tsx` | `/specialties` (hub) & `/specialties/:id` (8 clinical condition detail pages) |
| `ChallengePage.tsx` | `/challenge` |
| `AboutUsPage.tsx` | `/about` (mission, clinical collaboration, principles cutout, journey cards) |
| `ResourcePages.tsx` | `/insights` (filterable library) & `/insights/:id` (dedicated full reading page) |
| `ContactAndSupportPages.tsx` | `/contact` (B2B demo & inquiry form with FormSubmit + D1 backend + honeypot + fallback) |
| `AdminDashboardPage.tsx` | `/admin` — **Lazy-loaded** console (Login, Executive Metrics Dashboard, Leads CRM, Insights CMS) |

#### C. Homepage Sections & Diagrams
- `WhoItsForSection.tsx`, `WhoItsForVariants.tsx` — 4 B2B care-setting cards
- `TherapeuticModulesSection.tsx` — VR therapy modules preview
- `HowItWorksSection.tsx`, `ScrollProcessStepper.tsx`, `SectionProgressRail.tsx` — step-by-step workflow
- `MeetHeadsetSection.tsx` + `ui/HallwayGallery3D.tsx` — interactive 3D showcase components
- `ClinicalHighlightsSections.tsx`, `ClinicalGapVariants.tsx`, `GlobalEvidenceBand.tsx`, `ClinicalFaqSection.tsx` — clinical context, research & FAQ accordion
- `ConsultationAndWaitlist.tsx`, `LocalInquiryHistoryPanel.tsx` — shared inquiry intent types & browser submission history
- `EditorialMedia.tsx`, `svg/ClinicalDiagrams.tsx`, `svg/SattvikBrandAndIcons.tsx` — editorial visuals & minimal inline micro-icons *(note: `SattvikLogoMark` is unused in the UI; the site intentionally renders the clean `SattvikMinds` wordmark only)*

### `src/data/` — Content & Copy Layer (Edit Text Here!)

To update wording, FAQs, guides, or phone numbers, you almost always edit files in `src/data/` — no layout code changes needed:

| File | Contains |
| --- | --- |
| `sattvikData.ts` | Brand name, email (`info@sattvikminds.com`), WhatsApp (`918081236209`), partner logos, FAQs, helplines (`Tele-MANAS 14416` / `112`), hero video path |
| `pagesData.ts` | All **15 built-in Insights guides** (`BLOG_ARTICLES`) + page section copy |
| `extraPagesData.ts` | Rehab & De-Addiction page copy |
| `specialtiesData.ts` | Data for all **8 clinical specialty pages** (Anxiety, Phobias, OCD, Depression, ADHD, Stress, Alcohol/Smoking CET) |
| `challengeData.ts` | Copy & data for `/challenge` |

### `src/three/`, `src/utils/`, `src/theme/`, `src/context/`

| File | Purpose |
| --- | --- |
| `src/three/createHeadsetScene.ts` | Three.js procedural VR headset viewer |
| `src/three/createHallwayGalleryScene.ts` | Three.js gallery scene |
| `src/utils/adminClient.ts` | Frontend API client + telemetry collector (`sessionId`, device, referrer, scroll depth, dwell time) + automatic **Local Preview Mode** aggregator for `localhost` |
| `src/utils/routeSeo.ts` | Updates `<title>`, meta description, OG/Twitter tags, canonical URL, and `robots` (`noindex` on `/admin` & `/404`) per route |
| `src/utils/inquiryHistory.ts` | Local browser inquiry storage (`sattvik_inquiry_history_v1`) |
| `src/theme/sattvikThemes.ts` | Theme CSS custom properties (`cobalt-sunflower` palette: `#EDF1F6`, `#FFFFFF`, `#FAF7F0`, `#192682`, `#FFC93C`) |
| `src/context/UxExperienceContext.tsx` | Toast notifications & copy-with-toast context |

### `functions/api/` & `migrations/` — Cloudflare Pages Serverless Backend

| File | Purpose |
| --- | --- |
| `migrations/0001_admin_tables.sql` | Cloudflare D1 (SQLite) schema: `inquiries`, `insights`, `analytics_events` (+ indexes) |
| `functions/api/_shared.ts` | Shared D1 TypeScript interfaces (zero extra devDependencies), constant-time auth check, Cloudflare Access header support, `safeText()`, `safeAssetUrl()`, `getClientIp()`, `isBodyTooLarge()`, sliding-window `checkRateLimit()`, `guardFailedAdminAuth()` |
| `functions/api/inquiries.ts` | `POST` (public form save, honeypot, 16 KB cap, 10 req/60s), `GET` & `PATCH` (admin CRM, auth brute-force guard) |
| `functions/api/metrics.ts` | `POST` (public telemetry, 4 KB cap, 120 req/60s), `GET` (date ranges `today/7d/30d/90d/all/custom`, previous-period `%` deltas, funnel, time series, channel conversion, top pages, top 20 visitor session timelines) |
| `functions/api/insights.ts` | `GET` (published guides public; drafts admin-only), `POST` & `DELETE` (admin CMS, 64 KB cap, `safeAssetUrl()` protection) |

---

## 4. All Application Routes

| URL | Component | Indexing |
| --- | --- | --- |
| `/` | `HomePage` | Index |
| `/healthcare-facilities` | `HealthcareFacilitiesPage` | Index |
| `/private-practices` | `PrivatePracticesPage` | Index |
| `/corporate-wellness` | `CorporateWellnessPage` | Index |
| `/rehab-centers` | `RehabCentersPage` | Index |
| `/specialties` | `SpecialtiesHubPage` | Index |
| `/specialties/:id` | `SpecialtyDetailPage` | Index |
| `/challenge` | `ChallengePage` | Index |
| `/about` | `AboutUsPage` | Index |
| `/insights` | `BlogsPage` | Index |
| `/insights/:id` | `InsightDetailPage` | Index |
| `/contact` | `ContactUsPage` | Index |
| `/admin` | `AdminDashboardPage` (lazy) | `noindex, nofollow` |
| Any unknown path | `NotFoundPage` | `noindex, nofollow` |

---

## 5. How Forms, WhatsApp & `/admin` Work End-to-End

### Contact Form (`/contact`)
1. Visitor fills out the B2B demo/inquiry form (includes hidden `_honey` bot honeypot).
2. On submit:
   - Saves a reference record locally (`SM-...`).
   - Sends an AJAX email request to **`info@sattvikminds.com`** via **FormSubmit**.
   - In production (non-localhost), also calls **`POST /api/inquiries`** to store the lead in **Cloudflare D1**.
   - Logs a `form_submit` event in analytics.
   - If the network fails, displays a clean fallback with pre-filled Email & WhatsApp buttons.

### Admin & Metrics Console (`/admin`)
Works in **2 automatic modes**:
- **Local Preview Mode (`localhost`):** 1-click entry storing sample/browsed data in `localStorage` so anyone can test all 3 tabs with zero Cloudflare setup.
- **Live Cloudflare D1 Mode (Production):** Protected by either **Cloudflare Zero Trust Access** (`CF-Access-Authenticated-User-Email`) or your encrypted **`ADMIN_PASSWORD`** secret (`X-Admin-Token`).

Includes 3 tabs:
1. **Metrics Dashboard:** Overdue lead SLA banner (24h+), global date-range filter (`Today | 7D | 30D | 90D | All | Custom`), **Export Report CSV**, 6 KPI cards with period-over-period `%` comparison badges, interactive SVG trend chart (`Views | Sessions | High-Intent | Leads`), Visitor Conversion Funnel, Devices, Channel Performance (`Sessions → High-Intent → Leads`), Top VR Modules & Lead Roles, Top Pages Engagement table, and **Visitor Journeys** (chronological session timeline) vs **Live Movement Feed**.
2. **Leads & Demos CRM:** Search, status filtering (`New`, `Demo Scheduled`, `Follow-up`, `Closed`), internal follow-up notes, and CSV export.
3. **Insights CMS:** Create, edit, publish/draft, preview, and delete guides that appear live at the top of `/insights`.

*(For visual mouse heatmaps and video session replays after launch, Microsoft Clarity's free script can be added in minutes — link included in `/admin`.)*

---

## 6. Quick "Where Do I Edit X?" Cheat Sheet

| Task | File to Edit |
| --- | --- |
| Change WhatsApp number or official email | `src/data/sattvikData.ts` |
| Swap the homepage Hero Video | Replace `public/assets/hero-clinical-montage.mp4` (+ poster `.jpg`) |
| Add or edit an Insight guide (without CMS) | `src/data/pagesData.ts` (`BLOG_ARTICLES`) |
| Add or edit a VR Specialty condition | `src/data/specialtiesData.ts` |
| Replace any page image or round-mat cutout | `src/assets/images/` *(keep pure `#FFFFFF` edges on `cutout_*.jpg`)* |
| Update brand colors or outer canvas (`#EDF1F6`) | `src/theme/sattvikThemes.ts` & `src/index.css` |
| Update Navbar links or Footer columns | `src/components/SiteChrome.tsx` & `src/components/ui/footer-column.tsx` |
| Update Privacy Policy / DPDP Grievance Officer | `src/components/ui/footer-column.tsx` |
| Adjust security headers, CSP, or caching | `public/_headers` |
| Change rate limits or payload size caps | `functions/api/_shared.ts` & `functions/api/*.ts` |

---

## 7. Security, Performance & Pre-Push Verification

All checks passed before pushing to `main`:
- **TypeScript & Build:** `npx tsc --noEmit` (`0` errors) · `npm run build` (`0` warnings)
- **Dependency Audit:** `npm audit --omit=dev` → **`0 vulnerabilities`**
- **OWASP & Hygiene:** `0` XSS sinks (`dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`), `0` hardcoded secrets, parameterized D1 `.bind(...)` SQL, `safeAssetUrl()` blocking `javascript:` / `data:` URIs, `HSTS` + `CSP` + `X-Frame-Options: DENY` + immutable `/assets/*` cache
- **API Abuse Guards:** Payload caps (`4 KB` metrics / `16 KB` inquiries / `64 KB` insights), per-IP sliding-window rate limiting, brute-force admin auth lockout (`15` failed attempts / `5 min`)
- **Load Test (`dist/` preview):** `1,000` requests @ `50` concurrent workers → **`100% HTTP 200 OK` (`0` errors)**, **`90.40 MB`** in **`5.20s`** (**`192.2 RPS`**, `p50 210.7 ms`)
- **Live Browser QA:** Verified all 13 routes + `/admin` across Desktop (`1440×900`) and Mobile (`390×844`) — `0` console errors, `0` failed requests, `0` broken images, `0` horizontal overflows

---

## 8. Local Development

```bash
npm install --legacy-peer-deps
npm run dev       # http://localhost:3000
npm run lint      # TypeScript check (tsc --noEmit)
npm run build     # Production build -> dist/
npm run preview   # Preview production dist/ locally
```

*(Note: `--legacy-peer-deps` avoids an optional peer mismatch between `esbuild` in `devDependencies` and `vite@8`.)*

---

## 9. Deployment Guide (Cloudflare Pages + Optional D1)

### Step A — Deploy on Cloudflare Pages (Staging `*.pages.dev`)
1. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Select **`SattvikMindsTech/sattvikminds-website`** (`main` branch).
3. Build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - *(If install mentions a peer conflict, set Environment Variable `NPM_FLAGS = --legacy-peer-deps`.)*
4. Deploy — `public/_headers`, `public/_redirects`, and CDN caching activate automatically.

### Step B — Connect `/admin` to Live Cloudflare D1 (5 Minutes)
```bash
# 1. Create the D1 database
npx wrangler d1 create sattvikminds-admin-db

# 2. Apply schema migration
npx wrangler d1 execute sattvikminds-admin-db --remote --file=migrations/0001_admin_tables.sql
```
3. In **Cloudflare Pages → Settings**:
   - **Functions → D1 database bindings:** Bind variable name `DB` → `sattvikminds-admin-db`.
   - **Variables & Secrets:** Add encrypted secret `ADMIN_PASSWORD` *(or enable Cloudflare Zero Trust Access on `/admin` — backend trusts `CF-Access-Authenticated-User-Email` automatically)*.
4. Trigger one redeploy — `/admin` switches automatically to **`Live Cloudflare D1`**.

### Step C — Custom Domain, Email & Search Console (After Staging Check)
1. **Custom Domains:** Attach `sattvikminds.com` (+ `www` redirect) and verify HTTPS.
2. **Email DNS:** Verify `SPF`, `DKIM`, and `DMARC` records for `info@sattvikminds.com`.
3. **FormSubmit Activation (1-Time):** Submit one live test inquiry on `/contact`, then click the activation link sent to `info@sattvikminds.com`.
4. **Analytics & Indexing:** Enable **Cloudflare Web Analytics**, optionally add a **WAF edge rate-limit rule** on `/api/*`, submit `https://sattvikminds.com/sitemap.xml` to **Google Search Console**, and test link previews on WhatsApp & LinkedIn.
5. **Final Smoke Test:** Test `/contact` → `/admin` Leads, `/admin` Metrics journeys, real iPhone/Android navigation, WhatsApp (`8081236209`), and run a final live Lighthouse audit.
