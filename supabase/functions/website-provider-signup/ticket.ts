import { HttpError } from '../_shared/http.ts';

export interface SignupTicket { id: string; email: string; type: 'signup' | 'magiclink'; nonce: string; expires: number }
const encoder = new TextEncoder();
const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function decode(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')), (character) => character.charCodeAt(0));
}
async function key() {
  const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!secret) throw new HttpError(500, 'Registration service is not configured.');
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
export async function signTicket(payload: SignupTicket): Promise<string> {
  const body = encode(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign('HMAC', await key(), encoder.encode(body));
  return `${body}.${encode(new Uint8Array(signature))}`;
}
export async function readTicket(value: unknown): Promise<SignupTicket> {
  if (typeof value !== 'string' || value.length > 2000) throw new HttpError(400, 'Invalid registration session. Restart registration.');
  const [body, signature, extra] = value.split('.');
  if (!body || !signature || extra) throw new HttpError(400, 'Invalid registration session. Restart registration.');
  let payload: SignupTicket;
  try {
    if (!await crypto.subtle.verify('HMAC', await key(), decode(signature), encoder.encode(body))) throw new Error('Invalid signature');
    payload = JSON.parse(new TextDecoder().decode(decode(body)));
  } catch { throw new HttpError(400, 'Invalid registration session. Restart registration.'); }
  if (!payload.id || !payload.email || !payload.nonce || !['signup', 'magiclink'].includes(payload.type) || !Number.isFinite(payload.expires)) throw new HttpError(400, 'Invalid registration session.');
  if (payload.expires < Date.now()) throw new HttpError(400, 'Your registration session has expired. Restart registration with the same email.');
  return payload;
}
