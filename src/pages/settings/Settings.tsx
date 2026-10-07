import { useState } from 'react';
import { Settings as SettingsIcon, Save, Globe, DollarSign, Bell, Wrench, Shield } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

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
  const [commission, setCommission] = useState('10');
  const [matchRadius, setMatchRadius] = useState('20');

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle">Configure platform behaviour, fees, and operational parameters</p>
        </div>
      </div>

      <div className="section-card mb-4 p-4 flex items-start gap-3 bg-amber-50 border border-amber-200">
        <SettingsIcon className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">Changes to financial settings do not retroactively affect completed transactions. All configuration changes are logged in the audit trail.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tabs */}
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
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-4">
          {activeTab === 'platform' && (
            <div className="section-card p-6 space-y-4">
              <h3 className="section-card-title">Platform Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Platform Name</label>
                  <input defaultValue="RYDEX" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Support Email</label>
                  <input defaultValue="support@rydex.ng" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Currency</label>
                  <select defaultValue="NGN" className="input-field">
                    <option value="NGN">Nigerian Naira (₦)</option>
                    <option value="USD">US Dollar ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Timezone</label>
                  <select defaultValue="Africa/Lagos" className="input-field">
                    <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Support Phone</label>
                  <input defaultValue="+234 800 RYDEX NG" className="input-field" />
                </div>
              </div>
              <button onClick={() => toast.success('Platform settings saved successfully')} className="btn-primary">
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          )}

          {activeTab === 'finance' && (
            <div className="space-y-4">
              <div className="section-card p-6 space-y-4">
                <h3 className="section-card-title">Commission Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">General Commission Rate (%)</label>
                    <input type="number" value={commission} onChange={(e) => setCommission(e.target.value)} className="input-field" min="0" max="100" step="0.5" />
                    <p className="text-xs text-muted-foreground mt-1">Current: {commission}% of gross transaction value</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Towing Commission Rate (%)</label>
                    <input type="number" defaultValue="8" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Diagnosis Fee (₦)</label>
                    <input type="number" defaultValue="5000" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Settlement Hold Period (hours)</label>
                    <input type="number" defaultValue="24" className="input-field" />
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700">
                  Commission changes apply to new transactions only. All historical transactions remain unchanged.
                </div>
                <button onClick={() => toast.success('Finance settings saved. Effective on next transaction.')} className="btn-primary">
                  <Save className="w-4 h-4" /> Save Commission Settings
                </button>
              </div>

              <div className="section-card p-6 space-y-4">
                <h3 className="section-card-title">Refund Policy</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Refund Request Window (days)</label>
                    <input type="number" defaultValue="7" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Auto-approve Refunds Below (₦)</label>
                    <input type="number" defaultValue="5000" className="input-field" />
                  </div>
                </div>
                <button onClick={() => toast.success('Refund settings saved')} className="btn-primary">
                  <Save className="w-4 h-4" /> Save Refund Settings
                </button>
              </div>
            </div>
          )}

          {activeTab === 'operations' && (
            <div className="section-card p-6 space-y-4">
              <h3 className="section-card-title">Operational Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Default Matching Radius (km)</label>
                  <input type="number" value={matchRadius} onChange={(e) => setMatchRadius(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Provider Response Timeout (mins)</label>
                  <input type="number" defaultValue="3" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Max Provider Offers Per Request</label>
                  <input type="number" defaultValue="5" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Auto-cancel Unmatched Request (mins)</label>
                  <input type="number" defaultValue="15" className="input-field" />
                </div>
              </div>
              <button onClick={() => toast.success('Operational settings saved')} className="btn-primary">
                <Save className="w-4 h-4" /> Save Settings
              </button>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="section-card p-6 space-y-4">
              <h3 className="section-card-title">Notification Channels</h3>
              {[
                { label: 'Push Notifications', desc: 'In-app push alerts for customers and providers', enabled: true },
                { label: 'Email Notifications', desc: 'Transactional and marketing emails', enabled: true },
                { label: 'SMS Notifications', desc: 'SMS for critical alerts (OTP, job updates)', enabled: true },
                { label: 'Admin Email Alerts', desc: 'Critical admin alerts (high disputes, failed payments)', enabled: true },
              ].map((ch, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div>
                    <div className="font-medium text-sm">{ch.label}</div>
                    <div className="text-xs text-muted-foreground">{ch.desc}</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={ch.enabled} className="sr-only peer" />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
                  </label>
                </div>
              ))}
              <button onClick={() => toast.success('Notification settings saved')} className="btn-primary">
                <Save className="w-4 h-4" /> Save Settings
              </button>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="section-card p-6 space-y-4">
              <h3 className="section-card-title">Security Configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Admin Session Timeout (minutes)</label>
                  <input type="number" defaultValue="60" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Max Login Attempts</label>
                  <input type="number" defaultValue="5" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Password Minimum Length</label>
                  <input type="number" defaultValue="10" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Password Expiry (days)</label>
                  <input type="number" defaultValue="90" className="input-field" />
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Require Two-Factor Authentication', desc: 'Enforce 2FA for all admin accounts' },
                  { label: 'IP Allowlist', desc: 'Restrict admin access to specific IP ranges' },
                  { label: 'Audit All Actions', desc: 'Log every administrative action (recommended)' },
                ].map((opt, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border">
                    <div>
                      <div className="font-medium text-sm">{opt.label}</div>
                      <div className="text-xs text-muted-foreground">{opt.desc}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
                    </label>
                  </div>
                ))}
              </div>
              <button onClick={() => toast.success('Security settings saved')} className="btn-primary">
                <Save className="w-4 h-4" /> Save Security Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
