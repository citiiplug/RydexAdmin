import { supabase } from '@/lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface OperationsFeedEvent {
  id: string;
  source: 'webhook' | 'request_event' | 'telemetry' | 'system';
  eventType: string;
  title: string;
  description: string;
  timestamp: string;
  requestId?: string;
  providerId?: string;
  metadata?: Record<string, any>;
  severity?: 'normal' | 'success' | 'warning' | 'urgent';
}

export interface LiveMapPosition {
  top: string;
  left: string;
}

export interface RequestLocation {
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
  receivedAt: string;
}

/**
 * Normalizes latitude and longitude to a percentage coordinate for the Lagos operations map.
 * Lagos bounds: Lat ~6.40 to ~6.68, Lng ~3.20 to ~3.65
 */
export function calculateMapPosition(lat?: number, lng?: number, fallbackIndex = 0): LiveMapPosition {
  if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
    // Lagos boundary bounding box
    const minLat = 6.40;
    const maxLat = 6.68;
    const minLng = 3.20;
    const maxLng = 3.65;

    // Invert lat for top percentage (higher lat is further North / higher up)
    const topPct = Math.max(5, Math.min(92, 100 - ((lat - minLat) / (maxLat - minLat)) * 100));
    const leftPct = Math.max(5, Math.min(92, ((lng - minLng) / (maxLng - minLng)) * 100));

    return {
      top: `${Math.round(topPct)}%`,
      left: `${Math.round(leftPct)}%`,
    };
  }

  // Pre-calculated diverse distribution across Lagos landmarks
  const fallbackSpots = [
    { top: '35%', left: '52%' }, // Victoria Island
    { top: '55%', left: '64%' }, // Lekki Phase 1
    { top: '25%', left: '38%' }, // Ikeja / Maryland
    { top: '48%', left: '72%' }, // Ajah / Chevron
    { top: '65%', left: '28%' }, // Surulere / Yaba
    { top: '18%', left: '45%' }, // Magodo / Alausa
    { top: '78%', left: '50%' }, // Ikoyi
    { top: '42%', left: '20%' }, // Festac / Mile 2
  ];

  return fallbackSpots[fallbackIndex % fallbackSpots.length];
}

/**
 * Fetch recent webhook events from payment_webhook_events
 */
export async function getRecentWebhookEvents(limit = 20): Promise<OperationsFeedEvent[]> {
  try {
    const { data, error } = await supabase
      .from('payment_webhook_events')
      .select('*')
      .order('received_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];

    return data.map((e: any) => ({
      id: e.event_hash || `wh-${Math.random()}`,
      source: 'webhook',
      eventType: e.event_type || 'webhook.event',
      title: `Webhook: ${e.event_type || 'Gateway Event'}`,
      description: e.payload?.data?.reference
        ? `Ref: ${e.payload.data.reference} — Amount: ₦${((e.payload.data.amount || 0) / 100).toLocaleString()}`
        : `Gateway: ${e.gateway} payload processed`,
      timestamp: e.received_at,
      metadata: e.payload,
      severity: e.event_type?.includes('failed') ? 'warning' : 'success',
    }));
  } catch (err) {
    console.warn('Failed to fetch recent webhook events:', err);
    return [];
  }
}

/**
 * Fetch recent operations events from request_events
 */
export async function getRecentRequestEvents(limit = 20): Promise<OperationsFeedEvent[]> {
  try {
    const { data, error } = await supabase
      .from('request_events')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];

    return data.map((e: any) => ({
      id: e.id,
      source: 'request_event',
      eventType: e.event_type || 'status_update',
      title: `Job ${e.status ? e.status.replace(/_/g, ' ') : 'Event'}`,
      description: `Request ${e.request_id ? `${e.request_id.slice(0, 8)}...` : 'update'}: ${
        e.previous_status ? `${e.previous_status} → ${e.status}` : `status set to ${e.status}`
      }`,
      timestamp: e.created_at,
      requestId: e.request_id,
      severity: e.event_type === 'emergency_sos' ? 'urgent' : e.status === 'completed' ? 'success' : 'normal',
    }));
  } catch (err) {
    console.warn('Failed to fetch recent request events:', err);
    return [];
  }
}

/**
 * Subscribe to live Supabase Realtime changes across service requests, providers, request events, and webhooks
 */
export function subscribeToLiveOperations(callbacks: {
  onRequestChange?: (payload: any) => void;
  onProviderChange?: (payload: any) => void;
  onRequestEvent?: (payload: any) => void;
  onWebhookEvent?: (payload: any) => void;
  onStatusChange?: (status: string) => void;
}): RealtimeChannel {
  const channel = supabase.channel('live-operations-command-center');

  // 1. Service Requests changes (INSERT, UPDATE)
  channel.on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'service_requests' },
    (payload) => {
      callbacks.onRequestChange?.(payload);
    }
  );

  // 2. Providers table updates (location, online status)
  channel.on(
    'postgres_changes',
    { event: 'UPDATE', schema: 'public', table: 'providers' },
    (payload) => {
      callbacks.onProviderChange?.(payload);
    }
  );

  // 3. Request timeline events (status transitions, assignments, cancellations)
  channel.on(
    'postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'request_events' },
    (payload) => {
      callbacks.onRequestEvent?.(payload);
    }
  );

  // 4. Payment gateway webhook events
  channel.on(
    'postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'payment_webhook_events' },
    (payload) => {
      callbacks.onWebhookEvent?.(payload);
    }
  );

  channel.subscribe((status) => {
    callbacks.onStatusChange?.(status);
  });

  return channel;
}

export function subscribeToRequestLocations(
  requestIds: string[],
  onLocation: (requestId: string, location: RequestLocation) => void
): () => void {
  const channels = requestIds.map((requestId) =>
    supabase
      .channel(`tracking:${requestId}`)
      .on('broadcast', { event: 'location_update' }, (message) => {
        const payload = (message as { payload?: Record<string, unknown> }).payload ?? message;
        const latitude = Number(payload.latitude);
        const longitude = Number(payload.longitude);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

        onLocation(requestId, {
          latitude,
          longitude,
          heading: typeof payload.heading === 'number' ? payload.heading : undefined,
          speed: typeof payload.speed === 'number' ? payload.speed : undefined,
          receivedAt: new Date().toISOString(),
        });
      })
      .subscribe()
  );

  return () => {
    channels.forEach((channel) => void supabase.removeChannel(channel));
  };
}

/**
 * Trigger an operations webhook (e.g. status transition, location ping, or emergency alert)
 */
export async function triggerOperationsWebhook(payload: {
  event: 'provider.location' | 'request.status_update' | 'emergency.alert';
  data: Record<string, any>;
}): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('operations-webhook', {
      method: 'POST',
      body: payload,
    });

    if (error) {
      return { success: false, error: error.message || 'Webhook invocation failed' };
    }
    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error triggering operations webhook' };
  }
}

/**
 * Simulate or trigger a payment webhook directly (e.g. Paystack charge.success)
 */
export async function simulatePaymentWebhook(
  event: string,
  data: Record<string, any>
): Promise<{ success: boolean; error?: string }> {
  try {
    // Insert into payment_webhook_events directly or call payment-webhook
    const eventHash = `sim-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const { error: insErr } = await supabase.from('payment_webhook_events').insert({
      event_hash: eventHash,
      gateway: 'paystack',
      event_type: event,
      payload: {
        event,
        data,
      },
      received_at: new Date().toISOString(),
    });

    if (insErr) {
      return { success: false, error: insErr.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to simulate payment webhook' };
  }
}
