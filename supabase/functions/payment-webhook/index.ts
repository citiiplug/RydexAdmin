import { corsHeaders } from '../_shared/cors.ts';
import { json } from '../_shared/http.ts';
import { serviceClient } from '../_shared/auth.ts';
import { sha256Hex, verifySignature } from '../_shared/paystack.ts';

// Public endpoint (verify_jwt = false in config.toml) – authenticity is proven by the HMAC signature.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const raw = await req.text();
  if (!(await verifySignature(raw, req.headers.get('x-paystack-signature')))) {
    return json({ error: 'Invalid signature' }, 401);
  }

  let event: any;
  try { event = JSON.parse(raw); } catch { return json({ error: 'Invalid JSON' }, 400); }

  const db = serviceClient();
  // Idempotency: gateways retry; ignore events we have already stored.
  const hash = await sha256Hex(raw);
  const { error: dupe } = await db.from('payment_webhook_events').insert({
    event_hash: hash, gateway: 'paystack', event_type: event.event, payload: event,
  });
  if (dupe) return json({ received: true, duplicate: true });

  const d = event.data ?? {};
  const now = new Date().toISOString();
  try {
    switch (event.event) {
      case 'charge.success':
        await db.from('payments').update({ status: 'held', paid_at: now, updated_at: now })
          .eq('gateway_reference', d.reference).eq('status', 'pending');
        break;
      case 'charge.failed':
        await db.from('payments').update({ status: 'failed', updated_at: now })
          .eq('gateway_reference', d.reference).eq('status', 'pending');
        break;
      case 'transfer.success':
        await db.from('payouts').update({ status: 'paid', updated_at: now }).eq('idempotency_key', d.reference);
        break;
      case 'transfer.failed':
      case 'transfer.reversed': {
        const { data: p } = await db.from('payouts').update({ status: 'failed', failure_reason: d.reason ?? event.event, updated_at: now })
          .eq('idempotency_key', d.reference).in('status', ['processing', 'approved']).select('id, user_id, amount_minor').maybeSingle();
        if (p) { // give the money back to the provider wallet
          await db.from('wallet_entries').insert({
            user_id: p.user_id, payout_id: p.id, amount_minor: Number(p.amount_minor),
            kind: 'payout_reversal', external_reference: event.event,
          });
        }
        break;
      }
      case 'refund.processed':
        await db.from('refunds').update({ status: 'processed', updated_at: now }).eq('gateway_reference', String(d.id));
        break;
      case 'refund.failed':
        await db.from('refunds').update({ status: 'failed', failure_reason: 'gateway refund failed', updated_at: now }).eq('gateway_reference', String(d.id));
        break;
    }
  } catch (e) {
    console.error('webhook handling failed:', e);
    // Remove the dedupe marker so the gateway's retry is processed.
    await db.from('payment_webhook_events').delete().eq('event_hash', hash);
    return json({ error: 'Processing failed' }, 500);
  }
  return json({ received: true });
});
