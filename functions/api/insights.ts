import {
  errorResponse,
  guardFailedAdminAuth,
  isAdminAuthorized,
  isBodyTooLarge,
  jsonResponse,
  safeAssetUrl,
  safeText,
  type PagesContext,
} from './_shared';

interface InsightRow {
  id: string;
  category: string;
  read_time: string;
  title: string;
  excerpt: string;
  author: string;
  author_role: string;
  image: string;
  image_alt: string;
  key_takeaways_json: string;
  sections_json: string;
  published: number;
  created_at: string;
  updated_at: string;
}

const ALLOWED_CATEGORIES = new Set([
  'Clinical Practice',
  'Global Research',
  'Clinic Setup',
  'Rehab & Recovery',
  'Workplace Care',
]);

function parseJsonArray<T>(raw: string, fallback: T[]): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export async function onRequestGet({ request, env }: PagesContext): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ ok: true, insights: [] });
  }

  const isAdmin = isAdminAuthorized(request, env);
  const query = isAdmin
    ? `SELECT * FROM insights ORDER BY updated_at DESC LIMIT 100`
    : `SELECT * FROM insights WHERE published = 1 ORDER BY updated_at DESC LIMIT 100`;

  try {
    const { results } = await env.DB.prepare(query).all<InsightRow>();
    const insights = results.map((row) => ({
      id: row.id,
      category: ALLOWED_CATEGORIES.has(row.category)
        ? row.category
        : 'Clinical Practice',
      readTime: row.read_time,
      date: 'Evergreen',
      title: row.title,
      excerpt: row.excerpt,
      author: row.author,
      authorRole: row.author_role,
      image: row.image,
      imageAlt: row.image_alt,
      keyTakeaways: parseJsonArray<string>(row.key_takeaways_json, []),
      sections: parseJsonArray<{ heading: string; paragraphs: string[] }>(
        row.sections_json,
        []
      ),
      published: row.published === 1,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    return jsonResponse({ ok: true, insights });
  } catch (err) {
    console.error('GET /api/insights failed:', err);
    return errorResponse('Failed to load insights.', 500);
  }
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  if (!env.DB) {
    return errorResponse('D1 database binding (DB) is not configured yet.', 503);
  }
  const authDenied = guardFailedAdminAuth(request, env, 'insights-post');
  if (authDenied) {
    return authDenied;
  }
  if (isBodyTooLarge(request, 65_536)) {
    return errorResponse('Insight payload too large.', 413);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  const title = safeText(body.title, 200);
  const excerpt = safeText(body.excerpt, 600);
  if (!title || !excerpt) {
    return errorResponse('Title and excerpt are required.', 400);
  }

  const rawSlug = safeText(body.id, 120) || title;
  const id = rawSlug
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);

  if (!id) {
    return errorResponse('Could not create a valid article slug.', 400);
  }

  const categoryRaw = safeText(body.category, 60);
  const category = ALLOWED_CATEGORIES.has(categoryRaw)
    ? categoryRaw
    : 'Clinical Practice';
  const readTime = safeText(body.readTime, 40) || '4 min read';
  const author = safeText(body.author, 100) || 'SattvikMinds Clinical Team';
  const authorRole =
    safeText(body.authorRole, 120) ||
    'Clinical Research & Implementation · New Delhi';
  const image = safeAssetUrl(
    body.image,
    '/src/assets/images/editorial_blogs_hero_1796983867979.jpg'
  );
  const imageAlt = safeText(body.imageAlt, 240) || title;
  const published = body.published === false ? 0 : 1;

  const keyTakeaways = Array.isArray(body.keyTakeaways)
    ? body.keyTakeaways.map((k) => safeText(k, 320)).filter(Boolean).slice(0, 6)
    : [];
  const sections = Array.isArray(body.sections)
    ? body.sections
        .map((s) => {
          const obj = (s ?? {}) as Record<string, unknown>;
          const heading = safeText(obj.heading, 180);
          const paragraphs = Array.isArray(obj.paragraphs)
            ? obj.paragraphs
                .map((p) => safeText(p, 2000))
                .filter(Boolean)
                .slice(0, 8)
            : [];
          return { heading, paragraphs };
        })
        .filter((s) => s.heading && s.paragraphs.length > 0)
        .slice(0, 8)
    : [];

  const now = new Date().toISOString();

  try {
    await env.DB.prepare(
      `INSERT INTO insights (
        id, category, read_time, title, excerpt, author, author_role, image, image_alt,
        key_takeaways_json, sections_json, published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        category = excluded.category,
        read_time = excluded.read_time,
        title = excluded.title,
        excerpt = excluded.excerpt,
        author = excluded.author,
        author_role = excluded.author_role,
        image = excluded.image,
        image_alt = excluded.image_alt,
        key_takeaways_json = excluded.key_takeaways_json,
        sections_json = excluded.sections_json,
        published = excluded.published,
        updated_at = excluded.updated_at`
    )
      .bind(
        id,
        category,
        readTime,
        title,
        excerpt,
        author,
        authorRole,
        image,
        imageAlt,
        JSON.stringify(keyTakeaways),
        JSON.stringify(sections),
        published,
        now,
        now
      )
      .run();

    return jsonResponse({ ok: true, id, updatedAt: now });
  } catch (err) {
    console.error('POST /api/insights failed:', err);
    return errorResponse('Failed to save insight.', 500);
  }
}

export async function onRequestDelete({ request, env }: PagesContext): Promise<Response> {
  if (!env.DB) {
    return errorResponse('D1 database binding (DB) is not configured yet.', 503);
  }
  const authDenied = guardFailedAdminAuth(request, env, 'insights-delete');
  if (authDenied) {
    return authDenied;
  }

  const url = new URL(request.url);
  const id = safeText(url.searchParams.get('id'), 120);
  if (!id) {
    return errorResponse('id query parameter is required.', 400);
  }

  try {
    await env.DB.prepare(`DELETE FROM insights WHERE id = ?`).bind(id).run();
    return jsonResponse({ ok: true, id });
  } catch (err) {
    console.error('DELETE /api/insights failed:', err);
    return errorResponse('Failed to delete insight.', 500);
  }
}
