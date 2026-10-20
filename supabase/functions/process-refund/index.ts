import { serve, json, readBody, uuid, oneOf, text, positiveInt, pagination, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit, notifyUser } from '../_shared/auth.ts';
import { paystackEnabled, refundTransaction } from '../_shared/paystack.ts';

serve(['GET', 'POST'], async (req) => {
  const ctx = await requireAdmin(req, ['finance_admin']);
  const { db } = ctx;

  if (req.method === 'GET') {
    const url = new URL(req.url);
    const { limit, offset } = pagination(url);
    const status = url.searchParams.get('status');
    let q = db.from('refunds').select('*, payments(amount_minor, gateway_reference, customer_id)', { count: 'exact' })
      .order('created_at', { ascending: false }).range(offset, offset + limit - 1);
    if (status) q = q.eq('status', status);
    const { data, count, error } = await q;
    if (error) throw new HttpError(400, error.message);
    return json({ data, total: count, limit, offset });
  }

  const b = await readBody(req);
  const decision = oneOf(b.decision, ['approve', 'reject'] as const, 'decision');
  const notes = text(b.notes, 'notes', { required: decision === 'reject' });

  // Either act on an existing customer request, or create an admin-initiated one.
  let refund;
  if (b.refund_id) {
    const { data } = await db.from('refunds').select('*').eq('id', uuid(b.refund_id, 'refund_id')).maybeSingle();
    if (!data) throw new HttpError(404, 'Refund not found');
    refund = data;
  } else {
    const paymentId = uuid(b.payment_id, 'payment_id');
    const { data: pay } = await db.from('payments').select('id, request_id, amount_minor').eq('id', paymentId).maybeSingle();
    if (!pay) throw new HttpError(404, 'Payment not found');
    const amount = b.amount_minor === undefined ? Number(pay.amount_minor) : positiveInt(b.amount_minor, 'amount_minor');
    const { data, error } = await db.from('refunds').insert({
      payment_id: paymentId, request_id: pay.request_id, requested_by: ctx.caller.id,
      amount_minor: amount, reason: text(b.reason, 'reason', { max: 500 }),
    }).select('*').single();
    if (error) throw new HttpError(400, error.message);
    refund = data;
  }
  if (refund.status !== 'requested') throw new HttpError(409, `Refund is already ${refund.status}`);

  if (decision === 'reject') {
    await db.from('refunds').update({ status: 'rejected', reviewer_id: ctx.caller.id, review_notes: notes, updated_at: new Date().toISOString() }).eq('id', refund.id);
    await audit(ctx, 'REFUND_REJECTED', 'refunds', refund.id, `Rejected refund: ${notes}`);
    return json({ data: { id: refund.id, status: 'rejected' } });
  }

  const { data: pay } = await db.from('payments').select('*').eq('id', refund.payment_id).single();
  if (!pay.paid_at) throw new HttpError(409, 'Payment has not been paid');
  const { data: prior } = await db.from('refunds').select('amount_minor').eq('payment_id', pay.id).in('status', ['processing', 'processed']);
  const already = (prior ?? []).reduce((s, r) => s + Number(r.amount_minor), 0);
  if (already + Number(refund.amount_minor) > Number(pay.amount_minor)) {
    throw new HttpError(409, 'Refund total would exceed the payment amount');
  }

  // Reserve first (prevents double-processing), then call the gateway.
  await db.from('refunds').update({ status: 'processing', reviewer_id: ctx.caller.id, review_notes: notes || null, updated_at: new Date().toISOString() }).eq('id', refund.id);

  let status = 'processed', gatewayRef: string | null = null, failure: string | null = null;
  if (paystackEnabled() && pay.gateway_reference) {
    try {
      const r = await refundTransaction(pay.gateway_reference, Number(refund.amount_minor), refund.reason ?? 'Admin refund');
      gatewayRef = String(r?.id ?? '');
      status = 'processing'; // final state is set by the refund.processed webhook
    } catch (e) {
      status = 'failed'; failure = (e as Error).message;
    }
  } else {
    status = 'processing'; // no gateway configured: needs manual settlement, then webhook/manual update
  }

  await db.from('refunds').update({ status, gateway_reference: gatewayRef, failure_reason: failure, updated_at: new Date().toISOString() }).eq('id', refund.id);
  if (status !== 'failed') {
    const full = Number(refund.amount_minor) + already >= Number(pay.amount_minor);
    await db.from('payments').update({ status: full ? 'refunded' : 'partial_refund' }).eq('id', pay.id);
    await notifyUser(db, pay.customer_id, 'refund', 'Refund approved', 'Your refund has been approved and is being processed.', pay.request_id ?? undefined);
  }
  await audit(ctx, 'REFUND_APPROVED', 'refunds', refund.id, `Approved refund of ${refund.amount_minor} minor units → ${status}`, status === 'failed' ? 'failed' : 'success');
  if (status === 'failed') throw new HttpError(502, `Gateway refund failed: ${failure}`);
  return json({ data: { id: refund.id, status } });
});
