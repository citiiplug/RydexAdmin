// Rydex Admin: Provider Verification Edge Function
// Supports:
//   GET  /provider-verification        -> list providers in verification queue with attached documents, applicant profile & stats
//   POST /provider-verification        -> decide on provider verification (start_review, approve, reject, request_update)
//                                         or decide on individual document (approve, reject)

import { serve, json, readBody, uuid, oneOf, text, pagination, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit, notifyUser } from '../_shared/auth.ts';

const STATUSES = ['pending', 'under_review', 'verified', 'rejected', 'requires_update', 'suspended'] as const;
const DECISIONS = ['start_review', 'approve', 'reject', 'request_update'] as const;

serve(['GET', 'POST'], async (req) => {
  const ctx = await requireAdmin(req, ['verification_admin', 'operations_admin']);

  // ─────────────────────────────────────────────────────────────
  // 1. GET: List Verification Queue
  // ─────────────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const url = new URL(req.url);
    const { limit, offset } = pagination(url);
    const statusParam = url.searchParams.get('status')?.trim();
    const search = url.searchParams.get('search')?.trim();

    let q = ctx.db
      .from('providers')
      .select('*, verification_documents(*)', { count: 'exact' });

    if (statusParam && statusParam !== 'all') {
      if (statusParam === 'under_review') {
        q = q.eq('verification_status', 'under_review');
      } else if (statusParam === 'pending') {
        q = q.eq('verification_status', 'pending');
      } else if (statusParam === 'verified') {
        q = q.eq('verification_status', 'verified');
      } else if (statusParam === 'rejected') {
        q = q.eq('verification_status', 'rejected');
      } else if (statusParam === 'requires_update') {
        q = q.eq('verification_status', 'requires_update');
      } else if (statusParam === 'suspended') {
        q = q.or('is_active.eq.false,suspended_reason.not.is.null');
      } else {
        q = q.eq('verification_status', statusParam);
      }
    }

    if (search) {
      q = q.or(`business_name.ilike.%${search}%,business_phone.ilike.%${search}%,bio.ilike.%${search}%`);
    }

    q = q.order('created_at', { ascending: true }).range(offset, offset + limit - 1);
    const { data: providerRows, count, error: qErr } = await q;
    if (qErr) throw new HttpError(400, qErr.message);

    // Headline counts across each verification status bucket
    const [
      { count: pendingCount },
      { count: underReviewCount },
      { count: verifiedCount },
      { count: rejectedCount },
      { count: requiresUpdateCount },
      { count: suspendedCount },
      { count: totalCount },
    ] = await Promise.all([
      ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('verification_status', 'pending'),
      ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('verification_status', 'under_review'),
      ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('verification_status', 'verified'),
      ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('verification_status', 'rejected'),
      ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('verification_status', 'requires_update'),
      ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('is_active', false),
      ctx.db.from('providers').select('id', { count: 'exact', head: true }),
    ]);

    const stats = {
      pending: pendingCount ?? 0,
      under_review: underReviewCount ?? 0,
      verified: verifiedCount ?? 0,
      rejected: rejectedCount ?? 0,
      requires_update: requiresUpdateCount ?? 0,
      suspended: suspendedCount ?? 0,
      total: totalCount ?? 0,
    };

    const validRows = providerRows || [];
    const providerIds = validRows.map((p) => p.id).filter(Boolean);

    // Enrich with user profile (personal contact details)
    const userProfileMap = new Map<string, any>();
    if (providerIds.length > 0) {
      const { data: profiles } = await ctx.db
        .from('user_profiles')
        .select('id, name, email, phone, avatar_url')
        .in('id', providerIds);

      for (const u of profiles || []) {
        userProfileMap.set(u.id, u);
      }
    }

    const formatted = validRows.map((p) => {
      const u = userProfileMap.get(p.id);
      const docs = p.verification_documents || [];

      return {
        ...p,
        applicant_name: u?.name || p.business_name || 'Provider Applicant',
        applicant_email: u?.email || '',
        applicant_phone: u?.phone || p.business_phone || 'N/A',
        avatar_url: u?.avatar_url || p.avatar_url || null,
        verification_documents: docs.map((d: any) => ({
          id: d.id,
          provider_id: d.provider_id,
          doc_type: d.doc_type,
          storage_path: d.storage_path,
          status: d.status,
          reviewer_id: d.reviewer_id,
          review_notes: d.review_notes,
          expires_at: d.expires_at,
          created_at: d.created_at,
          reviewed_at: d.reviewed_at,
        })),
      };
    });

    return json({
      data: formatted,
      stats,
      total: count ?? formatted.length,
      limit,
      offset,
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 2. POST: Verification Decisions
  // ─────────────────────────────────────────────────────────────
  const b = await readBody(req);
  const now = new Date().toISOString();

  // Sub-case A: Single Document Decision
  if (b.document_id) {
    const docId = uuid(b.document_id, 'document_id');
    const docDecision = oneOf(b.decision, ['approve', 'reject'] as const, 'decision');
    const docNotes = text(b.notes, 'notes', { required: docDecision === 'reject' });

    const { data: doc, error: dErr } = await ctx.db
      .from('verification_documents')
      .select('id, provider_id, doc_type, status')
      .eq('id', docId)
      .maybeSingle();

    if (dErr) throw new HttpError(400, dErr.message);
    if (!doc) throw new HttpError(404, 'Document not found');

    const nextDocStatus = docDecision === 'approve' ? 'approved' : 'rejected';
    const { error: updErr } = await ctx.db
      .from('verification_documents')
      .update({
        status: nextDocStatus,
        reviewer_id: ctx.caller.id,
        review_notes: docNotes || null,
        reviewed_at: now,
      })
      .eq('id', docId);

    if (updErr) throw new HttpError(400, updErr.message);

    await audit(
      ctx,
      `DOC_${docDecision.toUpperCase()}`,
      'verification_documents',
      docId,
      `Document ${doc.doc_type} was ${nextDocStatus} by admin${docNotes ? `: ${docNotes}` : ''}`
    );

    return json({
      data: {
        document_id: docId,
        status: nextDocStatus,
        reviewer_id: ctx.caller.id,
        reviewed_at: now,
      },
    });
  }

  // Sub-case B: Provider Application Decision (approve, reject, request_update, start_review)
  const providerId = uuid(b.provider_id, 'provider_id');
  const decision = oneOf(b.decision, DECISIONS, 'decision');
  const notes = text(b.notes, 'notes', { required: decision === 'reject' || decision === 'request_update' });

  const { data: provider } = await ctx.db
    .from('providers')
    .select('id, business_name, verification_status')
    .eq('id', providerId)
    .maybeSingle();

  if (!provider) throw new HttpError(404, 'Provider not found');

  const map = {
    start_review: { verification_status: 'under_review' },
    approve: { verification_status: 'verified', is_verified: true, verified_at: now, verified_by: ctx.caller.id },
    reject: { verification_status: 'rejected', is_verified: false, is_online: false },
    request_update: { verification_status: 'requires_update', is_verified: false },
  } as const;

  const { error } = await ctx.db
    .from('providers')
    .update({ ...map[decision], verification_notes: notes || null })
    .eq('id', providerId);

  if (error) throw new HttpError(400, error.message);

  // Mirror the decision onto pending documents
  if (decision === 'approve' || decision === 'reject') {
    await ctx.db
      .from('verification_documents')
      .update({
        status: decision === 'approve' ? 'approved' : 'rejected',
        reviewer_id: ctx.caller.id,
        review_notes: notes || null,
        reviewed_at: now,
      })
      .eq('provider_id', providerId)
      .eq('status', 'pending');
  }

  const copy: Record<string, [string, string]> = {
    approve: ['Verification approved', 'Your provider account is verified. You can now accept roadside jobs.'],
    reject: ['Verification rejected', `Your verification was rejected: ${notes}`],
    request_update: ['More information needed', `Please update your verification documents: ${notes}`],
  };

  if (copy[decision]) {
    await notifyUser(ctx.db, providerId, 'verification', copy[decision][0], copy[decision][1]);
  }

  await audit(
    ctx,
    `PROVIDER_${decision.toUpperCase()}`,
    'providers',
    providerId,
    `${decision} for ${provider.business_name} (was ${provider.verification_status})${notes ? `: ${notes}` : ''}`
  );

  return json({
    data: {
      provider_id: providerId,
      verification_status: map[decision].verification_status,
      is_verified: decision === 'approve',
      notes,
    },
  });
});
