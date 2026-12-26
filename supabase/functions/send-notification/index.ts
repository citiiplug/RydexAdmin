import { serve, json, readBody, uuid, oneOf, text, HttpError } from '../_shared/http.ts';
import { requireAdmin, audit } from '../_shared/auth.ts';

const EXPO_URL = 'https://exp.host/--/api/v2/push/send';

serve(['POST'], async (req) => {
  const ctx = await requireAdmin(req, ['content_admin', 'support_admin']);
  const { db } = ctx;
  const b = await readBody(req);

  const audience = oneOf(b.audience, ['user', 'all_customers', 'all_providers'] as const, 'audience');
  const category = oneOf(b.category ?? 'service', ['service', 'chat', 'marketing'] as const, 'category');
  const title = text(b.title, 'title', { max: 120 });
  const body = text(b.body, 'body', { max: 500 });
  const push = b.push !== false;

  // 1. Resolve recipients
  let ids: string[] = [];
  if (audience === 'user') {
    if (!Array.isArray(b.user_ids) || !b.user_ids.length || b.user_ids.length > 500) {
      throw new HttpError(400, 'user_ids must be an array of 1–500 UUIDs');
    }
    ids = b.user_ids.map((u: unknown) => uuid(u, 'user_ids[]'));
  } else {
    const source = audience === 'all_customers' ? 'customer_profiles' : 'providers';
    const col = 'id';
    const all: string[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from(source).select(col).range(from, from + 999);
      if (error) throw new HttpError(400, error.message);
      all.push(...(data ?? []).map((r: any) => r.id));
      if (!data || data.length < 1000) break;
    }
    ids = all;
  }

  // 2. Honour opt-outs (marketing/chat/service toggles in user_settings)
  const flag = { service: 'service_notifications', chat: 'chat_notifications', marketing: 'marketing_notifications' }[category];
  const optedOut = new Set<string>();
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await db.from('user_settings').select('user_id').in('user_id', ids.slice(i, i + 200)).eq(flag, false);
    (data ?? []).forEach((r: any) => optedOut.add(r.user_id));
  }
  // Transactional "service" messages to an explicit user always go through.
  const recipients = category === 'service' && audience === 'user' ? ids : ids.filter((i) => !optedOut.has(i));

  // 3. In-app notifications
  for (let i = 0; i < recipients.length; i += 500) {
    const rows = recipients.slice(i, i + 500).map((user_id) => ({
      user_id, type: category, title, body, request_id: b.request_id ? uuid(b.request_id, 'request_id') : null,
    }));
    const { error } = await db.from('notifications').insert(rows);
    if (error) throw new HttpError(400, error.message);
  }

  // 4. Expo push
  let pushSent = 0;
  if (push && recipients.length) {
    const tokens: string[] = [];
    for (let i = 0; i < recipients.length; i += 200) {
      const { data } = await db.from('device_tokens').select('expo_push_token').in('user_id', recipients.slice(i, i + 200));
      (data ?? []).forEach((r: any) => r.expo_push_token && tokens.push(r.expo_push_token));
    }
    for (let i = 0; i < tokens.length; i += 100) {
      const res = await fetch(EXPO_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(tokens.slice(i, i + 100).map((to) => ({ to, title, body, sound: 'default' }))),
      });
      if (res.ok) {
        const out = await res.json().catch(() => ({ data: [] }));
        pushSent += (out.data ?? []).filter((t: any) => t.status === 'ok').length;
      }
    }
  }

  const { data: bc } = await db.from('broadcasts').insert({
    audience, category, title, body, recipients: recipients.length, push_sent: pushSent, sent_by: ctx.caller.id,
  }).select('id').single();
  await audit(ctx, 'SEND_NOTIFICATION', 'broadcasts', bc?.id ?? null, `${audience}/${category}: "${title}" → ${recipients.length} recipients, ${pushSent} pushes`);
  return json({ data: { broadcast_id: bc?.id, recipients: recipients.length, skipped_opt_out: ids.length - recipients.length, push_sent: pushSent } });
});
