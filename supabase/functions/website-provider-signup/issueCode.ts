import type { SupabaseClient, User } from 'https://esm.sh/@supabase/supabase-js@2';
import { HttpError } from '../_shared/http.ts';
import { signTicket } from './ticket.ts';
import { sendSignupCode } from './email.ts';

export function assertPendingWebsiteUser(user: User) {
  if (user.user_metadata.registration_source !== 'website_provider' || user.user_metadata.user_type !== 'provider' || user.user_metadata.website_signup_completed === true) throw new HttpError(409, 'An account already exists for this email. Sign in in the RYDEX app or use another email.');
}
export function checkCooldown(user: User) {
  const remaining = 60000 - (Date.now() - Number(user.user_metadata.website_otp_sent_at || 0));
  if (remaining > 0) throw new HttpError(429, `Please wait ${Math.ceil(remaining / 1000)} seconds before requesting another code.`);
}
export async function issueCode(db: SupabaseClient, user: User, type: 'signup' | 'magiclink', existingCode?: string) {
  assertPendingWebsiteUser(user);
  checkCooldown(user);
  const nonce = crypto.randomUUID();
  const sentAt = Date.now();
  const { error: stateError } = await db.auth.admin.updateUserById(user.id, { user_metadata: { website_signup_nonce: nonce, website_otp_sent_at: sentAt, website_signup_attempts: 0 } });
  if (stateError) throw new HttpError(500, 'Unable to initialise email verification. Please retry.');
  let code = existingCode;
  if (!code) {
    const { data, error } = await db.auth.admin.generateLink({ type: 'magiclink', email: user.email! });
    if (error || !data.properties?.email_otp || data.user?.id !== user.id) throw new HttpError(500, 'Unable to generate a verification code. Please retry after one minute.');
    code = data.properties.email_otp;
  }
  const ticket = await signTicket({ id: user.id, email: user.email!, nonce, type, expires: sentAt + 3600000 });
  const delivered = await sendSignupCode(user.email!, code);
  return { ticket, email: user.email!, resend_at: sentAt + 60000, ...(delivered ? {} : { delivery_warning: 'Your registration is pending, but the email could not be delivered. Wait one minute, then resend the code. Contact support@rydex.ng if delivery still fails.' }) };
}
