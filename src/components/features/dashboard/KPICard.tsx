import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  emphasis?: boolean;
  alert?: boolean;
}

export default function KPICard({
  title,
  value,
  subtitle,
  change,
  changeType = 'neutral',
  icon: Icon,
  iconColor,
  iconBg,
  emphasis,
  alert,
}: KPICardProps) {
  return (
    <div className={cn(
      'kpi-card',
      emphasis && 'border-primary/30 bg-primary/5',
      alert && 'border-destructive/30 bg-destructive/5'
    )}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
        </div>
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', iconBg ?? 'bg-muted')}>
          <Icon className={cn('w-5 h-5', iconColor ?? 'text-muted-foreground')} />
        </div>
      </div>
      <div className={cn('text-2xl font-bold', emphasis ? 'text-primary' : alert ? 'text-destructive' : 'text-foreground')}>
        {value}
      </div>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      )}
      {change && (
        <p className={cn(
          'text-xs font-medium mt-1',
          changeType === 'positive' && 'text-green-600',
          changeType === 'negative' && 'text-red-600',
          changeType === 'neutral' && 'text-muted-foreground',
        )}>
          {change}
        </p>
      )}
    </div>
  );
}
