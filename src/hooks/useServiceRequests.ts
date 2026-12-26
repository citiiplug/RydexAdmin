import { useState, useEffect, useCallback } from 'react';
import {
  getServiceRequests,
  getServiceRequestById,
  assignOrReassignProvider,
  cancelServiceRequest,
  type ServiceRequestFilterParams,
  type ServiceRequestStats,
  type DetailedServiceRequest,
} from '@/services/serviceRequestService';
import type { ServiceRequest } from '@/types';
import { toast } from 'sonner';

export function useServiceRequests(params?: ServiceRequestFilterParams) {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [stats, setStats] = useState<ServiceRequestStats>({
    total: 0,
    active: 0,
    matching: 0,
    enRoute: 0,
    inProgress: 0,
    completed: 0,
    cancelled: 0,
    disputed: 0,
  });
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = params?.search ?? '';
  const status = params?.status ?? 'all';
  const serviceType = params?.serviceType ?? 'all';
  const providerId = params?.providerId;
  const customerId = params?.customerId;
  const limit = params?.limit ?? 50;
  const offset = params?.offset ?? 0;

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getServiceRequests({
        search,
        status,
        serviceType,
        providerId,
        customerId,
        limit,
        offset,
      });
      setRequests(result.requests);
      setStats(result.stats);
      setTotal(result.total);
      setIsLiveConnected(result.isLive);
    } catch (err: any) {
      console.error('Failed to load service requests:', err);
      setError(err?.message || 'Failed to load service requests');
    } finally {
      setIsLoading(false);
    }
  }, [search, status, serviceType, providerId, customerId, limit, offset]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleAssignProvider = async (
    requestId: string,
    targetProviderId: string,
    action: 'assign' | 'reassign'
  ): Promise<boolean> => {
    const res = await assignOrReassignProvider(requestId, targetProviderId, action);
    if (!res.success) {
      toast.error(res.error || `Failed to ${action} provider`);
      return false;
    }
    toast.success(`Provider successfully ${action}ed`);
    await fetchRequests();
    return true;
  };

  const handleCancelRequest = async (requestId: string, reason: string): Promise<boolean> => {
    const res = await cancelServiceRequest(requestId, reason);
    if (!res.success) {
      toast.error(res.error || 'Failed to cancel service request');
      return false;
    }
    toast.success('Service request successfully cancelled');
    await fetchRequests();
    return true;
  };

  return {
    requests,
    stats,
    total,
    isLoading,
    isLiveConnected,
    error,
    refetch: fetchRequests,
    assignProvider: handleAssignProvider,
    cancelRequest: handleCancelRequest,
  };
}

export function useServiceRequestDetail(id?: string) {
  const [request, setRequest] = useState<DetailedServiceRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRequest = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await getServiceRequestById(id);
      setRequest(res.request);
      setIsLiveConnected(res.isLive);
    } catch (err: any) {
      console.error(`Failed to load service request ${id}:`, err);
      setError(err?.message || 'Service request not found');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  const handleAssignProvider = async (
    targetProviderId: string,
    action: 'assign' | 'reassign'
  ): Promise<boolean> => {
    if (!id) return false;
    const res = await assignOrReassignProvider(id, targetProviderId, action);
    if (!res.success) {
      toast.error(res.error || `Failed to ${action} provider`);
      return false;
    }
    toast.success(`Provider successfully ${action}ed`);
    await fetchRequest();
    return true;
  };

  const handleCancelRequest = async (reason: string): Promise<boolean> => {
    if (!id) return false;
    const res = await cancelServiceRequest(id, reason);
    if (!res.success) {
      toast.error(res.error || 'Failed to cancel service request');
      return false;
    }
    toast.success('Service request successfully cancelled');
    await fetchRequest();
    return true;
  };

  return {
    request,
    isLoading,
    isLiveConnected,
    error,
    refetch: fetchRequest,
    assignProvider: handleAssignProvider,
    cancelRequest: handleCancelRequest,
  };
}
