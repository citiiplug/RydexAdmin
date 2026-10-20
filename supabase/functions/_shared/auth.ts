import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { HttpError } from './http.ts';

export type AdminRole =
  | 'super_admin' | 'operations_admin' | 'verification_admin' | 'finance_admin'
  | 'support_admin' | 'content_admin' | 'analytics_admin';

export interface Ctx {
  db: SupabaseClient; // service-role client (bypasses RLS) — only use after requireAdmin()
  caller: { id: string; name: string; email: string; role: AdminRole };
  ip: string | null;
}

export function serviceClient(): SupabaseClient {
  return createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
    auth: { persistSession: false },
  });
}

/**
 * Verifies the bearer token belongs to an ACTIVE admin whose role is allowed.
 * super_admin is always allowed. An empty `roles` list means any active admin.
 */
export async function requireAdmin(req: Request, roles: AdminRole[] = []): Promise<Ctx> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new HttpError(401, 'Unauthorized');

  const db = serviceClient();
  const { data: { user }, error } = await db.auth.getUser(token);
  if (error || !user) throw new HttpError(401, 'Unauthorized');

  const { data: admin } = await db
    .from('admin_users').select('id, name, email, role, is_active').eq('id', user.id).maybeSingle();
  if (!admin || !admin.is_active) throw new HttpError(403, 'Forbidden: active admin account required');
  if (roles.length && admin.role !== 'super_admin' && !roles.includes(admin.role)) {
    throw new HttpError(403, `Forbidden: requires one of ${['super_admin', ...roles].join(', ')}`);
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;
  return { db, caller: admin as Ctx['caller'], ip };
}

export async function audit(
  ctx: Ctx, action: string, entity: string, entityId: string | null, details: string,
  outcome: 'success' | 'failed' | 'pending' = 'success',
) {
  const { error } = await ctx.db.from('audit_logs').insert({
    admin_id: ctx.caller.id,
    admin_name: ctx.caller.name,
    admin_role: ctx.caller.role,
    action, entity, entity_id: entityId, details,
    ip_address: ctx.ip, outcome,
  });
  if (error) console.error('audit insert failed:', error.message);
}

/** In-app notification row (push is handled by send-notification). */
export async function notifyUser(
  db: SupabaseClient, userId: string, type: string, title: string, body: string, requestId?: string,
) {
  const { error } = await db.from('notifications').insert({
    user_id: userId, type, title, body, request_id: requestId ?? null,
  });
  if (error) console.error('notify failed:', error.message);
}
