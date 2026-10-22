import { useState, useEffect, useCallback } from 'react';
import {
  getCustomers,
  getCustomerById,
  updateCustomerStatus,
  type CustomerFilterParams,
  type CustomerStats,
} from '@/services/customerService';
import type { Customer, ServiceRequest, Vehicle } from '@/types';
import { toast } from 'sonner';

export function useCustomers(params?: CustomerFilterParams) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stats, setStats] = useState<CustomerStats>({
    total: 0,
    active: 0,
    pending: 0,
    suspended: 0,
    flagged: 0,
  });
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = params?.search ?? '';
  const status = params?.status ?? 'all';
  const limit = params?.limit ?? 50;
  const offset = params?.offset ?? 0;

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getCustomers({ search, status, limit, offset });
      setCustomers(result.customers);
      setStats(result.stats);
      setTotal(result.total);
      setIsLiveConnected(result.isLive);
    } catch (err: any) {
      console.error('Failed to load customers:', err);
      setError(err?.message || 'Failed to load customers');
    } finally {
      setIsLoading(false);
    }
  }, [search, status, limit, offset]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleUpdateStatus = async (
    id: string,
    action: 'suspend' | 'reactivate' | 'flag',
    reason?: string
  ): Promise<boolean> => {
    const res = await updateCustomerStatus(id, action, reason);
    if (!res.success) {
      toast.error(res.error || `Failed to ${action} customer`);
      return false;
    }

    const actionText = action === 'suspend' ? 'suspended' : action === 'flag' ? 'flagged' : 'reactivated';
    toast.success(`Customer successfully ${actionText}`);
    await fetchCustomers();
    return true;
  };

  return {
    customers,
    stats,
    total,
    isLoading,
    isLiveConnected,
    error,
    refetch: fetchCustomers,
    updateStatus: handleUpdateStatus,
  };
}

export function useCustomerDetail(id?: string) {
  const [customer, setCustomer] = useState<
    (Customer & { vehicles: Vehicle[]; serviceHistory: ServiceRequest[] }) | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomer = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await getCustomerById(id);
      setCustomer(res.customer);
      setIsLiveConnected(res.isLive);
    } catch (err: any) {
      console.error(`Failed to load customer ${id}:`, err);
      setError(err?.message || 'Customer not found');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  const handleUpdateStatus = async (
    action: 'suspend' | 'reactivate' | 'flag',
    reason?: string
  ): Promise<boolean> => {
    if (!id) return false;
    const res = await updateCustomerStatus(id, action, reason);
    if (!res.success) {
      toast.error(res.error || `Failed to ${action} customer`);
      return false;
    }

    const actionText = action === 'suspend' ? 'suspended' : action === 'flag' ? 'flagged' : 'reactivated';
    toast.success(`Customer account ${actionText}`);
    await fetchCustomer();
    return true;
  };

  return {
    customer,
    isLoading,
    isLiveConnected,
    error,
    refetch: fetchCustomer,
    updateStatus: handleUpdateStatus,
  };
}
