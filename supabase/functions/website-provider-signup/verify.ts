import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { HttpError } from '../_shared/http.ts';
import { readTicket } from './ticket.ts';
import { assertPendingWebsiteUser } from './issueCode.ts';
import { parseVerification } from './validation.ts';

export async function verifySignup(db: SupabaseClient, body: Record<string, unknown>) {
  const values = parseVerification(body);
  const ticket = await readTicket(body.ticket);
  const { data: { user }, error: lookupError } = await db.auth.admin.getUserById(ticket.id);
  if (lookupError || !user || user.email !== ticket.email) throw new HttpError(400, 'Registration session not found. Restart registration.');
  assertPendingWebsiteUser(user);
  if (user.user_metadata.website_signup_nonce !== ticket.nonce) throw new HttpError(400, 'A newer code was requested. Use the latest email and registration session.');
  const attempts = Number(user.user_metadata.website_signup_attempts || 0);
  if (attempts >= 5) throw new HttpError(429, 'Too many verification attempts. Request a new code and try again.');
  const { error: attemptError } = await db.auth.admin.updateUserById(user.id, { user_metadata: { website_signup_attempts: attempts + 1 } });
  if (attemptError) throw new HttpError(500, 'Unable to verify registration. Please retry.');
  // Server-only, ephemeral auth client: the admin browser session is never replaced.
  const auth = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await auth.auth.verifyOtp({ email: ticket.email, token: values.code, type: ticket.type });
  if (error || data.user?.id !== ticket.id) throw new HttpError(400, 'The verification code is incorrect or expired. Check the latest email or request a new code.');
  // Password and completion metadata are set only after Supabase proves email ownership.
  const { error: passwordError } = await auth.auth.updateUser({ password: values.password, data: { website_signup_completed: true, website_signup_nonce: null } });
  if (passwordError) {
    await auth.auth.signOut({ scope: 'local' });
    throw new HttpError(400, `Password could not be set: ${passwordError.message}. Request another code to retry.`);
  }
  const { error: profileError } = await db.from('user_profiles').update({ is_email_verified: true, email_verified_at: new Date().toISOString() }).eq('id', user.id);
  if (profileError) console.error('Provider auth email verified, profile flag sync failed', profileError.code);
  const { error: signoutError } = await auth.auth.signOut({ scope: 'local' });
  if (signoutError) console.error('Provider verification session cleanup failed', signoutError.status);
  console.log('Website provider email verified and app password set');
  return { email: ticket.email, business_name: String(user.user_metadata.business_name || ''), local_government_area: String(user.user_metadata.local_government_area || '') };
}
