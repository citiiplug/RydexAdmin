import { serve, json, readBody, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit } from '../_shared/auth.ts';

// Whitelist of editable settings with validation.
const RULES: Record<string, (v: unknown) => boolean> = {
  commission_rate_percent: (v) => typeof v === 'number' && v >= 0 && v <= 100,
  towing_commission_rate_percent: (v) => typeof v === 'number' && v >= 0 && v <= 100,
  diagnosis_fee_minor: (v) => Number.isInteger(v) && (v as number) >= 0,
  auto_approve_refund_below_minor: (v) => Number.isInteger(v) && (v as number) >= 0,
  currency: (v) => typeof v === 'string' && /^[A-Z]{3}$/.test(v),
};

serve(['GET', 'PUT'], async (req) => {
  const ctx = await requireAdmin(req); // any active admin may read
  const { db } = ctx;

  if (req.method === 'GET') {
    const { data, error } = await db.from('platform_settings').select('key, value, description, updated_at');
    if (error) throw new HttpError(400, error.message);
    return json({ data: Object.fromEntries((data ?? []).map((r) => [r.key, r.value])), meta: data });
  }

  if (!['super_admin', 'finance_admin'].includes(ctx.caller.role)) {
    throw new HttpError(403, 'Forbidden: requires super_admin or finance_admin');
  }
  const b = await readBody(req);
  const settings = b.settings;
  if (!settings || typeof settings !== 'object' || !Object.keys(settings).length) {
    throw new HttpError(400, 'settings must be a non-empty object');
  }
  for (const [k, v] of Object.entries(settings)) {
    if (!RULES[k]) throw new HttpError(400, `Unknown setting: ${k}`);
    if (!RULES[k](v)) throw new HttpError(400, `Invalid value for ${k}`);
  }

  const { data: before } = await db.from('platform_settings').select('key, value').in('key', Object.keys(settings));
  const rows = Object.entries(settings).map(([key, value]) => ({
    key, value, updated_by: ctx.caller.id, updated_at: new Date().toISOString(),
  }));
  const { error } = await db.from('platform_settings').upsert(rows);
  if (error) throw new HttpError(400, error.message);

  const diff = Object.entries(settings).map(([k, v]) => {
    const old = before?.find((r) => r.key === k)?.value;
    return `${k}: ${JSON.stringify(old)} → ${JSON.stringify(v)}`;
  }).join('; ');
  await audit(ctx, 'UPDATE_SETTINGS', 'platform_settings', null, diff);
  return json({ data: settings });
});
