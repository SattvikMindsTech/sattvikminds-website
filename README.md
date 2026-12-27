# SattvikMinds Web

Production B2B website for **SattvikMinds** — clinician-led virtual reality (VR) exposure therapy built for hospitals, private practices, rehab centers, and corporate wellness teams across India.

Built with **React 19**, **Vite 8**, **TypeScript**, and **Tailwind CSS v4**. This is a pure static frontend with **zero required backend server or `.env` API keys**.

## Local Development

```bash
npm install --legacy-peer-deps
npm run dev       # http://localhost:3000
npm run lint      # TypeScript check (tsc --noEmit)
npm run build     # Production build -> dist/
npm run preview   # Preview dist/ locally
```

*(Note: `--legacy-peer-deps` avoids a minor optional peer mismatch between `esbuild` in `devDependencies` and `vite@8`.)*

## 1-Click Production Deployment

Connect this GitHub repository to **Cloudflare Pages**, **Netlify**, or **Vercel**:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** None required

Pre-configured in the repository:
- `public/_redirects` — SPA clean-URL fallback (`/* /index.html 200`) for Cloudflare Pages & Netlify
- `public/_headers` — Production security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`)
- `vercel.json` — SPA rewrites & matching security headers for Vercel
- `public/robots.txt`, `public/sitemap.xml`, and `public/site.webmanifest` — Complete SEO & indexing pack (33 clean URLs)

## Post-Deploy Checklist

After the site is live on `https://sattvikminds.com`:

1. **Custom Domain & SSL:** Point `sattvikminds.com` (and `www` redirect) to the hosting provider and verify HTTPS.
2. **Email Deliverability:** Confirm `SPF`, `DKIM`, and `DMARC` DNS records are configured for `info@sattvikminds.com`.
3. **Contact Form Activation (1-Time):** Submit one live test inquiry on `/contact`, then open `info@sattvikminds.com` and click the FormSubmit activation link once. All subsequent submissions arrive directly in the inbox.
4. **Search Console & Social Preview:** Submit `https://sattvikminds.com/sitemap.xml` in Google Search Console, and test link previews on WhatsApp & LinkedIn.

## Admin & Metrics Dashboard (`/admin` — Optional Cloudflare D1 Setup)

A built-in **`/admin`** console is included with 3 tabs: **Metrics Dashboard** (views, demo clicks, WhatsApp opens, 7-day chart), **Leads & Demo CRM** (status tracking, internal notes, CSV export), and **Insights CMS** (create/edit/publish guides live on `/insights`).

On `localhost`, `/admin` offers a 1-click **Local Preview Mode** (browser storage) so you can test immediately with zero setup.

To connect **`/admin`** to live **Cloudflare D1** storage in production (free tier):

```bash
# 1. Create the D1 database (copy the printed database_id into wrangler.jsonc)
npx wrangler d1 create sattvikminds-admin-db

# 2. Run the schema migration on the remote D1 database
npx wrangler d1 execute sattvikminds-admin-db --remote --file=migrations/0001_admin_tables.sql
```

3. In **Cloudflare Pages → Settings**:
   - **Functions → D1 database bindings:** Bind variable name `DB` → `sattvikminds-admin-db`.
   - **Environment variables (encrypted secret):** Add `ADMIN_PASSWORD` with a strong passcode. *(Or protect `/admin` with Cloudflare Zero Trust Access — `/api/*` automatically trusts `CF-Access-Authenticated-User-Email`!)*
   - **Analytics → Web Analytics:** Enable cookie-free Web Analytics for full city/device/Core Web Vitals insights.
