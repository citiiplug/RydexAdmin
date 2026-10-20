import { serve, json, readBody, uuid, oneOf, text, pagination, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit, notifyUser } from '../_shared/auth.ts';
import { paystackEnabled, transferToBank } from '../_shared/paystack.ts';

serve(['GET', 'POST'], async (req) => {
  const ctx = await requireAdmin(req, ['finance_admin']);
  const { db } = ctx;

  if (req.method === 'GET') {
    const url = new URL(req.url);
    const { limit, offset } = pagination(url);
    const status = url.searchParams.get('status');
    let q = db.from('payouts').select('*, payout_accounts(bank_code, account_name, account_number, is_verified)', { count: 'exact' })
      .order('created_at', { ascending: false }).range(offset, offset + limit - 1);
    if (status) q = q.eq('status', status);
    const { data, count, error } = await q;
    if (error) throw new HttpError(400, error.message);
    // Never return full account numbers to the browser.
    for (const p of data ?? []) {
      const a = (p as any).payout_accounts;
      if (a?.account_number) a.account_number = `******${String(a.account_number).slice(-4)}`;
    }
    return json({ data, total: count, limit, offset });
  }

  const b = await readBody(req);
  const payoutId = uuid(b.payout_id, 'payout_id');
  const decision = oneOf(b.decision, ['approve', 'reject', 'mark_paid', 'mark_failed'] as const, 'decision');

  const { data: payout } = await db.from('payouts').select('*, payout_accounts(*)').eq('id', payoutId).maybeSingle();
  if (!payout) throw new HttpError(404, 'Payout not found');
  const now = new Date().toISOString();
  const set = (patch: Record<string, unknown>) => db.from('payouts').update({ ...patch, updated_at: now }).eq('id', payoutId);

  // Return reserved funds to the provider's wallet (request_withdrawal reserved them).
  const reverse = (reason: string) => db.from('wallet_entries').insert({
    user_id: payout.user_id, payout_id: payoutId, amount_minor: Number(payout.amount_minor),
    kind: 'payout_reversal', external_reference: reason,
  });

  switch (decision) {
    case 'approve': {
      if (payout.status !== 'pending') throw new HttpError(409, `Payout is ${payout.status}, not pending`);
      const acct = payout.payout_accounts;
      if (!acct?.is_verified) throw new HttpError(409, 'Payout account is not verified');
      if (!paystackEnabled()) {
        await set({ status: 'approved' });
        await audit(ctx, 'PAYOUT_APPROVED', 'payouts', payoutId, 'Approved (no gateway configured – settle manually then mark_paid)');
        return json({ data: { id: payoutId, status: 'approved', manual: true } });
      }
      await set({ status: 'processing' }); // reserve against double-approve
      try {
        const t = await transferToBank({
          name: acct.account_name, accountNumber: acct.account_number, bankCode: acct.bank_code,
          amountMinor: Number(payout.amount_minor), reference: payout.idempotency_key, reason: 'RYDEX provider payout',
        });
        await set({ gateway_reference: String(t?.transfer_code ?? '') });
        await audit(ctx, 'PAYOUT_APPROVED', 'payouts', payoutId, `Transfer initiated (${t?.status})`);
        return json({ data: { id: payoutId, status: 'processing' } });
      } catch (e) {
        await set({ status: 'failed', failure_reason: (e as Error).message });
        await reverse('gateway_failure');
        await audit(ctx, 'PAYOUT_APPROVED', 'payouts', payoutId, `Transfer failed: ${(e as Error).message}`, 'failed');
        throw new HttpError(502, `Gateway transfer failed: ${(e as Error).message}`);
      }
    }
    case 'reject': {
      if (payout.status !== 'pending') throw new HttpError(409, `Payout is ${payout.status}, not pending`);
      const reason = text(b.reason, 'reason', { max: 500 });
      await set({ status: 'rejected', failure_reason: reason });
      await reverse('rejected');
      await notifyUser(db, payout.user_id, 'payout', 'Withdrawal rejected', reason);
      await audit(ctx, 'PAYOUT_REJECTED', 'payouts', payoutId, `Rejected: ${reason}`);
      return json({ data: { id: payoutId, status: 'rejected' } });
    }
    case 'mark_paid': {
      if (!['approved', 'processing'].includes(payout.status)) throw new HttpError(409, `Payout is ${payout.status}`);
      await set({ status: 'paid', gateway_reference: text(b.gateway_reference, 'gateway_reference', { required: false, max: 200 }) || payout.gateway_reference });
      await notifyUser(db, payout.user_id, 'payout', 'Withdrawal paid', 'Your withdrawal has been paid out.');
      await audit(ctx, 'PAYOUT_PAID', 'payouts', payoutId, 'Marked as paid');
      return json({ data: { id: payoutId, status: 'paid' } });
    }
    case 'mark_failed': {
      if (!['approved', 'processing'].includes(payout.status)) throw new HttpError(409, `Payout is ${payout.status}`);
      const reason = text(b.reason, 'reason', { max: 500 });
      await set({ status: 'failed', failure_reason: reason });
      await reverse('failed');
      await audit(ctx, 'PAYOUT_FAILED', 'payouts', payoutId, `Marked failed: ${reason}`);
      return json({ data: { id: payoutId, status: 'failed' } });
    }
  }
});
