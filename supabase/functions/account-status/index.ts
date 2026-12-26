import { serve, json, readBody, uuid, oneOf, text, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit, notifyUser } from '../_shared/auth.ts';

serve(['POST'], async (req) => {
  const ctx = await requireAdmin(req, ['verification_admin', 'support_admin', 'operations_admin']);
  const b = await readBody(req);
  const target = oneOf(b.target, ['customer', 'provider'] as const, 'target');
  const action = oneOf(b.action, ['suspend', 'reactivate', 'flag'] as const, 'action');
  const id = uuid(b.id, 'id');
  const reason = text(b.reason, 'reason', { required: action !== 'reactivate' });

  if (id === ctx.caller.id) throw new HttpError(400, 'You cannot change your own account status');
  const { data: isAdmin } = await ctx.db.from('admin_users').select('id').eq('id', id).maybeSingle();
  if (isAdmin) throw new HttpError(400, 'Admin accounts are managed via admin-users');

  const now = new Date().toISOString();
  if (target === 'customer') {
    const status = action === 'suspend' ? 'suspended' : action === 'flag' ? 'flagged' : 'active';
    const { data, error } = await ctx.db.from('user_profiles')
      .update({ status, status_reason: reason || null, status_changed_at: now }).eq('id', id).select('id').maybeSingle();
    if (error) throw new HttpError(400, error.message);
    if (!data) throw new HttpError(404, 'Customer not found');
  } else {
    const patch = action === 'suspend'
      ? { is_active: false, is_online: false, suspended_reason: reason }
      : action === 'reactivate'
        ? { is_active: true, suspended_reason: null }
        : { suspended_reason: `FLAGGED: ${reason}` };
    const { data, error } = await ctx.db.from('providers').update(patch).eq('id', id).select('id').maybeSingle();
    if (error) throw new HttpError(400, error.message);
    if (!data) throw new HttpError(404, 'Provider not found');
  }

  // Suspension also blocks sign-in so live sessions can't be refreshed.
  if (action !== 'flag') {
    const { error: authError } = await ctx.db.auth.admin.updateUserById(id, {
      ban_duration: action === 'suspend' ? '876000h' : 'none',
    });
    if (authError) throw new HttpError(502, `Account status updated, but sign-in access was not updated: ${authError.message}`);
  }
  if (action === 'suspend') await notifyUser(ctx.db, id, 'account', 'Account suspended', reason);
  if (action === 'reactivate') await notifyUser(ctx.db, id, 'account', 'Account reactivated', 'Your account has been reactivated.');

  await audit(ctx, `${target.toUpperCase()}_${action.toUpperCase()}`, target === 'customer' ? 'user_profiles' : 'providers', id,
    `${action} ${target}${reason ? `: ${reason}` : ''}`);
  return json({ data: { id, target, action } });
});
