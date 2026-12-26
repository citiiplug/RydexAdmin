import { serve, json, readBody, uuid, oneOf, text, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit } from '../_shared/auth.ts';

const ROLES = [
  'super_admin', 'operations_admin', 'verification_admin', 'finance_admin',
  'support_admin', 'content_admin', 'analytics_admin',
] as const;
const ACTIONS = ['update_role', 'set_active', 'send_reset', 'delete'] as const;

serve(['POST'], async (req) => {
  const ctx = await requireAdmin(req, []); // super_admin only (empty list + non-super fails below)
  if (ctx.caller.role !== 'super_admin') throw new HttpError(403, 'Forbidden: Super Admin access required');

  const b = await readBody(req);
  const action = oneOf(b.action, ACTIONS, 'action');
  const id = uuid(b.id, 'id');

  const { data: target } = await ctx.db.from('admin_users').select('*').eq('id', id).maybeSingle();
  if (!target) throw new HttpError(404, 'Admin not found');

  // Never leave the platform without an active super admin.
  const removesSuper = async () => {
    if (target.role !== 'super_admin' || !target.is_active) return false;
    const { count } = await ctx.db.from('admin_users').select('id', { count: 'exact', head: true })
      .eq('role', 'super_admin').eq('is_active', true);
    return (count ?? 0) <= 1;
  };

  switch (action) {
    case 'update_role': {
      const role = oneOf(b.role, ROLES, 'role');
      if (id === ctx.caller.id) throw new HttpError(400, 'You cannot change your own role');
      if (role !== 'super_admin' && (await removesSuper())) throw new HttpError(409, 'Cannot demote the last super admin');
      const { error } = await ctx.db.from('admin_users').update({ role }).eq('id', id);
      if (error) throw new HttpError(400, error.message);
      await audit(ctx, 'UPDATE_ADMIN_ROLE', 'admin_users', id, `Changed role of ${target.name} (${target.email}) from ${target.role} to ${role}`);
      return json({ data: { id, role } });
    }
    case 'set_active': {
      if (typeof b.is_active !== 'boolean') throw new HttpError(400, 'is_active must be a boolean');
      if (id === ctx.caller.id) throw new HttpError(400, 'You cannot deactivate your own account');
      if (!b.is_active && (await removesSuper())) throw new HttpError(409, 'Cannot deactivate the last super admin');
      const { error } = await ctx.db.from('admin_users').update({ is_active: b.is_active }).eq('id', id);
      if (error) throw new HttpError(400, error.message);
      // Also block/unblock sign-in at the auth layer so existing tokens can't be refreshed.
      await ctx.db.auth.admin.updateUserById(id, { ban_duration: b.is_active ? 'none' : '876000h' });
      await audit(ctx, b.is_active ? 'ACTIVATE_ADMIN' : 'DEACTIVATE_ADMIN', 'admin_users', id, `${b.is_active ? 'Activated' : 'Deactivated'} admin account: ${target.name}`);
      return json({ data: { id, is_active: b.is_active } });
    }
    case 'send_reset': {
      const redirectTo = text(b.redirect_to, 'redirect_to', { required: false, max: 500 }) || undefined;
      const { error } = await ctx.db.auth.resetPasswordForEmail(target.email, { redirectTo });
      if (error) throw new HttpError(400, error.message);
      await audit(ctx, 'ADMIN_PASSWORD_RESET', 'admin_users', id, `Password reset email sent to ${target.email}`);
      return json({ data: { id, sent: true } });
    }
    case 'delete': {
      if (id === ctx.caller.id) throw new HttpError(400, 'You cannot delete your own account');
      if (await removesSuper()) throw new HttpError(409, 'Cannot delete the last super admin');
      await audit(ctx, 'DELETE_ADMIN', 'admin_users', id, `Deleted admin account: ${target.name} (${target.email})`);
      const { error: e1 } = await ctx.db.from('admin_users').delete().eq('id', id);
      if (e1) throw new HttpError(400, e1.message);
      await ctx.db.auth.admin.deleteUser(id);
      return json({ data: { id, deleted: true } });
    }
  }
});
