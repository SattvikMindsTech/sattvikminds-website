# SattvikMinds — Developer Handover & Onboarding Guide

- **Date:** 2026-12-28
- **Release:** Launch v1 (`main`, pushed to `https://github.com/SattvikMindsTech/sattvikminds-website`)
- **Audience:** Any developer or senior engineer taking over this codebase for the first time.
- **Pair with:** [`README.md`](../README.md) (for full architecture map, routes, API docs, and Cloudflare deployment steps).

---

## 1. 15-Minute First-Day Developer Onboarding

Follow these exact commands to get running locally and verify everything:

```bash
# 1. Clone the repository
git clone https://github.com/SattvikMindsTech/sattvikminds-website.git
cd sattvikminds-website

# 2. Install dependencies (--legacy-peer-deps avoids a harmless esbuild/vite@8 peer mismatch)
npm install --legacy-peer-deps

# 3. Start local dev server -> http://localhost:3000
npm run dev

# 4. Run TypeScript check + production build before pushing any change
npm run lint    # runs tsc --noEmit (must exit 0)
npm run build   # outputs production bundle to dist/ (must exit 0)
```

**Quick smoke test in browser (`http://localhost:3000`):**
1. Browse `/` → `/about` → `/healthcare-facilities` → `/specialties/anxiety` → `/insights` → `/contact`. Confirm instant navigation (no blank flash, no footer jump).
2. Open `/admin` and click **Enter Local Preview Mode**. Confirm all 3 tabs work: Metrics Dashboard (date filters, interactive chart, Visitor Journeys), Leads & Demos CRM, and Insights CMS.
3. Open a nonexistent URL like `/does-not-exist` to confirm the branded 404 page renders.

---

## 2. Do-Not-Touch Rules & Hidden Gotchas

These details were intentionally engineered to avoid subtle bugs in production. Read before refactoring:

