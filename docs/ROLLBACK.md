# ROLLBACK (Safety Net & Recovery)

Exact steps to undo a bad deploy, restore D1 data, or rotate compromised admin credentials.

---

## 1. Last Known Good Commits

| Commit | Date | Description | Verified Status |
| --- | --- | --- | --- |
| **`b0ed353`** | 2026-12-28 | `docs: add developer handover guide with gotchas, brand rules, and troubleshooting` (`main` HEAD at onboard) | Identical code to `5342c78`; docs only |
| **`0eaa017`** | 2026-12-28 | `docs: add complete start-to-finish codebase guide and architecture map in README` | Identical code to `5342c78`; docs only |
| **`5342c78`** | 2026-12-28 | `Initial production release: SattvikMinds website, Cloudflare D1 admin & analytics` | `tsc=0`, `build=0`, `npm audit=0`, 1,000-req load test `100% 200 OK`, Desktop+Mobile E2E QA `0` defects |

---

## 2. Fastest Rollback — Cloudflare Pages (1-Click, ~10 Seconds)

Use this immediately if a live deployment breaks after launch:
1. Open **Cloudflare Dashboard → Workers & Pages → `sattvikminds-web` → Deployments**.
2. Find the last healthy production deployment.
3. Click **`...` → Rollback to this deployment**.
4. Production traffic switches back instantly (no rebuild needed).

---

## 3. Git Rollback (Permanent Fix in Repo)

Always prefer `git revert` on `main` (preserves history safely — never force-push `main`):

```bash
# Undo the latest commit cleanly and redeploy via Cloudflare auto-build
git pull origin main
git revert HEAD --no-edit
git push origin main

# Or revert a specific commit hash
git revert <BAD_COMMIT_SHA> --no-edit
git push origin main
```

---

## 4. Database / D1 Backup & Recovery

**Before running any future migration (`0002_*.sql`+):**
```bash
npx wrangler d1 export sattvikminds-admin-db --remote --output=backup-$(date +%Y-%m-%d).sql
```
*(Store backups safely outside Git — never commit `.sql` backups containing lead PII!)*

**If a migration fails or corrupts data:**
- Cloudflare D1 supports **Time Travel** (point-in-time recovery up to 30 days on paid / 7 days on free — verify exact retention in Cloudflare dashboard):
  ```bash
  npx wrangler d1 time-travel info sattvikminds-admin-db
  npx wrangler d1 time-travel restore sattvikminds-admin-db --timestamp=<ISO_TIMESTAMP>
  ```
- Otherwise restore from the exported backup SQL file.
- **Note:** `migrations/0001_admin_tables.sql` uses `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`, so there is no destructive down-migration needed for v1; to roll back v1 cleanly, simply disable or unbind `DB` in Pages Settings → Bindings.

---

## 5. Feature Switch-Off Without Code Deploy

| Feature | How to Disable Instantly in Cloudflare Dashboard |
| --- | --- |
| **`/admin` & D1 API writes** | Remove/rename `DB` binding in **Pages → Settings → Functions → D1 database bindings** & redeploy (or enable Cloudflare Access block policy on `/admin*` & `/api/*`). Public site stays live; `/contact` continues via FormSubmit email. |
| **Compromised `ADMIN_PASSWORD`** | Rotate `ADMIN_PASSWORD` in **Pages → Settings → Variables & Secrets** → trigger redeploy. Old tokens immediately return `401`. |

---

## 6. Post-Rollback Verification Checklist

1. Confirm `https://sattvikminds.com/` returns `200` and hero + navigation work.
2. Refresh `/about` and `/specialties/anxiety` directly (verifies `_redirects` SPA fallback).
3. Check `public/_headers` response headers (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`).
4. Check `/admin` loads properly (or stays blocked as intended) and submit 1 smoke-test lead on `/contact` if form/API changed.
5. Record the incident and root cause in `docs/bugs/BUG-NNN.md` and `docs/HANDOVER.md`.
