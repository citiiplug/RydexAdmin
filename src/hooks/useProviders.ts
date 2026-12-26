import { useState, useEffect, useCallback } from 'react';
import {
  getProviders,
  getProviderById,
  updateProviderStatus,
  type ProviderFilterParams,
  type ProviderStats,
  type DetailedProvider,
} from '@/services/providerService';
import type { Provider } from '@/types';
import { toast } from 'sonner';

export function useProviders(params?: ProviderFilterParams) {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [stats, setStats] = useState<ProviderStats>({
    total: 0,
    active: 0,
    verified: 0,
    pending: 0,
    online: 0,
    suspended: 0,
  });
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = params?.search ?? '';
  const status = params?.status ?? 'all';
  const verificationStatus = params?.verificationStatus ?? 'all';
  const limit = params?.limit ?? 50;
  const offset = params?.offset ?? 0;

  const fetchProviders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getProviders({ search, status, verificationStatus, limit, offset });
      setProviders(result.providers);
      setStats(result.stats);
      setTotal(result.total);
      setIsLiveConnected(result.isLive);
    } catch (err: any) {
      console.error('Failed to load providers:', err);
      setError(err?.message || 'Failed to load providers');
    } finally {
      setIsLoading(false);
    }
  }, [search, status, verificationStatus, limit, offset]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const handleUpdateStatus = async (
    id: string,
    action: 'suspend' | 'reactivate' | 'flag',
    reason?: string
  ): Promise<boolean> => {
    const res = await updateProviderStatus(id, action, reason);
    if (!res.success) {
      toast.error(res.error || `Failed to ${action} provider`);
      return false;
    }

    const actionText = action === 'suspend' ? 'suspended' : action === 'flag' ? 'flagged' : 'reactivated';
    toast.success(`Provider successfully ${actionText}`);
    await fetchProviders();
    return true;
  };

  return {
    providers,
    stats,
    total,
    isLoading,
    isLiveConnected,
    error,
    refetch: fetchProviders,
    updateStatus: handleUpdateStatus,
  };
}

export function useProviderDetail(id?: string) {
  const [provider, setProvider] = useState<DetailedProvider | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProvider = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await getProviderById(id);
      setProvider(res.provider);
      setIsLiveConnected(res.isLive);
    } catch (err: any) {
      console.error(`Failed to load provider ${id}:`, err);
      setError(err?.message || 'Provider not found');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProvider();
  }, [fetchProvider]);

  const handleUpdateStatus = async (
    action: 'suspend' | 'reactivate' | 'flag',
    reason?: string
  ): Promise<boolean> => {
    if (!id) return false;
    const res = await updateProviderStatus(id, action, reason);
    if (!res.success) {
      toast.error(res.error || `Failed to ${action} provider`);
      return false;
    }

    const actionText = action === 'suspend' ? 'suspended' : action === 'flag' ? 'flagged' : 'reactivated';
    toast.success(`Provider account ${actionText}`);
    await fetchProvider();
    return true;
  };

  return {
    provider,
    isLoading,
    isLiveConnected,
    error,
    refetch: fetchProvider,
    updateStatus: handleUpdateStatus,
  };
}
