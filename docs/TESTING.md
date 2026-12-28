# TESTING (Verification Commands & Manual Paths)

How we verify changes before pushing to `main` or deploying to production.

---

## 1. Automated Checks (Run Before Every Push)

Run from the repository root:

```bash
# 1. Strict TypeScript type-check (must exit 0)
npm run lint

# 2. Production bundle + asset copy check (must exit 0, 0 Vite warnings)
npm run build

# 3. Runtime dependency vulnerability scan (must report 0 vulnerabilities)
npm audit --omit=dev
```

**What a pass looks like:**
- `npm run lint` (`tsc --noEmit`): exits `0` with no errors.
- `npm run build` (`vite build`): exits `0`, outputs `dist/` containing `index.html`, `_headers`, `_redirects`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.svg`, `src/assets/...`, and a separate `AdminDashboardPage-*.js` chunk.
- `npm audit --omit=dev`: `found 0 vulnerabilities`.

> **Honest gap:** There is currently **no automated unit or Playwright/Vitest test suite** checked into `package.json`. Verification relies on strict TypeScript checks, production builds, dependency audits, ad-hoc load testing, and manual browser QA.

---

## 2. Optional Local Load Test (Production Build)

To reproduce the pre-push load test against `dist/`:
1. Run `npm run build && npx vite preview --host 127.0.0.1 --port 4173 --strictPort`.
2. Hit routes (`/`, `/about`, `/healthcare-facilities`, `/specialties/anxiety`, `/insights`, `/contact`, `/admin`) and hashed `/assets/*` files with 50 concurrent workers for 1,000 requests.
3. Pass criteria: `0` errors (`100% HTTP 200 OK`). Baseline recorded before v1 push: **`192.2 RPS`**, **`90.40 MB`** in **`5.20s`**, `p50 210.72 ms`, `p95 691.81 ms`.

---

## 3. Manual End-to-End Customer & Admin Paths

Run these by hand after major UI/routing/form changes (and once on the live domain after deploy):

### Path A — Customer Discovery → Demo Inquiry (`/contact`)
1. Open `/` at Desktop (`1440×900`) and Mobile (`390×844`): confirm hero loads cleanly, navbar shows **wordmark only** (no icon, no search button), and **0 horizontal overflow**.
2. Scroll all the way to the footer of `/`, then click **About Us** (`/about`) and **Contact Us** (`/contact`). Confirm instant swap straight to top (`scrollY = 0`), **no `#EDF1F6` blank flash**, and **no footer flash**.
3. Check round-mat cutouts on `/`, `/healthcare-facilities`, `/private-practices`, `/corporate-wellness`, `/rehab-centers`, and `/about` — confirm zero visible gray box edges on white cards.
4. Click **WhatsApp Desk** floating button: verify `SattvikMinds Desk` opens `https://wa.me/918081236209` and **no phone number** appears in the footer.
5. Submit a test inquiry on `/contact` (e.g., `QA Test Hospital`): confirm reference ID (`SM-...`) renders and (on live domain) email arrives in `info@sattvikminds.com` + lead appears in `/admin` Leads tab.
6. Visit `/does-not-exist`: confirm branded **404** page renders (not a blank screen or silent redirect).

### Path B — Admin Console (`/admin`)
1. Open `/admin` — on `localhost`, click **Enter Local Preview Mode**; on production, enter `ADMIN_PASSWORD` (or sign in via Cloudflare Access) and verify green **`Live Cloudflare D1`** badge.
2. **Metrics Dashboard:** Toggle `Today | 7D | 30D | 90D | All | Custom`, switch SVG chart metrics (`Views | Sessions | High-Intent | Leads`), inspect a session in **Visitor Journeys**, and click **Export Report CSV**.
3. **Leads & Demos:** Search, filter by status, update a lead status, save an internal note, refresh, and confirm persistence.
4. **Insights CMS:** Create a draft guide, verify it does **not** show publicly on `/insights`, toggle **Live**, preview it on `/insights/<slug>`, then delete the test guide.
