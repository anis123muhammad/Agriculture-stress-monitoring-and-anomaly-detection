import { Badge } from '@/components/ui/badge';
import { STRESS_CLASS_COLORS } from '@/lib/mock-data';
import type { StressClass } from '@/lib/types';
import { cn } from '@/lib/utils';

export function StressBadge({ stressClass, className }: { stressClass: StressClass; className?: string }) {
  const color = STRESS_CLASS_COLORS[stressClass] ?? '#64748b';
  return (
    <Badge
      variant="outline"
      className={cn('border font-semibold', className)}
      style={{ color, borderColor: color, backgroundColor: `${color}14` }}
    >
      <span
        aria-hidden
        className="mr-1.5 inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      {stressClass}
    </Badge>
  );
}
