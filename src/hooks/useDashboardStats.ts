import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { DashboardKPI } from '@/types';
import {
  MOCK_KPI,
  revenueChartData as fallbackRevenueData,
  serviceTypeData as fallbackServiceTypeData,
  satisfactionData as fallbackSatisfactionData,
  MOCK_REQUESTS as fallbackRequests,
} from '@/data/mockData';

export interface DashboardChanges {
  newCustomersMonth?: { value: number; pct: number | null };
  newProvidersMonth?: { value: number; pct: number | null };
  completedToday?: { value: number; pct: number | null };
  cancelledToday?: { value: number; pct: number | null };
  revenueToday?: { value: number; pct: number | null };
  revenueMonth?: { value: number; pct: number | null };
}

export interface ProviderAvailability {
  available: number;
  busy: number;
  offline: number;
  suspended: number;
}

const serviceColors: Record<string, string> = {
  quick_repair: '#F59E0B',
  towing: '#3B82F6',
  diagnostics: '#10B981',
  emergency: '#EF4444',
  not_sure: '#8B5CF6',
};

export function useDashboardStats() {
  const [kpi, setKpi] = useState<DashboardKPI>(MOCK_KPI);
  const [revenueData, setRevenueData] = useState(fallbackRevenueData);
  const [serviceTypes, setServiceTypes] = useState(fallbackServiceTypeData);
  const [satisfaction, setSatisfaction] = useState(fallbackSatisfactionData);
  const [availability, setAvailability] = useState<ProviderAvailability>({
    available: 521,
    busy: 371,
    offline: 2529,
    suspended: 10,
  });
  const [liveRequests, setLiveRequests] = useState(fallbackRequests);
  const [changes, setChanges] = useState<DashboardChanges>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchStats = useCallback(async () => {
    try {
      setIsLoading(true);

      // Primary: invoke the backend Edge Function
      const { data: edgeData, error: edgeErr } = await supabase.functions.invoke('dashboard-stats', {
        method: 'GET',
      });

      if (!edgeErr && edgeData?.data) {
        const d = edgeData.data;
        const liveKpi = d.kpi;
        const hasLiveMetrics =
          liveKpi &&
          (liveKpi.totalCustomers > 0 ||
            liveKpi.totalProviders > 0 ||
            liveKpi.activeRequests > 0 ||
            liveKpi.revenueMonth > 0);

        if (hasLiveMetrics) {
          setKpi(liveKpi);
          if (d.changes) setChanges(d.changes);
        }

        if (d.charts?.revenue && Array.isArray(d.charts.revenue) && d.charts.revenue.length > 0) {
          const hasRevenue = d.charts.revenue.some((r: any) => r.revenue > 0 || r.jobs > 0);
          if (hasRevenue) {
            setRevenueData(
              d.charts.revenue.map((r: any) => ({
                month: r.month,
                revenue: r.revenue,
                jobs: r.jobs,
              }))
            );
          }
        }

        if (d.charts?.serviceTypes && Array.isArray(d.charts.serviceTypes) && d.charts.serviceTypes.length > 0) {
          setServiceTypes(
            d.charts.serviceTypes.map((r: any) => ({
              name: r.type?.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) || 'Unknown',
              value: r.percent,
              color: serviceColors[r.type] || '#6B7280',
            }))
          );
        }

        if (d.charts?.satisfaction && Array.isArray(d.charts.satisfaction) && d.charts.satisfaction.length > 0) {
          const hasSat = d.charts.satisfaction.some((r: any) => r.rated > 0 || r.completed > 0);
          if (hasSat) {
            setSatisfaction(
              d.charts.satisfaction.map((r: any) => ({
                week: r.week,
                satisfied: r.satisfied ?? 0,
                disputed: r.disputed ?? 0,
              }))
            );
          }
        }

        if (d.providerAvailability) {
          const av = d.providerAvailability;
          const totalAv = (av.available ?? 0) + (av.busy ?? 0) + (av.offline ?? 0) + (av.suspended ?? 0);
          if (totalAv > 0) {
            setAvailability(av);
          }
        }

        if (d.liveRequests && Array.isArray(d.liveRequests) && d.liveRequests.length > 0) {
          setLiveRequests(
            d.liveRequests.map((r: any) => ({
              id: r.id.slice(0, 8).toUpperCase(),
              customerName: r.customerName || 'Customer',
              serviceType: r.serviceType || 'quick_repair',
              problem: r.problem || 'Service requested',
              location: r.location || 'Lagos',
              providerName: r.providerName || undefined,
              status: r.status,
              createdAt: r.createdAt,
            })) as any
          );
        }

        setIsLiveConnected(true);
      } else {
        // Fallback: direct Postgres RPC calls if edge function encounters issue
        const { data: kpiData } = await supabase.rpc('admin_dashboard_kpis');
        if (kpiData) {
          const hasData =
            kpiData.totalCustomers > 0 ||
            kpiData.totalProviders > 0 ||
            kpiData.activeRequests > 0 ||
            kpiData.gmvMonth > 0;
          if (hasData) {
            setKpi({
              totalCustomers: kpiData.totalCustomers ?? 0,
              pendingCustomers: kpiData.pendingCustomers ?? 0,
              totalProviders: kpiData.totalProviders ?? 0,
              pendingProviders: kpiData.pendingProviders ?? 0,
              onlineProviders: kpiData.onlineProviders ?? 0,
              activeRequests: kpiData.activeRequests ?? 0,
              activeJobs: kpiData.activeJobs ?? 0,
              completedToday: kpiData.completedToday ?? 0,
              cancelledToday: kpiData.cancelledToday ?? 0,
              revenueToday: (kpiData.gmvToday ?? 0) / 100,
              revenueMonth: (kpiData.gmvMonth ?? 0) / 100,
              pendingDisputes: kpiData.pendingDisputes ?? 0,
              pendingRefunds: kpiData.pendingRefunds ?? 0,
              providerPayouts: (kpiData.pendingPayouts ?? 0) / 100,
            });
          }
          setIsLiveConnected(true);
        }
      }

      setLastUpdated(new Date());
    } catch (err) {
      console.warn('Dashboard stats query failed, displaying cached/fallback view:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    // Auto-refresh stats every 60 seconds
    const interval = setInterval(fetchStats, 60000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  return {
    kpi,
    revenueData,
    serviceTypes,
    satisfaction,
    availability,
    liveRequests,
    changes,
    isLoading,
    isLiveConnected,
    lastUpdated,
    refetch: fetchStats,
  };
}
