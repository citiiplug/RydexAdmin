import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Settings as SettingsIcon, Save, Globe, DollarSign, Bell, Wrench, Shield, Loader2, AlertCircle } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { getPlatformSettings, updatePlatformSettings, type PlatformSettings } from '@/services/platformSettingsService';
import { sendAdminNotification, type NotificationAudience, type NotificationCategory } from '@/services/notificationService';

type SettingsTab = 'platform' | 'finance' | 'operations' | 'notifications' | 'security';

const tabs: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'platform', label: 'Platform', icon: Globe },
  { id: 'finance', label: 'Finance', icon: DollarSign },
  { id: 'operations', label: 'Operations', icon: Wrench },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('platform');
  const [currency, setCurrency] = useState('NGN');
  const [commission, setCommission] = useState('10');
  const [towingCommission, setTowingCommission] = useState('8');
  const [diagnosisFee, setDiagnosisFee] = useState('5000');
  const [refundThreshold, setRefundThreshold] = useState('10000');
  const [audience, setAudience] = useState<NotificationAudience>('all_customers');
  const [userIds, setUserIds] = useState('');
  const [notificationCategory, setNotificationCategory] = useState<NotificationCategory>('service');
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationBody, setNotificationBody] = useState('');
  const [sendPush, setSendPush] = useState(true);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canEdit = user?.role === 'super_admin' || user?.role === 'finance_admin';
  const canSendNotifications = ['super_admin', 'content_admin', 'support_admin'].includes(user?.role ?? '');
  const { data: settings, isLoading, error } = useQuery({
    queryKey: ['platform-settings'],
    queryFn: getPlatformSettings,
  });
  const saveMutation = useMutation({
    mutationFn: updatePlatformSettings,
    onSuccess: async (_saved, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['platform-settings'] });
      toast.success(`Saved ${Object.keys(variables).length} platform setting${Object.keys(variables).length === 1 ? '' : 's'}`);
    },
    onError: (saveError: Error) => toast.error(saveError.message || 'Could not save settings'),
  });
  const notificationMutation = useMutation({
    mutationFn: sendAdminNotification,
    onSuccess: (result) => {
      toast.success(`Sent to ${result.recipients} recipients${result.skipped_opt_out ? `; ${result.skipped_opt_out} opted out` : ''}`);
      setNotificationTitle('');
      setNotificationBody('');
      setUserIds('');
    },
    onError: (sendError: Error) => toast.error(sendError.message || 'Could not send notification'),
  });

  useEffect(() => {
    if (!settings) return;
    setCurrency(settings.currency ?? 'NGN');
    setCommission(String(settings.commission_rate_percent ?? 10));
    setTowingCommission(String(settings.towing_commission_rate_percent ?? 8));
    setDiagnosisFee(String(Number(settings.diagnosis_fee_minor ?? 500000) / 100));
    setRefundThreshold(String(Number(settings.auto_approve_refund_below_minor ?? 1000000) / 100));
  }, [settings]);

  const save = (changes: Partial<PlatformSettings>) => saveMutation.mutate(changes);
  const unableMessage = 'This area is not exposed by the current platform-settings API, so changes cannot be saved here.';
  const submitNotification = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const recipients = userIds.split(',').map((id) => id.trim()).filter(Boolean);
    if (audience === 'user' && recipients.length === 0) {
      toast.error('Enter at least one recipient user ID');
      return;
    }
    notificationMutation.mutate({
      audience,
      user_ids: audience === 'user' ? recipients : undefined,
      category: notificationCategory,
      title: notificationTitle.trim(),
      body: notificationBody.trim(),
      push: sendPush,
    });
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle">Configure platform values managed by the backend</p>
        </div>
      </div>

      <div className="section-card mb-4 p-4 flex items-start gap-3 bg-amber-50 border border-amber-200">
        <SettingsIcon className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">Financial values are read from Supabase. Each saved change is validated and audit-logged by the server.</p>
      </div>

      {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-sm text-red-700"><AlertCircle className="w-4 h-4 inline mr-2" />Could not load settings: {(error as Error).message}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="section-card p-2 h-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                activeTab === tab.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <tab.icon className="w-4 h-4" />{tab.label}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3">
          {activeTab === 'platform' && (
            <div className="section-card p-6 space-y-4">
              <h3 className="section-card-title">Platform Settings</h3>
              <div className="max-w-md">
                <label className="block text-sm font-medium mb-1.5">Currency</label>
                <select value={currency} onChange={(event) => setCurrency(event.target.value)} className="input-field" disabled={isLoading}>
                  <option value="NGN">Nigerian Naira (NGN)</option>
                  <option value="USD">US Dollar (USD)</option>
                </select>
              </div>
              <button onClick={() => save({ currency })} disabled={!canEdit || isLoading || saveMutation.isPending} className="btn-primary disabled:opacity-50">
                {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Currency
              </button>
              {!canEdit && <p className="text-xs text-muted-foreground">Only finance admins and super admins can change settings.</p>}
            </div>
          )}

          {activeTab === 'finance' && (
            <div className="section-card p-6 space-y-5">
              <h3 className="section-card-title">Finance Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">General Commission Rate (%)</label>
                  <input type="number" value={commission} onChange={(event) => setCommission(event.target.value)} className="input-field" min="0" max="100" step="0.5" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Towing Commission Rate (%)</label>
                  <input type="number" value={towingCommission} onChange={(event) => setTowingCommission(event.target.value)} className="input-field" min="0" max="100" step="0.5" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Diagnosis Fee (NGN)</label>
                  <input type="number" value={diagnosisFee} onChange={(event) => setDiagnosisFee(event.target.value)} className="input-field" min="0" step="100" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Auto-approve Refunds Below (NGN)</label>
                  <input type="number" value={refundThreshold} onChange={(event) => setRefundThreshold(event.target.value)} className="input-field" min="0" step="100" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Amounts are sent to the API in minor currency units. Commission changes apply to new transactions.</p>
              <button
                onClick={() => save({
                  commission_rate_percent: Number(commission),
                  towing_commission_rate_percent: Number(towingCommission),
                  diagnosis_fee_minor: Math.round(Number(diagnosisFee) * 100),
                  auto_approve_refund_below_minor: Math.round(Number(refundThreshold) * 100),
                })}
                disabled={!canEdit || isLoading || saveMutation.isPending}
                className="btn-primary disabled:opacity-50"
              >
                {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Finance Settings
              </button>
              {!canEdit && <p className="text-xs text-muted-foreground">Only finance admins and super admins can change settings.</p>}
            </div>
          )}

          {activeTab === 'notifications' && (
            <form onSubmit={submitNotification} className="section-card p-6 space-y-4">
              <h3 className="section-card-title">Send Notification</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Audience</label>
                  <select value={audience} onChange={(event) => setAudience(event.target.value as NotificationAudience)} className="input-field">
                    <option value="all_customers">All customers</option>
                    <option value="all_providers">All providers</option>
                    <option value="user">Specific users</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Category</label>
                  <select value={notificationCategory} onChange={(event) => setNotificationCategory(event.target.value as NotificationCategory)} className="input-field">
                    <option value="service">Service</option>
                    <option value="chat">Chat</option>
                    <option value="marketing">Marketing</option>
                  </select>
                </div>
              </div>
              {audience === 'user' && <div>
                <label className="block text-sm font-medium mb-1.5">Recipient user IDs</label>
                <input value={userIds} onChange={(event) => setUserIds(event.target.value)} className="input-field" placeholder="UUIDs separated by commas" />
              </div>}
              <div>
                <label className="block text-sm font-medium mb-1.5">Title</label>
                <input value={notificationTitle} onChange={(event) => setNotificationTitle(event.target.value)} className="input-field" maxLength={120} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Message</label>
                <textarea value={notificationBody} onChange={(event) => setNotificationBody(event.target.value)} className="input-field min-h-24" maxLength={500} required />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={sendPush} onChange={(event) => setSendPush(event.target.checked)} /> Send push notification
              </label>
              <button type="submit" disabled={!canSendNotifications || notificationMutation.isPending || !notificationTitle.trim() || !notificationBody.trim()} className="btn-primary disabled:opacity-50">
                {notificationMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />} Send Notification
              </button>
              {!canSendNotifications && <p className="text-xs text-muted-foreground">Only content admins, support admins, and super admins can send notifications.</p>}
            </form>
          )}

          {['operations', 'security'].includes(activeTab) && (
            <div className="section-card p-6 space-y-3">
              <h3 className="section-card-title">{tabs.find((tab) => tab.id === activeTab)?.label} Settings</h3>
              <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-muted/30">
                <AlertCircle className="w-4 h-4 text-muted-foreground mt-0.5" />
                <p className="text-sm text-muted-foreground">{unableMessage}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}