| Area | Rule / Gotcha | Why |
| --- | --- | --- |
| **`vite.config.ts`** | **Do NOT remove** the `copy-unbundled-src-assets` plugin. | Some data files reference root-relative paths like `/src/assets/images/...`. This plugin copies `src/assets` into `dist/src/assets` during build so those images never 404 in production. |
| **`src/App.tsx`** | **Do NOT convert public pages back to `React.lazy`.** Keep only `AdminDashboardPage` lazy-loaded. | Wrapping public routes in `React.lazy` + `<Suspense>` caused two regressions: a `#EDF1F6` blank flash during route fades and `<main>` collapsing to `0px` (flashing the footer at the top). Synchronous eager imports guarantee instant frame-0 swaps. |
| **Scroll Reset** | Keep `applyExactScroll(0)` running **before** `setCurrentRoute(route)` inside `navigate()`. | Navigating from the footer of a tall page to a shorter inner page otherwise paints the bottom/footer of the new page for one frame. |
| **Floating Cards** | Use **`overflow-clip`**, NOT `overflow-hidden`, on rounded outer sections. | `overflow-hidden` breaks `position: sticky` inside child elements (e.g., scrolling steppers and sticky columns). |
| **`wrangler.jsonc`** | The `d1_databases` block is **intentionally commented out**. | A placeholder `"database_id"` causes first-time Cloudflare Pages deploys to fail. Bind `DB` in **Cloudflare Pages → Settings → Bindings** (or uncomment and paste the real D1 UUID). |
| **`src/assets/images/cutout_*.jpg`** | Keep all 4 outer corners mathematically pure **`#FFFFFF` (`RGB 255,255,255`)**. | Off-white JPEG edges (`248–254`) create a faint visible square box on white cards. Any replacement cutout should have its outer border snapped to pure white. |
| **`src/components/ProductPages.tsx`** | File uses **mixed CRLF/LF line endings**. | Be aware when writing automated search/replace scripts; standard editors handle it safely. |
| **Browser Storage Keys** | Do not rename without migrating existing data. | `sattvik_inquiry_history_v1`, `sm_inquiry_meta_v1`, `sm_custom_insights_v1`, `sm_local_metrics_v1`, `sm_admin_session_token_v1`, `sm_visitor_session_id_v1`, `sm_visitor_seen_v1`. |
| **Security Headers** | Do not loosen `public/_headers` without review. | `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `nosniff`, `/assets/*` immutable cache, and `/admin` + `/api/*` `noindex`/`no-store` are all enforced there. |

---

## 3. Locked Design System & Clinical Copy Rules

Preserve these brand decisions unless the founder explicitly requests a redesign:

### Visual & UI Rules
- **Outer Canvas:** Exact `#EDF1F6` cool ice-gray background with `12px` gutters and `rounded-[24px] sm:rounded-[32px]` floating cards alternating `#FFFFFF` ↔ Warm Ivory `#FAF7F0` ↔ Matte Royal Cobalt `#192682`.
- **Primary Accent:** Sunflower `#FFC93C` (hover `#FFD35C`).
- **Wordmark Only:** Header, Footer, CTA card, and `/admin` intentionally render the clean **`SattvikMinds`** text wordmark **with no logo icon** (the old AI-generated icon `SattvikLogoMark` was removed from all UI surfaces).
- **Header:** Persistent sticky frosted-glass shrinking navbar (`1420px → 1040px`) — **no Search button**.
- **Footer:** Keep all 4 social links (`Instagram`, `LinkedIn`, `YouTube`, `X`). **Do NOT display the phone number in the footer.**
- **Partner Logos:** Always show all 4 partners together (`WBC`, `VIMHANS`, `RHOPE`, `AIC GGSIPU`).
- **WhatsApp Desk:** Official business number is **`8081236209`** (`918081236209` / `+91 80812 36209`), labeled **`SattvikMinds Desk`** (never use fake doctor names like `Dr. Sharma`).

### Positioning & Clinical Copy Rules
- **100% Pure B2B:** Individual/family therapy pages and forms were deliberately removed. All copy targets hospitals, private practices, rehab centers, and corporate wellness teams.
- **No Unverified Regulatory Claims:** Never add `HIPAA`, `FDA`, `CDSCO`, `ISO`, `certified`, `clinically proven`, or `guaranteed` unless legal/clinical verification is provided.
- **Human, Plain Language:** Avoid AI clichés (`seamless`, `bridge`, `transformative`, `elevate`, `empower`, `holistic`, `don't just`). Use **`relaxation space`** (not `sanctuary`) for calm reset rooms.
- **DPDP Act Notice:** Keep the Data Grievance Officer contact (`info@sattvikminds.com`, New Delhi) inside the Privacy modal in `src/components/ui/footer-column.tsx`.
- **Helplines:** Keep `Tele-MANAS 14416 / 1800-891-4416` and emergency `112` links intact.

---

## 4. Troubleshooting Guide

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `npm install` fails with peer conflict (`esbuild` vs `vite@8`) | Strict npm peer resolution | Run `npm install --legacy-peer-deps` (on Cloudflare Pages, set env var `NPM_FLAGS = --legacy-peer-deps`). |
| `/admin` shows **Local Preview Mode** in production | Cloudflare D1 binding `DB` is missing or app wasn't redeployed | Confirm D1 database `sattvikminds-admin-db` has `migrations/0001_admin_tables.sql` applied, bind it as `DB` in Pages Settings → Bindings, set `ADMIN_PASSWORD`, and **trigger a fresh redeploy**. |
| `/admin` returns `401 Unauthorized` | Wrong `ADMIN_PASSWORD` or missing Cloudflare Access header | Verify encrypted secret `ADMIN_PASSWORD` in Pages Settings → Variables & Secrets (or configure Cloudflare Zero Trust Access on `/admin`). |
| `/admin` returns `429 Too Many Requests` | Brute-force protection triggered (`15` failed attempts / `5 min`) | Wait 5 minutes and retry with the correct passcode. |
| Contact form emails aren't arriving at `info@sattvikminds.com` | FormSubmit hasn't been activated yet | Submit one test inquiry from the live domain `/contact`, then click the **1-time activation link** sent to `info@sattvikminds.com`. Also verify `SPF`, `DKIM`, and `DMARC` DNS records. |
| Refreshing `/about` or `/specialties/anxiety` gives a 404 | Host isn't applying SPA fallback | Confirm `public/_redirects` (`/* /index.html 200`) exists in `dist/_redirects` (or `vercel.json` if using Vercel). |
| New images in `src/assets/images/` don't load in production | Referenced by string path instead of ES import, or build plugin removed | Prefer ES `import img from '../assets/images/...'`; ensure `copy-unbundled-src-assets` remains enabled in `vite.config.ts`. |
| White square box visible around a cutout photo | Background corners are slightly off-white (`RGB < 255`) | Snap border-connected background pixels (`>= 246`) to pure `RGB(255,255,255)`. |

---

## 5. Known Optional v1.1 Enhancements (Not Launch Blockers)

These are intentionally parked for after v1 goes live:
1. **Hero Video Swap:** Replace `public/assets/hero-clinical-montage.mp4` (+ poster `.jpg`) once the final custom 5-scene video is ready (target compressed `< 5–7 MB`, H.264 `faststart`).
2. **Final Brand Mark / Logo:** Currently running clean wordmark-only (`SattvikMinds`); add a custom designer-made mark later when finalized.
3. **Optional Code Refactoring:** Larger grouped files (`AdminDashboardPage.tsx`, `ProductPages.tsx`, `createHeadsetScene.ts`) work cleanly and pass strict TS checks; split them into smaller sub-modules only after v1 is live and monitored.
4. **Optional Heatmaps & CAPTCHA:** Add free **Microsoft Clarity** script for visual heatmaps/session replays, and optionally add **Cloudflare Turnstile** + an edge WAF rate-limit rule on `/api/*`.
