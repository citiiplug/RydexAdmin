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
      'kpi-card flex flex-col',
      emphasis && 'border-primary/30 bg-primary/5',
      alert && 'border-destructive/30 bg-destructive/5'
    )}>
      {/* Header row: title + icon */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground leading-tight flex-1 min-w-0 break-words">
          {title}
        </p>
        <div className={cn(
          'w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0',
          iconBg ?? 'bg-muted'
        )}>
          <Icon className={cn('w-4.5 h-4.5', iconColor ?? 'text-muted-foreground')} style={{ width: 18, height: 18 }} />
        </div>
      </div>
      {/* Value */}
      <div className={cn(
        'text-2xl font-extrabold leading-none truncate tabular-nums tracking-tight',
        emphasis ? 'text-primary' : alert ? 'text-destructive' : 'text-foreground'
      )}>
        {value}
      </div>
      {/* Subtitle */}
      {subtitle && (
        <p className="text-[11px] text-muted-foreground mt-1.5 leading-tight">{subtitle}</p>
      )}
      {/* Change */}
      {change && (
        <p className={cn(
          'text-[11px] font-medium mt-1.5 leading-tight',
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
