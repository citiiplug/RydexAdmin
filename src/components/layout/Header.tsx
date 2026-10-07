import { useState } from 'react';
import { Bell, Search, LogOut, User, ChevronDown, Settings, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

interface HeaderProps {
  sidebarCollapsed: boolean;
}

const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  operations_admin: 'Operations Admin',
  verification_admin: 'Verification Admin',
  finance_admin: 'Finance Admin',
  support_admin: 'Support Admin',
  content_admin: 'Content Admin',
  analytics_admin: 'Analytics Admin',
};

export default function Header({ sidebarCollapsed }: HeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className={cn(
      'fixed top-0 right-0 h-16 bg-white border-b border-border flex items-center justify-between px-6 z-30 transition-all duration-300',
      sidebarCollapsed ? 'left-16' : 'left-64'
    )}>
      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search customers, providers, jobs..."
            className="pl-9 pr-4 py-2 text-sm border border-input rounded-lg bg-background w-72 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Live Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-50 border border-green-200">
          <div className="live-dot" />
          <span className="text-xs font-semibold text-green-700">234 Active</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <Bell className="w-5 h-5 text-muted-foreground" />
            <span className="absolute top-1 right-1 w-4 h-4 text-[10px] font-bold flex items-center justify-center rounded-full bg-destructive text-white">
              7
            </span>
          </button>
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white border border-border rounded-xl shadow-xl z-50">
              <div className="px-4 py-3 border-b border-border font-semibold text-sm">Notifications</div>
              {[
                { msg: 'New provider verification request from Segun Auto Electric', time: '5m ago', type: 'info' },
                { msg: 'Dispute RXD-10498 escalated — requires attention', time: '12m ago', type: 'warning' },
                { msg: 'High dispute volume from Provider: Kemi Adeyemi', time: '1h ago', type: 'error' },
                { msg: '18 refund requests pending approval', time: '2h ago', type: 'warning' },
              ].map((n, i) => (
                <div key={i} className="px-4 py-3 hover:bg-muted/40 border-b border-border last:border-0 cursor-pointer">
                  <p className="text-xs text-foreground">{n.msg}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">{n.time}</p>
                </div>
              ))}
              <div className="px-4 py-2 text-center">
                <button className="text-xs font-semibold text-primary hover:underline">View all notifications</button>
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-muted transition-colors"
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: 'hsl(var(--primary))' }}>
              {user?.name?.charAt(0) ?? 'A'}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-sm font-semibold text-foreground leading-none">{user?.name}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">{roleLabels[user?.role ?? ''] ?? user?.role}</div>
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-12 w-56 bg-white border border-border rounded-xl shadow-xl z-50 py-1">
              <div className="px-4 py-3 border-b border-border">
                <div className="font-semibold text-sm">{user?.name}</div>
                <div className="text-xs text-muted-foreground">{user?.email}</div>
                <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary">
                  <Shield className="w-3 h-3" />
                  {roleLabels[user?.role ?? ''] ?? user?.role}
                </div>
              </div>
              <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-muted/40 transition-colors">
                <User className="w-4 h-4" /> Profile
              </button>
              <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-muted/40 transition-colors" onClick={() => navigate('/settings')}>
                <Settings className="w-4 h-4" /> Settings
              </button>
              <div className="border-t border-border mt-1" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/5 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
