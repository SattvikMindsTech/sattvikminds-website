import {
  checkRateLimit,
  errorResponse,
  getClientIp,
  guardFailedAdminAuth,
  isBodyTooLarge,
  jsonResponse,
  safeText,
  type PagesContext,
} from './_shared';

const ALLOWED_STATUSES = new Set([
  'New',
  'Demo Scheduled',
  'Follow-up',
  'Closed',
]);

interface InquiryRow {
  reference_id: string;
  intent_label: string;
  full_name: string;
  role: string;
  organisation: string;
  email: string;
  phone: string;
  topic: string;
  notes: string;
  status: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export async function onRequestGet({ request, env }: PagesContext): Promise<Response> {
  if (!env.DB) {
    return errorResponse('D1 database binding (DB) is not configured yet.', 503);
  }
  const authDenied = guardFailedAdminAuth(request, env, 'inquiries-get');
  if (authDenied) {
    return authDenied;
  }

  try {
    const { results } = await env.DB.prepare(
      `SELECT reference_id, intent_label, full_name, role, organisation, email, phone, topic, notes, status, admin_notes, created_at, updated_at
       FROM inquiries
       ORDER BY created_at DESC
       LIMIT 500`
    ).all<InquiryRow>();

    const inquiries = results.map((row) => ({
      referenceId: row.reference_id,
      intentLabel: row.intent_label,
      fullName: row.full_name,
      role: row.role,
      organisation: row.organisation,
      email: row.email,
      phone: row.phone,
      topic: row.topic,
      notes: row.notes,
      status: ALLOWED_STATUSES.has(row.status) ? row.status : 'New',
      adminNotes: row.admin_notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    return jsonResponse({ ok: true, inquiries });
  } catch (err) {
    console.error('GET /api/inquiries failed:', err);
    return errorResponse('Failed to load inquiries.', 500);
  }
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  if (!env.DB) {
    return errorResponse('D1 database binding (DB) is not configured yet.', 503);
  }
  if (isBodyTooLarge(request, 16_384)) {
    return errorResponse('Request payload too large.', 413);
  }
  const rl = checkRateLimit(`inquiries-post:${getClientIp(request)}`, 10, 60_000);
  if (rl.limited) {
    return errorResponse('Too many inquiries submitted. Please wait a minute.', 429, {
      'Retry-After': String(rl.retryAfterSec),
    });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  // Silently ignore bot submissions
  if (safeText(body._honey, 100).length > 0) {
    return jsonResponse({ ok: true, referenceId: 'SM-BOT' });
  }

  const fullName = safeText(body.fullName, 160);
  const email = safeText(body.email, 200);
  const phone = safeText(body.phone, 60);
  const role = safeText(body.role, 120);
  const organisation = safeText(body.organisation, 200);
  const intentLabel = safeText(body.intentLabel, 100) || 'Book a VR demo';
  const topic = safeText(body.topic, 240) || intentLabel;
  const notes = safeText(body.notes, 2000);
  const referenceId =
    safeText(body.referenceId, 40) ||
    `SM-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  if (!fullName || !email || !phone || !role || !organisation) {
    return errorResponse('Missing required inquiry fields.', 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return errorResponse('Invalid email address.', 400);
  }

  const now = new Date().toISOString();

  try {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO inquiries (
        reference_id, intent_label, full_name, role, organisation, email, phone, topic, notes, status, admin_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, ?)`
    )
      .bind(
        referenceId,
        intentLabel,
        fullName,
        role,
        organisation,
        email,
        phone,
        topic,
        notes,
        now,
        now
      )
      .run();

    return jsonResponse({ ok: true, referenceId }, 201);
  } catch (err) {
    console.error('POST /api/inquiries failed:', err);
    return errorResponse('Failed to save inquiry.', 500);
  }
}

export async function onRequestPatch({ request, env }: PagesContext): Promise<Response> {
  if (!env.DB) {
    return errorResponse('D1 database binding (DB) is not configured yet.', 503);
  }
  const authDenied = guardFailedAdminAuth(request, env, 'inquiries-patch');
  if (authDenied) {
    return authDenied;
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  const referenceId = safeText(body.referenceId, 40);
  if (!referenceId) {
    return errorResponse('referenceId is required.', 400);
  }

  const statusRaw = safeText(body.status, 40);
  const status = statusRaw && ALLOWED_STATUSES.has(statusRaw) ? statusRaw : null;
  const hasAdminNotes = typeof body.adminNotes === 'string';
  const adminNotes = hasAdminNotes ? safeText(body.adminNotes, 2000) : null;
  const now = new Date().toISOString();

  try {
    if (status && adminNotes !== null) {
      await env.DB.prepare(
        `UPDATE inquiries SET status = ?, admin_notes = ?, updated_at = ? WHERE reference_id = ?`
      )
        .bind(status, adminNotes, now, referenceId)
        .run();
    } else if (status) {
      await env.DB.prepare(
        `UPDATE inquiries SET status = ?, updated_at = ? WHERE reference_id = ?`
      )
        .bind(status, now, referenceId)
        .run();
    } else if (adminNotes !== null) {
      await env.DB.prepare(
        `UPDATE inquiries SET admin_notes = ?, updated_at = ? WHERE reference_id = ?`
      )
        .bind(adminNotes, now, referenceId)
        .run();
    } else {
      return errorResponse('Nothing to update.', 400);
    }

    return jsonResponse({ ok: true, referenceId, updatedAt: now });
  } catch (err) {
    console.error('PATCH /api/inquiries failed:', err);
    return errorResponse('Failed to update inquiry.', 500);
  }
}
