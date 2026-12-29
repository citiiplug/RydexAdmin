import carimMark from '@/assets/carim-mark.webp';
import { cn } from '@/lib/utils';

interface CarimLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function CarimLogo({
  variant = 'light',
  showTagline = false,
  size = 'md',
  className,
}: CarimLogoProps) {
  const isDark = variant === 'dark';
  const markSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'flex items-center justify-center flex-shrink-0',
          isDark && 'rounded-xl bg-white/95 p-1 shadow-sm'
        )}
      >
        <img
          src={carimMark}
          alt="CARIM logo"
          className={cn(markSize, 'object-contain')}
        />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            textSize,
            'font-extrabold italic tracking-tight',
            isDark ? 'text-white' : 'text-[#0F1A44]'
          )}
        >
          CARIM
        </span>
        {showTagline && (
          <span
            className={cn(
              'text-[10px] font-bold italic tracking-wide mt-0.5',
              isDark ? 'text-white/70' : 'text-[#0F1A44]/75'
            )}
          >
            Find. Fix. Move.
          </span>
        )}
      </div>
    </div>
  );
}
