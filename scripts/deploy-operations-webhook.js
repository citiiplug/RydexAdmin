// Deploy script for operations-webhook Edge Function
import process from 'node:process';

const token = process.env.SUPABASE_ACCESS_TOKEN || 'sbp_fce8dfc8475b931c85a9f4e9c3ccd59717946979';
const project = process.env.SUPABASE_PROJECT_ID || 'axdzpemhvtnshjivczeu';

const functionCode = `
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function uuid(v, name) {
  if (typeof v !== 'string' || !UUID_RE.test(v)) throw new HttpError(400, name + ' must be a valid UUID');
  return v;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  const restHeaders = {
    'apikey': serviceKey,
    'Authorization': 'Bearer ' + serviceKey,
    'Content-Type': 'application/json',
  };

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const eventType = body.event || body.event_type;
  if (!eventType) {
    return json({ error: 'Missing event field' }, 400);
  }

  const now = new Date().toISOString();
  const d = body.data || body.payload || {};

  try {
    switch (eventType) {
      case 'provider.location':
      case 'provider.location_update': {
        const providerId = uuid(d.provider_id, 'provider_id');
        const lat = Number(d.latitude ?? d.lat);
        const lng = Number(d.longitude ?? d.lng);

        if (isNaN(lat) || isNaN(lng)) throw new HttpError(400, 'Valid coordinates required');

        await fetch(supabaseUrl + '/rest/v1/providers?id=eq.' + providerId, {
          method: 'PATCH',
          headers: restHeaders,
          body: JSON.stringify({
            current_lat: lat,
            current_lng: lng,
            location_updated_at: now,
            is_online: d.is_online !== false,
          }),
        });

        return json({
          success: true,
          event: 'provider.location_updated',
          provider_id: providerId,
          lat,
          lng,
          timestamp: now,
        });
      }

      case 'request.status_update':
      case 'job.status_update': {
        const requestId = uuid(d.request_id, 'request_id');
        const nextStatus = d.status;

        const getRes = await fetch(supabaseUrl + '/rest/v1/service_requests?id=eq.' + requestId + '&select=*', { headers: restHeaders });
        const srList = await getRes.json();
        if (!Array.isArray(srList) || srList.length === 0) throw new HttpError(404, 'Service request not found');
        const sr = srList[0];

        const patch = { status: nextStatus, updated_at: now };
        if (nextStatus === 'accepted' && !sr.accepted_at) patch.accepted_at = now;
        if ((nextStatus === 'completed' || nextStatus === 'service-completed') && !sr.completed_at) {
          patch.completed_at = now;
          if (d.completion_notes) patch.completion_notes = d.completion_notes;
        }
        if (nextStatus === 'cancelled' && !sr.cancelled_at) {
          patch.cancelled_at = now;
          if (d.cancel_reason) patch.cancel_reason = d.cancel_reason;
        }

        await fetch(supabaseUrl + '/rest/v1/service_requests?id=eq.' + requestId, {
          method: 'PATCH',
          headers: restHeaders,
          body: JSON.stringify(patch),
        });

        await fetch(supabaseUrl + '/rest/v1/request_events', {
          method: 'POST',
          headers: restHeaders,
          body: JSON.stringify({
            request_id: requestId,
            actor_id: d.actor_id || sr.provider_id || null,
            event_type: d.event_type || ('status_' + nextStatus),
            previous_status: sr.status,
            status: nextStatus,
            created_at: now,
          }),
        });

        return json({
          success: true,
          event: 'request.status_updated',
          request_id: requestId,
          previous_status: sr.status,
          status: nextStatus,
          timestamp: now,
        });
      }

      case 'emergency.alert':
      case 'request.emergency': {
        const requestId = uuid(d.request_id, 'request_id');
        await fetch(supabaseUrl + '/rest/v1/service_requests?id=eq.' + requestId, {
          method: 'PATCH',
          headers: restHeaders,
          body: JSON.stringify({ service_type: 'emergency', updated_at: now }),
        });

        await fetch(supabaseUrl + '/rest/v1/request_events', {
          method: 'POST',
          headers: restHeaders,
          body: JSON.stringify({
            request_id: requestId,
            actor_id: d.actor_id || null,
            event_type: 'emergency_sos',
            status: 'emergency',
            created_at: now,
          }),
        });

        return json({
          success: true,
          event: 'emergency.alert_broadcasted',
          request_id: requestId,
          timestamp: now,
        });
      }

      default:
        return json({ received: true, warning: 'Unknown event type: ' + eventType, timestamp: now });
    }
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status);
    console.error('operations webhook error:', err);
    return json({ error: 'Internal server error' }, 500);
  }
});
`;

async function deploy() {
  console.log('🚀 Deploying operations-webhook Edge Function to Supabase project:', project);

  const checkRes = await fetch(`https://api.supabase.com/v1/projects/${project}/functions/operations-webhook`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });

  const method = checkRes.status === 404 ? 'POST' : 'PATCH';
  const url = method === 'POST'
    ? `https://api.supabase.com/v1/projects/${project}/functions`
    : `https://api.supabase.com/v1/projects/${project}/functions/operations-webhook`;

  const payload = method === 'POST'
    ? { slug: 'operations-webhook', name: 'operations-webhook', body: functionCode, verify_jwt: false }
    : { body: functionCode, verify_jwt: false };

  const res = await fetch(url, {
    method,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error('❌ Failed to deploy operations-webhook function:', data);
    process.exit(1);
  }
  console.log('✅ Successfully deployed operations-webhook function version:', data.version, 'Status:', data.status);
}

deploy().catch(console.error);
