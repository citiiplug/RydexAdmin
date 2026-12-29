import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Search, LogOut, User, ChevronDown, Settings, Shield, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { cn, formatDateTime } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { getAdminNotifications, markAllNotificationsRead } from '@/services/notificationService';
import { toast } from 'sonner';
import ThemeToggle from '@/components/ThemeToggle';

import { ADMIN_ROLE_LABELS } from '@/lib/constants';

interface HeaderProps {
  sidebarCollapsed: boolean;
}

const roleLabels = ADMIN_ROLE_LABELS as Record<string, string>;

export default function Header({ sidebarCollapsed }: HeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { data: notifications = [], isLoading: notificationsLoading, error: notificationsError } = useQuery({
    queryKey: ['admin-notifications', user?.id],
    queryFn: getAdminNotifications,
    enabled: Boolean(user?.id),
  });
  const markAllRead = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-notifications', user?.id] }),
    onError: (error: Error) => toast.error(error.message || 'Could not mark notifications as read'),
  });

  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`admin-notifications-${user.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`,
      }, () => {
        queryClient.invalidateQueries({ queryKey: ['admin-notifications', user.id] });
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [user?.id, queryClient]);

  const unreadCount = notifications.filter((notification) => notification.is_read === false || (!notification.is_read && !notification.read_at)).length;

  const handleLogout = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await logout();
      queryClient.clear();
      setShowUserMenu(false);
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not sign out. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <header className={cn(
      'fixed top-0 right-0 h-16 bg-card/90 backdrop-blur-md text-card-foreground border-b border-border flex items-center justify-between px-6 z-30 transition-all duration-300',
      sidebarCollapsed ? 'left-16' : 'left-64'
    )}>
      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search customers, providers, jobs..."
            className="pl-10 pr-4 py-2 text-sm border border-border rounded-full bg-background w-64 sm:w-80 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <ThemeToggle className="h-9 w-9 border-border p-0 text-muted-foreground hover:bg-muted" />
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
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
          >
            <Bell className="w-5 h-5 text-muted-foreground" />
            {unreadCount > 0 && <span className="absolute top-1 right-1 min-w-4 h-4 px-1 text-[10px] font-bold flex items-center justify-center rounded-full bg-destructive text-white">{unreadCount > 99 ? '99+' : unreadCount}</span>}
          </button>
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white border border-border rounded-xl shadow-xl z-50">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <span className="font-semibold text-sm">Notifications</span>
                {unreadCount > 0 && <button onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending} className="text-xs font-semibold text-primary hover:underline">Mark all read</button>}
              </div>
              {notificationsLoading ? <p className="px-4 py-6 text-xs text-muted-foreground">Loading notifications...</p> : null}
              {notificationsError ? <p className="px-4 py-6 text-xs text-destructive">Could not load notifications.</p> : null}
              {!notificationsLoading && !notificationsError && notifications.length === 0 ? <p className="px-4 py-6 text-xs text-muted-foreground">No notifications.</p> : null}
              {notifications.map((notification) => (
                <div key={notification.id} className={cn('px-4 py-3 border-b border-border last:border-0', !notification.is_read && !notification.read_at && 'bg-primary/5')}>
                  <p className="text-xs font-medium text-foreground">{notification.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{notification.body}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">{formatDateTime(notification.created_at)}</p>
                </div>
              ))}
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
                disabled={isSigningOut}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/5 transition-colors disabled:opacity-60"
              >
                {isSigningOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                {isSigningOut ? 'Signing out…' : 'Sign Out'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
