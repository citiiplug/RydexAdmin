import { useState, useEffect, useCallback } from 'react';
import {
  getVerificationQueue,
  submitVerificationDecision,
  type VerificationQueueItem,
  type VerificationStats,
  type VerificationDecision,
} from '@/services/verificationService';
import { toast } from 'sonner';

export function useVerificationQueue(initialTab: string = 'pending') {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [queue, setQueue] = useState<VerificationQueueItem[]>([]);
  const [stats, setStats] = useState<VerificationStats>({
    pending: 0,
    under_review: 0,
    verified: 0,
    rejected: 0,
    requires_update: 0,
    suspended: 0,
    total: 0,
  });
  const [selectedProvider, setSelectedProvider] = useState<VerificationQueueItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchQueue = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getVerificationQueue({
        status: activeTab,
        search,
      });
      setQueue(result.items);
      setStats(result.stats);
      setIsLiveConnected(result.isLive);

      // Keep selection or pick the first provider
      if (result.items.length > 0) {
        setSelectedProvider((curr) => {
          if (!curr) return result.items[0];
          const found = result.items.find((p) => p.id === curr.id);
          return found || result.items[0];
        });
      } else {
        setSelectedProvider(null);
      }
    } catch (err: any) {
      console.error('Failed to load verification queue:', err);
      setError(err?.message || 'Failed to load verification queue');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  const handleDecision = async (
    providerId: string,
    decision: VerificationDecision,
    notes?: string
  ): Promise<boolean> => {
    const res = await submitVerificationDecision(providerId, decision, notes);
    if (!res.success) {
      toast.error(res.error || `Failed to submit ${decision} decision`);
      return false;
    }

    const decisionLabels: Record<VerificationDecision, string> = {
      start_review: 'moved to Under Review',
      approve: 'approved and verified',
      reject: 'application rejected',
      request_update: 'requested additional documentation',
    };

    toast.success(`Provider application ${decisionLabels[decision]}`);
    await fetchQueue();
    return true;
  };

  return {
    queue,
    stats,
    activeTab,
    setActiveTab,
    selectedProvider,
    setSelectedProvider,
    isLoading,
    isLiveConnected,
    error,
    search,
    setSearch,
    refetch: fetchQueue,
    decide: handleDecision,
  };
}
