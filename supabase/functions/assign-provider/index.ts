import { serve, json, readBody, uuid, oneOf, text, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit, notifyUser } from '../_shared/auth.ts';

const TERMINAL = ['completed', 'cancelled', 'closed'];

serve(['POST'], async (req) => {
  const ctx = await requireAdmin(req, ['operations_admin']);
  const { db } = ctx;
  const b = await readBody(req);
  const requestId = uuid(b.request_id, 'request_id');
  const action = oneOf(b.action, ['assign', 'reassign', 'cancel'] as const, 'action');

  const { data: sr } = await db.from('service_requests').select('id, status, customer_id, provider_id').eq('id', requestId).maybeSingle();
  if (!sr) throw new HttpError(404, 'Request not found');
  if (TERMINAL.includes(sr.status)) throw new HttpError(409, `Request is already ${sr.status}`);

  const now = new Date().toISOString();
  let patch: Record<string, unknown>;
  let eventType: string;

  if (action === 'cancel') {
    const reason = text(b.reason, 'reason', { max: 500 });
    patch = { status: 'cancelled', cancel_reason: reason, cancelled_at: now };
    eventType = 'admin_cancelled';
    await notifyUser(db, sr.customer_id, 'service', 'Request cancelled', reason, requestId);
    if (sr.provider_id) await notifyUser(db, sr.provider_id, 'service', 'Job cancelled', reason, requestId);
  } else {
    if (action === 'assign' && sr.provider_id) throw new HttpError(409, 'Already assigned – use reassign');
    if (action === 'reassign' && !sr.provider_id) throw new HttpError(409, 'No provider assigned – use assign');
    const providerId = uuid(b.provider_id, 'provider_id');
    if (providerId === sr.provider_id) throw new HttpError(400, 'Provider is already assigned');
    const { data: p } = await db.from('providers').select('id, business_name, is_verified, is_active').eq('id', providerId).maybeSingle();
    if (!p) throw new HttpError(404, 'Provider not found');
    if (!p.is_verified || !p.is_active) throw new HttpError(409, 'Provider must be verified and active');
    patch = { provider_id: p.id, provider_name: p.business_name, status: 'accepted', accepted_at: now, assigned_by: ctx.caller.id };
    eventType = action === 'assign' ? 'admin_assigned' : 'admin_reassigned';
    await notifyUser(db, p.id, 'service', 'New job assigned', 'An admin has assigned you a job.', requestId);
    await notifyUser(db, sr.customer_id, 'service', 'Provider assigned', `${p.business_name} will handle your request.`, requestId);
    if (action === 'reassign' && sr.provider_id) await notifyUser(db, sr.provider_id, 'service', 'Job reassigned', 'This job was reassigned by an admin.', requestId);
  }

  const { error } = await db.from('service_requests').update(patch).eq('id', requestId);
  if (error) throw new HttpError(400, error.message);
  await db.from('request_events').insert({
    request_id: requestId, actor_id: ctx.caller.id, event_type: eventType,
    previous_status: sr.status, status: patch.status,
  });
  await audit(ctx, eventType.toUpperCase(), 'service_requests', requestId, `${action}: ${sr.status} → ${patch.status}`);
  return json({ data: { request_id: requestId, status: patch.status, provider_id: patch.provider_id ?? sr.provider_id } });
});
