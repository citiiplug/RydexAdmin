// Gateway assumption: Paystack (NGN, bank_code/account_number payout accounts).
// All calls degrade gracefully when PAYSTACK_SECRET_KEY is not set.
const BASE = 'https://api.paystack.co';

export const paystackEnabled = () => !!Deno.env.get('PAYSTACK_SECRET_KEY');

async function call(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.status === false) throw new Error(data.message ?? `Paystack ${path} failed (${res.status})`);
  return data.data;
}

export const refundTransaction = (transaction: string, amountMinor: number, note: string) =>
  call('/refund', { transaction, amount: amountMinor, merchant_note: note });

export async function transferToBank(opts: {
  name: string; accountNumber: string; bankCode: string; amountMinor: number; reference: string; reason: string;
}) {
  const recipient = await call('/transferrecipient', {
    type: 'nuban', name: opts.name, account_number: opts.accountNumber, bank_code: opts.bankCode, currency: 'NGN',
  });
  return call('/transfer', {
    source: 'balance', amount: opts.amountMinor, recipient: recipient.recipient_code,
    reference: opts.reference, reason: opts.reason,
  });
}

export async function verifySignature(rawBody: string, signature: string | null): Promise<boolean> {
  const secret = Deno.env.get('PAYSTACK_SECRET_KEY');
  if (!secret || !signature) return false;
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('');
  // constant-time compare
  if (hex.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

export async function sha256Hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
