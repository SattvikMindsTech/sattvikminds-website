# ALTERNATIVES

What we considered and deliberately rejected for Launch v1 — so future contributors do not accidentally re-introduce rejected approaches.

| Decision Area | Rejected Alternative | Why It Lost |
| --- | --- | --- |
| **Hosting & Backend** | Dedicated Express / Node.js + PostgreSQL VPS | Unnecessary server management, patching, uptime burden, and monthly cost for a B2B marketing site + lightweight admin console. Cloudflare Pages + Functions + D1 covers all needs inside one account. |
| **Frontend Routing & Bundles** | `React.lazy` + `<Suspense>` on all public pages | Caused blank `#EDF1F6` fade flashes and `<main>` collapsing to `0px` (flashing `<SiteFooter>` at top). Synchronous eager public imports eliminated both glitches while keeping `/admin` lazy. |
| **CMS & Lead CRM** | Third-party SaaS CMS/CRM (Sanity, Strapi, HubSpot) | Added extra vendor accounts, API keys, subscription costs, and setup friction before launch. Built-in `/admin` (D1 + Insights CMS + Leads CRM + CSV export) is self-contained and zero-cost on the free tier. |
| **Analytics** | Paid analytics suites (Mixpanel, Amplitude, GA4 setup) | Cookie consent overhead, third-party scripts hurting performance, and unnecessary cost for v1. Custom D1 telemetry tracks exact movements/funnels/journeys cookie-free; Cloudflare Web Analytics (built-in) + optional free Microsoft Clarity cover city/CWV/heatmaps. |
| **Rate Limiting Infrastructure** | Redis / Upstash / Cloudflare Durable Objects for v1 | Added external bindings, secrets, and billing complexity before real traffic exists. Bounded per-isolate sliding-window rate limits protect against basic bursts; Cloudflare edge WAF rule handles distributed abuse post-deploy. |
| **Brand Logo Mark** | AI-generated `SattvikLogoMark` SVG icon | Rejected by the founder as looking AI-generated and leaning too heavily toward generic "wellness" styling. Replaced everywhere in UI with the clean **`SattvikMinds`** typographic wordmark until a designer-made logo is finalized. |
| **Market Positioning** | Hybrid B2B + B2C (Individual/Family pages & forms) | Diluted clinical B2B positioning and added unnecessary patient-facing intake liability. Site was locked to **100% pure B2B** (hospitals, private practices, rehab centers, corporate wellness). |
| **FAQ Visual Experiment** | Inline full-body clinician cutout inside the FAQ section | Did not match the clean visual rhythm of the reference layout and showed a faint box edge. Removed and restored to the vertical Royal Cobalt `Still wondering?` FAQ layout with shorter headline/subheadline. |
| **Header Search Button** | Persistent search trigger in the top navbar | Added visual clutter without helping core B2B demo conversion. Removed from the navbar while keeping keyboard `SpotlightSearchModal` mounted. |
| **Email Relay** | Custom SMTP server / credentials in Workers | Required storing mail-server secrets and handling deliverability/retries from scratch. FormSubmit AJAX + parallel D1 persistence + mailto/WhatsApp fallback provides immediate v1 delivery with zero secrets. |
