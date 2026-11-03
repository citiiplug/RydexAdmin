import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { HttpError } from '../_shared/http.ts';
import { parseRegistration } from './validation.ts';
import { issueCode } from './issueCode.ts';

export async function startSignup(db: SupabaseClient, body: unknown) {
  const values = parseRegistration(body);
  const { data: profile, error: profileError } = await db.from('user_profiles').select('id').eq('email', values.email).limit(1).maybeSingle();
  if (profileError) throw new HttpError(500, 'Unable to check registration. Please retry.');
  if (profile) {
    const { data, error } = await db.auth.admin.getUserById(profile.id);
    if (error || !data.user) throw new HttpError(409, 'Unable to resume this account. Please contact support@rydex.ng.');
    // Resume only our own unfinished signup. Do not replace existing details or roles.
    return issueCode(db, data.user, 'magiclink');
  }
  const { data, error } = await db.auth.admin.generateLink({
    type: 'signup', email: values.email,
    password: `Rydex!${crypto.randomUUID()}`,
    options: { data: {
      registration_source: 'website_provider', user_type: 'provider',
      full_name: values.full_name, business_name: values.business_name,
      phone: values.phone, local_government_area: values.local_government_area,
      terms_accepted: true, terms_version: values.terms_version,
    } },
  });
  if (error || !data.user || !data.properties?.email_otp) {
    console.error('Provider signup account initialisation failed', error?.status);
    throw new HttpError(400, 'Unable to start registration. If this email already has an account, sign in in the RYDEX app or use another email.');
  }
  console.log('Pending website provider account initialised');
  return issueCode(db, data.user, 'signup', data.properties.email_otp);
}
