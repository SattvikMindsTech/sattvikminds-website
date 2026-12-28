# CONSTRAINTS

Hard rules in plain words (**never / always / only**). Stop and ask before breaking any rule.

---

## Protected Areas

- **Admin Auth (`functions/api/_shared.ts`, `functions/api/inquiries.ts`, `functions/api/metrics.ts`, `functions/api/insights.ts`):**
  All non-public API routes must verify `CF-Access-Authenticated-User-Email` or constant-time `X-Admin-Token === ADMIN_PASSWORD` via `guardFailedAdminAuth()`. Do not bypass or weaken auth checks, payload caps, or rate limits.
- **Database Schema & Migrations (`migrations/0001_admin_tables.sql`):**
  Never drop or alter production D1 tables/columns destructively without exporting a backup first. Add new migrations sequentially (`0002_*.sql`, etc.).
- **Hosting, Routing & Security Infrastructure (`wrangler.jsonc`, `public/_headers`, `public/_redirects`, `vercel.json`, `vite.config.ts`):**
  - Keep `public/_headers` (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, immutable `/assets/*` cache, `noindex`/`no-store` on `/admin` & `/api/*`).
  - Keep `copy-unbundled-src-assets` in `vite.config.ts` so root-relative `/src/assets/images/...` paths resolve in production.
  - Keep the `d1_databases` block commented in `wrangler.jsonc` until a real D1 UUID replaces the placeholder.
- **Payments:** None exist in v1 (pure B2B inquiry & demo-booking site). Pause and flag before introducing billing or payment SDKs.
- **Compliance & Legal (`src/components/ui/footer-column.tsx`, `index.html`, clinical copy across `src/data/*`):**
  Preserve the India DPDP Act Data Grievance Officer contact (`info@sattvikminds.com`, New Delhi) and emergency/crisis helplines (`Tele-MANAS 14416 / 1800-891-4416`, emergency `112`).

---

## Hard Rules

### Never
- **Never** read, print, commit, or expose secrets, tokens, `.env*`, `.dev.vars`, or `ADMIN_PASSWORD` in client-side bundles or Git.
- **Never** add unverified regulatory or efficacy claims (`HIPAA`, `FDA`, `CDSCO`, `ISO`, `certified`, `clinically proven`, `guaranteed`) without documented proof.
- **Never** use fake clinician/doctor names (e.g., `Dr. Sharma`); use `SattvikMinds Desk`.
- **Never** add B2C/individual/family pages or forms — this site is **100% B2B** (hospitals, private practices, rehab centers, corporate wellness).
- **Never** convert public routes in `src/App.tsx` back to `React.lazy` (causes `#EDF1F6` blank flash and `<main>` collapsing to `0px` so the footer jumps to top).
- **Never** display the phone number in the footer, re-add the header Search button, or re-insert the retired AI-generated `SattvikLogoMark` icon in UI surfaces.
- **Never** claim tests, lint, or builds pass without running them and pasting real command output.
- **Never** interpolate untrusted user input directly into SQL strings — always use parameterized D1 `.bind(...)`.
- **Never** accept unvalidated URLs in CMS image fields — always run through `safeAssetUrl()` (root-relative `/...` or `https://...` only).

### Always
- **Always** run `npm run lint` (`tsc --noEmit`) and `npm run build` before committing code changes.
- **Always** call `applyExactScroll(0)` synchronously **before** `setCurrentRoute(route)` inside `navigate()` when moving to a new route without `restoreHomeScroll` or `sectionId`.
- **Always** use `overflow-clip` (not `overflow-hidden`) on outer rounded floating cards so `position: sticky` children keep working.
- **Always** keep `cutout_*.jpg` outer borders snapped to pure `#FFFFFF` (`RGB 255,255,255`) so no faint square box appears on white cards.
- **Always** show all 4 partner logos together (`WBC`, `VIMHANS`, `RHOPE`, `AIC GGSIPU`).
- **Always** use **`relaxation space`** (not `sanctuary`) in visible copy and avoid AI clichés (`seamless`, `bridge`, `transformative`, `elevate`, `empower`, `holistic`, `don't just`).

### Only
- **Only** use official WhatsApp Business number **`8081236209`** (`918081236209` / `+91 80812 36209`) and email **`info@sattvikminds.com`**.
- **Only** keep `AdminDashboardPage` lazy-loaded in `src/App.tsx`.
- **Only** install new npm dependencies or edit auth/migrations/CI configs after pausing to flag the change and justifying it.
