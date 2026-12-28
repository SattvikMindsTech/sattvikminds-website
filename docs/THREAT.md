# THREAT (Actors, Entry Points, Abuse & Known Gaps)

Security model for SattvikMinds Launch v1 grounded in the actual code (`public/_headers`, `functions/api/*.ts`, `src/components/ContactAndSupportPages.tsx`).

---

## Actors

1. **Anonymous visitor / automated bot** (unauthenticated, internet-facing)
2. **Malicious admin / attacker guessing `ADMIN_PASSWORD`** (targets `/admin` & `/api/*`)
3. **Insider / operator with admin access** (can view PII leads & edit published insights)
4. **Third-party service (`formsubmit.co`, Google Fonts, `rsms.me`)**
5. **Compromised npm dependency** (supply-chain risk)

---

## Threat Matrix

| Entry Point | Actor | Worst Realistic Abuse | Mitigations In Place | Honest Known Gaps |
| --- | --- | --- | --- | --- |
| **`POST /api/inquiries`** | Bot / spammer | Inbox & D1 flooding with fake B2B leads, oversized payloads | Hidden `_honey` honeypot; `16 KB` `Content-Length` cap (`413`); per-IP sliding-window limit `10 req / 60s` (`429`); required-field + email regex + `safeText()` length caps; parameterized SQL `.bind()` | **1.** Per-isolate `RATE_BUCKETS` resets on recycle & isn't shared across global PoPs (bypassable via distributed IPs). **2.** No CAPTCHA/Turnstile yet. **3.** `isBodyTooLarge()` trusts `Content-Length` header (chunked transfer without header bypasses pre-check before `request.json()`). |
| **`https://formsubmit.co/ajax/info@sattvikminds.com`** | Bot / third party | Direct spam hitting FormSubmit endpoint (`_captcha: 'false'`) or third-party outage/data exposure | Browser sends honeypot-checked data only; no secrets sent; CSP restricts `connect-src`/`form-action` strictly to `'self'` & `https://formsubmit.co` | Anyone inspecting the client bundle can post directly to `formsubmit.co` bypassing our Worker rate limit. Third party sees lead PII (name, email, phone, org). |
| **`POST /api/metrics`** | Bot / scraper | D1 write-quota exhaustion or fake analytics skew (poisoned referrer/path data) | Event allowlist (`ALLOWED_EVENTS`), device allowlist, `4 KB` cap (`413`), `120 req / 60s` per IP (`429`), `valueNum` clamped `0..1800`, `safeText()` caps, parameterized SQL | Distributed bots can still inflate analytics rows or exhaust D1 free-tier write limits (needs Cloudflare WAF edge rule if abused). |
| **`GET/PATCH /api/inquiries`, `GET /api/metrics`, `POST/DELETE /api/insights`** | Brute-force attacker | Guessing `ADMIN_PASSWORD` to steal B2B lead PII (emails/phones/notes) or deface `/insights` | Fails closed if `ADMIN_PASSWORD` unset; constant-time comparison; trusts `CF-Access-Authenticated-User-Email` when Zero Trust is enabled; `15 failed attempts / 5 min` lockout (`429` + `Retry-After`); `X-Robots-Tag: noindex, nofollow` & `Cache-Control: no-store` | **1.** Shared single `ADMIN_PASSWORD` has no per-user attribution or 2FA unless Cloudflare Zero Trust Access is enabled. **2.** Failed-auth rate limit is per-isolate (not global across PoPs). **3.** `CF-Access-Authenticated-User-Email` relies on Cloudflare stripping spoofed headers (safe on Cloudflare Pages with Access enabled, never assume on raw proxies). |
| **`POST /api/insights` (`image` field)** | Malicious admin / XSS | Injecting `javascript:` or `data:` URI into CMS article images | `safeAssetUrl()` permits only root-relative `/...` (not `//`) or `https://...`; `safeText()` caps lengths; React escapes all rendered text (0 `dangerouslySetInnerHTML`) | No rich HTML/markdown sanitizer needed today because content renders as plain paragraphs — must add sanitizer if rich-text HTML is ever introduced. |
| **Browser Headers & XSS Surface** | External attacker | Clickjacking, MIME sniffing, mixed content, injected scripts | `public/_headers`: `Strict-Transport-Security`, `Content-Security-Policy` (`frame-ancestors 'none'`, `base-uri 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`. Static scan: `0` dangerous DOM sinks (`innerHTML`, `eval`, `new Function`, `document.write`) | CSP currently includes `script-src 'self' 'unsafe-inline'` and `style-src 'self' 'unsafe-inline'` (pragmatic for inline JSON-LD/Vite/Tailwind runtime styles, slightly weaker than nonce-based CSP). |
| **CSV Exports (`AdminDashboardPage.tsx`)** | Malicious lead input | **CSV Formula Injection** (attacker submits `=CMD|...` as Full Name/Org/Notes; opening CSV in Excel executes formula) | `escapeCsvCell()` prefixes leading `=`, `+`, `-`, `@`, `\t`, or `\r` with a single quote (`'`) before RFC-4180 double-quote escaping (`""`) in both `exportInquiriesCsv()` and `exportMetricsCsv()` | **Resolved** (verified 2026-12-28). |
| **Supply Chain (`package.json`)** | Compromised npm package | Malicious build/runtime code | `npm audit --omit=dev` = **`0 vulnerabilities`**; 194 unused packages removed | `esbuild`/`vite@8` optional peer mismatch requires `--legacy-peer-deps` on install (keep an eye on updates). |

---

## Priority Hardening Backlog (Post-v1 / Pre-Scale)
1. Enable **Cloudflare Zero Trust Access** on `/admin` (replaces shared passcode with email OTP/SSO + audit log).
2. Add **1 Cloudflare WAF edge rate-limit rule** on `/api/*` (shared globally across all PoPs).
3. Add **Cloudflare Turnstile** on `/contact` if bot spam appears after launch.
4. Check actual request byte length (not just `Content-Length` header) in `functions/api/*.ts`.
