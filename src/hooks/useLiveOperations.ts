import { useState, useEffect, useCallback, useRef } from 'react';
import { useServiceRequests } from '@/hooks/useServiceRequests';
import { useProviders } from '@/hooks/useProviders';
import {
  getRecentWebhookEvents,
  getRecentRequestEvents,
  subscribeToLiveOperations,
  subscribeToRequestLocations,
  triggerOperationsWebhook,
  simulatePaymentWebhook,
  type OperationsFeedEvent,
  type RequestLocation,
} from '@/services/liveOperationsService';
import type { ServiceRequest } from '@/types';
import { toast } from 'sonner';

export function useLiveOperations() {
  const {
    requests,
    stats,
    isLoading: isLoadingRequests,
    isLiveConnected,
    refetch: refetchRequests,
    assignProvider,
    cancelRequest,
  } = useServiceRequests({ limit: 50 });

  const {
    providers,
    isLoading: isLoadingProviders,
    refetch: refetchProviders,
  } = useProviders({ limit: 20 });

  const [selectedJob, setSelectedJob] = useState<ServiceRequest | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [feedEvents, setFeedEvents] = useState<OperationsFeedEvent[]>([]);
  const [requestLocations, setRequestLocations] = useState<Record<string, RequestLocation>>({});
  const [realtimeStatus, setRealtimeStatus] = useState<'connected' | 'connecting' | 'disconnected'>('connecting');
  const [soundAlertsEnabled, setSoundAlertsEnabled] = useState(false);

  // Play subtle audio alert if enabled
  const playAlertSound = useCallback(() => {
    if (!soundAlertsEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch {
      // AudioContext not allowed before user interaction
    }
  }, [soundAlertsEnabled]);

  // Initial load of recent webhook & request events
  const loadInitialFeed = useCallback(async () => {
    const [whEvents, reqEvents] = await Promise.all([
      getRecentWebhookEvents(15),
      getRecentRequestEvents(15),
    ]);

    const combined = [...whEvents, ...reqEvents].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    setFeedEvents(combined.slice(0, 30));
  }, []);

  useEffect(() => {
    loadInitialFeed();
  }, [loadInitialFeed]);

  // Maintain selected job state
  useEffect(() => {
    if (requests.length > 0 && !selectedJob) {
      setSelectedJob(requests[0]);
    } else if (selectedJob) {
      const updated = requests.find((r) => r.id === selectedJob.id);
      if (updated) setSelectedJob(updated);
    }
  }, [requests, selectedJob]);

  // Setup Supabase Realtime channel
  useEffect(() => {
    const channel = subscribeToLiveOperations({
      onRequestChange: (payload) => {
        playAlertSound();
        refetchRequests();
        if (payload.eventType === 'INSERT') {
          toast.info(`⚡ New Service Request: ${payload.new?.id?.slice(0, 8)}...`);
        } else if (payload.eventType === 'UPDATE') {
          toast.info(`🔄 Request updated: ${payload.new?.status?.replace(/_/g, ' ')}`);
        }
      },
      onProviderChange: () => {
        refetchProviders();
      },
      onRequestEvent: (payload) => {
        const ev = payload.new;
        if (!ev) return;
        playAlertSound();
        const newFeedItem: OperationsFeedEvent = {
          id: ev.id || `re-${Date.now()}`,
          source: 'request_event',
          eventType: ev.event_type || 'status_change',
          title: `Job ${ev.status ? ev.status.replace(/_/g, ' ') : 'Update'}`,
          description: `Request ${ev.request_id ? `${ev.request_id.slice(0, 8)}...` : 'event'}: ${
            ev.previous_status ? `${ev.previous_status} → ${ev.status}` : ev.status
          }`,
          timestamp: ev.created_at || new Date().toISOString(),
          requestId: ev.request_id,
          severity: ev.event_type === 'emergency_sos' ? 'urgent' : 'normal',
        };
        setFeedEvents((prev) => [newFeedItem, ...prev.slice(0, 39)]);
      },
      onWebhookEvent: (payload) => {
        const wh = payload.new;
        if (!wh) return;
        playAlertSound();
        const newFeedItem: OperationsFeedEvent = {
          id: wh.event_hash || `wh-${Date.now()}`,
          source: 'webhook',
          eventType: wh.event_type || 'charge.success',
          title: `Webhook: ${wh.event_type}`,
          description: wh.payload?.data?.reference
            ? `Paystack Ref: ${wh.payload.data.reference}`
            : 'Payment webhook event processed',
          timestamp: wh.received_at || new Date().toISOString(),
          severity: wh.event_type?.includes('failed') ? 'warning' : 'success',
        };
        setFeedEvents((prev) => [newFeedItem, ...prev.slice(0, 39)]);
        toast.success(`💳 Webhook received: ${wh.event_type}`);
      },
      onStatusChange: (status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('connected');
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          setRealtimeStatus('disconnected');
        } else {
          setRealtimeStatus('connecting');
        }
      },
    });

    return () => {
      channel.unsubscribe();
    };
  }, [playAlertSound, refetchRequests, refetchProviders]);

  const trackedRequestIds = requests
    .filter((request) => !['completed', 'cancelled'].includes(request.status))
    .map((request) => request.id)
    .sort()
    .join(',');

  useEffect(() => {
    if (!trackedRequestIds) return;
    return subscribeToRequestLocations(trackedRequestIds.split(','), (requestId, location) => {
      setRequestLocations((current) => ({ ...current, [requestId]: location }));
    });
  }, [trackedRequestIds]);

  // Simulation helpers
  const handleSimulateWebhook = async (
    type: 'charge_success' | 'provider_en_route' | 'provider_arrived' | 'emergency_sos',
    targetRequestId?: string
  ) => {
    const reqId = targetRequestId || selectedJob?.id || requests[0]?.id;

    if (type === 'charge_success') {
      const ref = `T${Date.now()}`;
      const result = await simulatePaymentWebhook('charge.success', {
        reference: ref,
        amount: 4500000,
        currency: 'NGN',
        status: 'success',
        request_id: reqId,
      });
      if (!result.success) throw new Error(result.error || 'Payment webhook simulation failed');
      toast.success(`Simulated Paystack charge.success webhook for ${ref}`);
    } else if (type === 'provider_en_route' && reqId) {
      const result = await triggerOperationsWebhook({
        event: 'request.status_update',
        data: {
          request_id: reqId,
          status: 'en_route',
          event_type: 'provider_en_route',
        },
      });
      if (!result.success) throw new Error(result.error || 'Provider status simulation failed');
      toast.success('Simulated provider status: En Route');
    } else if (type === 'provider_arrived' && reqId) {
      const result = await triggerOperationsWebhook({
        event: 'request.status_update',
        data: {
          request_id: reqId,
          status: 'arrived',
          event_type: 'provider_arrived',
        },
      });
      if (!result.success) throw new Error(result.error || 'Provider arrival simulation failed');
      toast.success('Simulated provider status: Arrived at Location');
    } else if (type === 'emergency_sos' && reqId) {
      const result = await triggerOperationsWebhook({
        event: 'emergency.alert',
        data: {
          request_id: reqId,
          note: 'Operator emergency test signal broadcasted',
        },
      });
      if (!result.success) throw new Error(result.error || 'Emergency alert simulation failed');
      toast.error('🚨 Simulated Emergency SOS alert broadcasted!');
    }
  };

  return {
    requests,
    stats,
    providers,
    selectedJob,
    setSelectedJob,
    activeFilter,
    setActiveFilter,
    feedEvents,
    requestLocations,
    realtimeStatus,
    soundAlertsEnabled,
    toggleSoundAlerts: () => setSoundAlertsEnabled((prev) => !prev),
    isLoading: isLoadingRequests || isLoadingProviders,
    isLiveConnected,
    refetch: async () => {
      await Promise.all([refetchRequests(), refetchProviders(), loadInitialFeed()]);
    },
    simulateWebhook: handleSimulateWebhook,
    assignProvider,
    cancelRequest,
  };
}
