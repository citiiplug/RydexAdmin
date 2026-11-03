import { serve, json, readBody, HttpError } from '../_shared/http.ts';
import { serviceClient } from '../_shared/auth.ts';
import { requireEmailConfiguration } from './email.ts';
import { readTicket } from './ticket.ts';
import { issueCode } from './issueCode.ts';
import { startSignup } from './start.ts';
import { verifySignup } from './verify.ts';

// Public signup endpoint. Admin/customer sessions are not required or returned.
// Supabase owns OTP verification; signed nonce-bound tickets guard the signup transaction.
serve(['POST'], async (req) => {
  if (Number(req.headers.get('content-length') || 0) > 8192) throw new HttpError(413, 'Registration request is too large.');
  const body = await readBody<Record<string, unknown>>(req);
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Invalid registration request.');
  const db = serviceClient();
  if (body.action === 'verify') return json({ data: await verifySignup(db, body) });
  requireEmailConfiguration();
  if (body.action === 'start') return json({ data: await startSignup(db, body) });
  if (body.action === 'resend') {
    const ticket = await readTicket(body.ticket);
    const { data: { user }, error } = await db.auth.admin.getUserById(ticket.id);
    if (error || !user || user.email !== ticket.email) throw new HttpError(400, 'Registration session not found. Restart registration.');
    if (user.user_metadata.website_signup_nonce !== ticket.nonce) throw new HttpError(400, 'A newer verification session exists. Restart registration with the same email.');
    return json({ data: await issueCode(db, user, 'magiclink') });
  }
  throw new HttpError(400, 'Unsupported registration action.');
});
