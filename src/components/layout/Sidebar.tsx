import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Radio, BarChart3, Users, Wrench, ShieldCheck,
  FileText, Briefcase, Truck, HelpCircle, AlertTriangle,
  CreditCard, Wallet, RefreshCw, Percent, Car, Star, Bell,
  Tag, UserCog, ScrollText, Settings, ChevronLeft, ChevronRight,
  Headphones, BookOpen
} from 'lucide-react';
import { NAVIGATION } from '@/constants/navigation';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, Radio, BarChart3, Users, Wrench, ShieldCheck,
  FileText, Briefcase, Truck, HelpCircle, AlertTriangle,
  CreditCard, Wallet, RefreshCw, Percent, Car, Star, Bell,
  Tag, UserCog, ScrollText, Settings,
  HeadphonesIcon: Headphones, BookOpen,
};

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen flex flex-col transition-all duration-300 z-40',
        collapsed ? 'w-16' : 'w-64'
      )}
      style={{ background: 'hsl(var(--sidebar-background))' }}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b" style={{ borderColor: 'hsl(var(--sidebar-border))' }}>
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary))' }}>
              <span className="text-white font-black text-sm">R</span>
            </div>
            <div>
              <span className="font-black text-white text-lg tracking-wider">RYDEX</span>
              <div className="text-[10px] font-medium tracking-widest uppercase" style={{ color: 'hsl(var(--primary))' }}>Admin Portal</div>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto" style={{ background: 'hsl(var(--primary))' }}>
            <span className="text-white font-black text-sm">R</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {NAVIGATION.map((group) => (
          <div key={group.group} className="mb-4">
            {!collapsed && (
              <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: 'hsl(220 10% 40%)' }}>
                {group.group}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = iconMap[item.icon];
              const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'sidebar-link mb-0.5 relative group',
                    isActive && 'active',
                    collapsed && 'justify-center px-2'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  {Icon && (
                    <Icon className={cn('flex-shrink-0', collapsed ? 'w-5 h-5' : 'w-4 h-4')} />
                  )}
                  {!collapsed && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'hsl(var(--primary) / 0.2)', color: 'hsl(var(--primary))' }}>
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  {collapsed && item.badge && (
                    <span className="absolute top-0 right-0 w-4 h-4 text-[9px] font-bold flex items-center justify-center rounded-full" style={{ background: 'hsl(var(--primary))', color: 'white' }}>
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Toggle */}
      <div className="p-2 border-t" style={{ borderColor: 'hsl(var(--sidebar-border))' }}>
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center p-2 rounded-lg hover:opacity-80 transition-opacity"
          style={{ background: 'hsl(var(--sidebar-accent))', color: 'hsl(var(--sidebar-foreground))' }}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}
