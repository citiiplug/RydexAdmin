import { serve, json, readBody, uuid, oneOf, text, pagination, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit, notifyUser } from '../_shared/auth.ts';

const STATUSES = ['pending', 'under_review', 'verified', 'rejected', 'requires_update'] as const;
const DECISIONS = ['start_review', 'approve', 'reject', 'request_update'] as const;

serve(['GET', 'POST'], async (req) => {
  const ctx = await requireAdmin(req, ['verification_admin', 'operations_admin']);

  if (req.method === 'GET') {
    const url = new URL(req.url);
    const { limit, offset } = pagination(url);
    const status = url.searchParams.get('status');
    let q = ctx.db.from('providers')
      .select('*, verification_documents(*)', { count: 'exact' })
      .order('created_at', { ascending: true })
      .range(offset, offset + limit - 1);
    if (status) q = q.eq('verification_status', oneOf(status, STATUSES, 'status'));
    const { data, count, error } = await q;
    if (error) throw new HttpError(400, error.message);
    return json({ data, total: count, limit, offset });
  }

  const b = await readBody(req);
  const providerId = uuid(b.provider_id, 'provider_id');
  const decision = oneOf(b.decision, DECISIONS, 'decision');
  const notes = text(b.notes, 'notes', { required: decision === 'reject' || decision === 'request_update' });

  const { data: provider } = await ctx.db.from('providers').select('id, business_name, verification_status').eq('id', providerId).maybeSingle();
  if (!provider) throw new HttpError(404, 'Provider not found');

  const now = new Date().toISOString();
  const map = {
    start_review:   { verification_status: 'under_review' },
    approve:        { verification_status: 'verified', is_verified: true, verified_at: now, verified_by: ctx.caller.id },
    reject:         { verification_status: 'rejected', is_verified: false, is_online: false },
    request_update: { verification_status: 'requires_update', is_verified: false },
  } as const;

  const { error } = await ctx.db.from('providers')
    .update({ ...map[decision], verification_notes: notes || null }).eq('id', providerId);
  if (error) throw new HttpError(400, error.message);

  // Mirror the decision onto pending documents.
  if (decision === 'approve' || decision === 'reject') {
    await ctx.db.from('verification_documents').update({
      status: decision === 'approve' ? 'approved' : 'rejected',
      reviewer_id: ctx.caller.id, review_notes: notes || null, reviewed_at: now,
    }).eq('provider_id', providerId).eq('status', 'pending');
  }

  const copy: Record<string, [string, string]> = {
    approve: ['Verification approved', 'Your provider account is verified. You can now accept jobs.'],
    reject: ['Verification rejected', `Your verification was rejected: ${notes}`],
    request_update: ['More information needed', `Please update your verification: ${notes}`],
  };
  if (copy[decision]) await notifyUser(ctx.db, providerId, 'verification', ...copy[decision]);

  await audit(ctx, `PROVIDER_${decision.toUpperCase()}`, 'providers', providerId,
    `${decision} for ${provider.business_name} (was ${provider.verification_status})${notes ? `: ${notes}` : ''}`);
  return json({ data: { provider_id: providerId, verification_status: map[decision].verification_status } });
});
