// Rydex Admin: Operations Webhook Edge Function
// Supports:
//   POST /operations-webhook -> receives live dispatch, telemetry, status transitions, and emergency alerts
//   from provider apps, customer apps, or partner gateways.

import { corsHeaders } from '../_shared/cors.ts';
import { json, HttpError, uuid, oneOf } from '../_shared/http.ts';
import { serviceClient } from '../_shared/auth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const eventType = body.event || body.event_type;
  if (!eventType) {
    return json({ error: 'Missing event field (e.g. provider.location, request.status_update, emergency.alert)' }, 400);
  }

  const db = serviceClient();
  const now = new Date().toISOString();
  const d = body.data || body.payload || {};

  try {
    switch (eventType) {
      // ─────────────────────────────────────────────────────────────
      // 1. Provider GPS Location Telemetry
      // ─────────────────────────────────────────────────────────────
      case 'provider.location':
      case 'provider.location_update': {
        const providerId = uuid(d.provider_id, 'provider_id');
        const lat = Number(d.latitude ?? d.lat);
        const lng = Number(d.longitude ?? d.lng);

        if (isNaN(lat) || isNaN(lng)) {
          throw new HttpError(400, 'Valid latitude and longitude required');
        }

        const { error: pErr } = await db
          .from('providers')
          .update({
            current_lat: lat,
            current_lng: lng,
            location_updated_at: now,
            is_online: d.is_online !== false,
          })
          .eq('id', providerId);

        if (pErr) throw new HttpError(400, pErr.message);

        return json({
          success: true,
          event: 'provider.location_updated',
          provider_id: providerId,
          lat,
          lng,
          timestamp: now,
        });
      }

      // ─────────────────────────────────────────────────────────────
      // 2. Request Status Transition (en_route, arrived, in_progress, completed)
      // ─────────────────────────────────────────────────────────────
      case 'request.status_update':
      case 'job.status_update': {
        const requestId = uuid(d.request_id, 'request_id');
        const nextStatus = oneOf(
          d.status,
          [
            'new',
            'matching',
            'searching',
            'provider_found',
            'accepted',
            'en_route',
            'arrived',
            'diagnosing',
            'awaiting_approval',
            'in_progress',
            'completed',
            'service-completed',
            'cancelled',
            'disputed',
          ] as const,
          'status'
        );

        const { data: sr, error: srErr } = await db
          .from('service_requests')
          .select('id, status, customer_id, provider_id, provider_name')
          .eq('id', requestId)
          .maybeSingle();

        if (srErr) throw new HttpError(400, srErr.message);
        if (!sr) throw new HttpError(404, 'Service request not found');

        const patch: Record<string, any> = {
          status: nextStatus,
          updated_at: now,
        };

        if (nextStatus === 'accepted' && !sr.accepted_at) patch.accepted_at = now;
        if ((nextStatus === 'completed' || nextStatus === 'service-completed') && !sr.completed_at) {
          patch.completed_at = now;
          if (d.completion_notes) patch.completion_notes = d.completion_notes;
        }
        if (nextStatus === 'cancelled' && !sr.cancelled_at) {
          patch.cancelled_at = now;
          if (d.cancel_reason) patch.cancel_reason = d.cancel_reason;
        }

        if (d.provider_id && !sr.provider_id) {
          patch.provider_id = d.provider_id;
          if (d.provider_name) patch.provider_name = d.provider_name;
        }

        const { error: updErr } = await db.from('service_requests').update(patch).eq('id', requestId);
        if (updErr) throw new HttpError(400, updErr.message);

        // Record timeline event in request_events
        await db.from('request_events').insert({
          request_id: requestId,
          actor_id: d.actor_id || sr.provider_id || null,
          event_type: d.event_type || `status_${nextStatus}`,
          previous_status: sr.status,
          status: nextStatus,
          created_at: now,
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

      // ─────────────────────────────────────────────────────────────
      // 3. Emergency SOS Alert
      // ─────────────────────────────────────────────────────────────
      case 'emergency.alert':
      case 'request.emergency': {
        const requestId = uuid(d.request_id, 'request_id');
        const note = d.note || 'Emergency SOS triggered from mobile client';

        await db
          .from('service_requests')
          .update({
            service_type: 'emergency',
            updated_at: now,
          })
          .eq('id', requestId);

        await db.from('request_events').insert({
          request_id: requestId,
          actor_id: d.actor_id || null,
          event_type: 'emergency_sos',
          status: 'emergency',
          created_at: now,
        });

        // Insert notification
        await db.from('notifications').insert({
          user_id: d.customer_id || d.actor_id,
          type: 'service',
          title: '🚨 Emergency SOS Dispatched',
          body: `Emergency support notified for request ${requestId}: ${note}`,
          request_id: requestId,
          created_at: now,
        });

        return json({
          success: true,
          event: 'emergency.alert_broadcasted',
          request_id: requestId,
          timestamp: now,
        });
      }

      default:
        return json({
          received: true,
          warning: `Unknown event type: ${eventType}`,
          timestamp: now,
        });
    }
  } catch (err: any) {
    if (err instanceof HttpError) {
      return json({ error: err.message, details: err.details }, err.status);
    }
    console.error('operations-webhook processing error:', err);
    return json({ error: 'Internal server error while processing webhook' }, 500);
  }
});
