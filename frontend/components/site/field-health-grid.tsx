'use client';

import { useFilters } from '@/lib/filters';
import { FIELDS, MOCK_FIELD_HEALTH, STRESS_CLASS_COLORS } from '@/lib/mock-data';
import { StressBadge } from './stress-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/** Compact per-field health summary, reused on Overview and Field Map. */
export function FieldHealthGrid({ loading = false }: { loading?: boolean }) {
  const { fieldId } = useFilters();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {FIELDS.map((f) => {
        const health = MOCK_FIELD_HEALTH.find((h) => h.fieldId === f.id);
        if (loading || !health) {
          return (
            <Card key={f.id}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-2/3" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-3 w-full" />
              </CardContent>
            </Card>
          );
        }
        const selected = f.id === fieldId;
        return (
          <Card
            key={f.id}
            className={selected ? 'ring-2 ring-primary' : undefined}
            aria-selected={selected}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">{f.name}</CardTitle>
              <StressBadge stressClass={health.stressClass} className="text-[10px]" />
            </CardHeader>
            <CardContent className="space-y-1.5 text-sm">
              <p className="text-2xl font-bold" style={{ color: STRESS_CLASS_COLORS[health.stressClass] }}>
                NDVI {health.ndvi.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">
                Anomaly score {health.anomalyScore}/100 · {f.areaHectares} ha · {f.variety}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
