import { HttpError } from '../_shared/http.ts';

export function requireEmailConfiguration() {
  if (!Deno.env.get('BREVO_API_KEY') || !Deno.env.get('BREVO_SENDER_EMAIL')) throw new HttpError(503, 'Provider registration email is not configured. Please contact support@rydex.ng.');
}
export async function sendSignupCode(email: string, code: string): Promise<boolean> {
  requireEmailConfiguration();
  if (!/^\d{6,10}$/.test(code)) throw new HttpError(500, 'Unable to generate a verification code.');
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': Deno.env.get('BREVO_API_KEY')!, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { email: Deno.env.get('BREVO_SENDER_EMAIL'), name: Deno.env.get('BREVO_PROVIDER_SENDER_NAME') || Deno.env.get('BREVO_SENDER_NAME') || 'RYDEX' },
        to: [{ email }], subject: 'Verify your RYDEX provider account',
        textContent: `Your RYDEX provider verification code is ${code}. Enter this code on the RYDEX website to verify your email and set your app password. This code expires according to your account email verification settings; only the latest code works. Do not share it. If you did not request this registration, ignore this email.`,
        htmlContent: `<h1>Verify your RYDEX provider account</h1><p>Enter this code on the RYDEX website:</p><p style="font-size:32px;font-weight:bold;letter-spacing:6px">${code}</p><p>After verification, you can set your app password. Provider approval is a separate step.</p><p>Only the latest code works. Do not share it. If you did not request this registration, ignore this email.</p>`,
      }), signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) { console.error('Brevo provider signup email failed', response.status); return false; }
    console.log('Provider signup verification email accepted for delivery');
    return true;
  } catch { console.error('Brevo provider signup email network failure'); return false; }
}
