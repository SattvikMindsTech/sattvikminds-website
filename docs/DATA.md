# DATA (Schemas, Storage & Trade-Offs)

Every persistent and in-memory data structure used by SattvikMinds, why it fits, and who reads vs. writes it.

---

## 1. Cloudflare D1 Database (`migrations/0001_admin_tables.sql`)

| Table | Key Columns & Indexes | Access Pattern & Expected Size | Writer -> Reader | Trade-Off |
| --- | --- | --- | --- | --- |
| **`inquiries`** | `id` (PK), `reference_id` (UNIQUE), `intent_label`, `full_name`, `role`, `organisation`, `email`, `phone`, `topic`, `notes`, `status` (`'New'` default), `admin_notes`, `created_at`, `updated_at`. Indexes: `idx_inquiries_created_at (DESC)`, `idx_inquiries_status`. | Low-volume writes (`POST /api/inquiries`), admin list reads (`LIMIT 500` ordered by `created_at DESC`), rare `PATCH` status/notes updates. Expected: tens to low thousands of rows/year. | Public form (`POST`) + Admin (`PATCH`) -> Admin CRM (`GET /api/inquiries`, `GET /api/metrics`) | `INSERT OR IGNORE` on `reference_id` makes duplicate retries idempotent, though a 6-char base36 timestamp suffix could collide under extreme same-millisecond bursts (low risk at B2B form volume). |
| **`insights`** | `id` (PK slug, max 96 chars), `category`, `read_time`, `title`, `excerpt`, `author`, `author_role`, `image`, `image_alt`, `key_takeaways_json`, `sections_json`, `published` (0/1), `created_at`, `updated_at`. Index: `idx_insights_published`. | Very low-volume admin writes (`ON CONFLICT(id) DO UPDATE`), public reads (`WHERE published = 1 LIMIT 100`), admin reads all (`LIMIT 100`). Expected: dozens to low hundreds of articles. | Admin CMS (`POST`/`DELETE`) -> Public `/insights` + Admin CMS (`GET`) | Storing `key_takeaways` and `sections` as JSON strings avoids extra join tables and keeps reads single-query, at the cost of no SQL-level querying inside article paragraphs. |
| **`analytics_events`** | `id` (PK), `event_type`, `path`, `label`, `session_id`, `device_type`, `referrer`, `value_num` (0–1800), `is_returning` (0/1), `created_at`. Indexes: `idx_analytics_created_at (DESC)`, `idx_analytics_event_type`, `idx_analytics_session`. | High-volume append-only writes (`POST /api/metrics`: `page_view`, up to 4 `scroll_depth`, `page_exit`, clicks, `module_view`, `insight_read`); admin reads bounded to `LIMIT 5000` per window. Expected: thousands to tens of thousands of rows/month. | Public visitors (`POST`) -> Admin Metrics (`GET /api/metrics`) | Flat event log captures exact session timelines flexibly with zero schema changes per widget; trade-off is in-Worker aggregation truncates past `5,000` events per selected date window (needs rollup table at scale). |

*(Note: 15 built-in evergreen articles live statically in `src/data/pagesData.ts::BLOG_ARTICLES`, not in D1.)*

---

## 2. Worker In-Memory State (`functions/api/_shared.ts`)

| Structure | Shape | Access Pattern & Size | Writer -> Reader | Trade-Off |
| --- | --- | --- | --- | --- |
| **`RATE_BUCKETS`** | `Map<string, number[]>` (key: scope + IP, value: epoch ms timestamps). Capped at `MAX_RATE_BUCKETS = 2000`; evicts expired entries (up to 250) or oldest key. | Checked & pushed on every rate-limited request (`POST /inquiries`, `POST /metrics`, failed admin auth). Bounded memory per Worker isolate. | `checkRateLimit()` | O(1) lookup, zero Redis/DO cost; **not shared across Cloudflare edge PoPs** and resets when an isolate recycles. |

---

## 3. Browser Storage (Client-Side)

| Storage Key | Store | Shape / Cap | Writer -> Reader | Purpose & Trade-Off |
| --- | --- | --- | --- | --- |
| `sattvik_inquiry_history_v1` | `localStorage` | `SavedInquiryItem[]` (inquiry receipts) | `inquiryHistory.ts` -> Contact page + Local Preview Admin | Lets users see their own receipt & powers local `/admin` CRM; lost if browser storage is cleared. |
| `sm_inquiry_meta_v1` | `localStorage` | `Record<referenceId, { status, adminNotes, updatedAt }>` | `adminClient.ts` (local mode only) | Stores CRM status/notes in Local Preview Mode without mutating base receipt records. |
| `sm_custom_insights_v1` | `localStorage` | `CustomInsightRecord[]` | `adminClient.ts` (local mode only) | Powers `/admin` Insights CMS previews on `localhost`. |
| `sm_local_metrics_v1` | `localStorage` | `LocalEventRecord[]` (**capped at 1,000** newest items) | `trackSiteEvent()` -> `buildLocalMetricsSummary()` | Gives instant `/admin` metrics on `localhost`; cap prevents quota exhaustion. |
| `sm_visitor_session_id_v1` | `sessionStorage` | `string` (`s-<base36>-<rand>`) | `getVisitorSession()` | Groups events into one tab session for Visitor Journeys; cleared when tab closes. |
| `sm_visitor_seen_v1` | `localStorage` | `string` (first session ID seen) | `getVisitorSession()` | Computes `isReturning` cookie-free; treats different browsers/incognito as new visitors. |
| `sm_admin_session_token_v1` | `sessionStorage` | `string` (entered passcode or `'local-preview'`) | `AdminDashboardPage.tsx` | Keeps admin unlocked for current browser tab only; cleared on tab close or Sign Out. |

---

## 4. In-Memory Navigation State (`src/App.tsx`)

- **`scrollByKeyRef`:** `Map<string, number>` mapping each `history.state.key` (`entry-0`, `entry-1`, ...) to exact `scrollY` for instant Back/Forward restoration.
- **`lastRouteScrollYRef`:** `Partial<Record<PageRoute, number>>` storing last scroll position per route (used for `restoreHomeScroll`).
- Trade-off: Unbounded only by single-tab SPA lifetime (typically dozens of entries), cleared automatically on full reload.
