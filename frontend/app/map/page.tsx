'use client';

import { MapPin } from 'lucide-react';
import { FieldMap } from '@/components/site/field-map';
import { FieldHealthGrid } from '@/components/site/field-health-grid';
import { FilterBar } from '@/components/site/filter-bar';
import { FIELDS, MOCK_FIELD_HEALTH, STRESS_CLASS_COLORS } from '@/lib/mock-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilters } from '@/lib/filters';

export default function FieldMapPage() {
  const { fieldId } = useFilters();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Field Map</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Sample wheat fields plotted at labelled demonstration coordinates.
          Click a marker for crop details and its latest mock status.
        </p>
      </header>

      <FilterBar showDate={false} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-base">Sample field locations</CardTitle>
          <div className="flex flex-wrap gap-3">
            {(['Healthy', 'Mild Stress', 'Moderate Stress', 'Severe Stress'] as const).map((c) => (
              <span key={c} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STRESS_CLASS_COLORS[c] }} />
                {c}
              </span>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <FieldMap />
          <p className="mt-3 text-xs text-muted-foreground">
            Marker colours show the latest mock stress class. Basemap © OpenStreetMap contributors.
          </p>
        </CardContent>
      </Card>

      <section aria-labelledby="field-details">
        <h2 id="field-details" className="text-xl font-bold tracking-tight">
          Field details
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <caption className="sr-only">Sample field coordinates and latest mock status</caption>
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-4 py-3">Field</th>
                <th scope="col" className="px-4 py-3">Variety</th>
                <th scope="col" className="px-4 py-3">Area</th>
                <th scope="col" className="px-4 py-3">Coordinates</th>
                <th scope="col" className="px-4 py-3">Sowing date</th>
                <th scope="col" className="px-4 py-3">Status (mock)</th>
              </tr>
            </thead>
            <tbody>
              {FIELDS.map((f) => {
                const health = MOCK_FIELD_HEALTH.find((h) => h.fieldId === f.id);
                const selected = f.id === fieldId;
                return (
                  <tr key={f.id} className={selected ? 'bg-secondary/50' : undefined}>
                    <td className="px-4 py-3 font-medium">
                      <MapPin className="mr-1 inline h-3.5 w-3.5 text-primary" aria-hidden />
                      {f.name}
                    </td>
                    <td className="px-4 py-3">{f.variety}</td>
                    <td className="px-4 py-3">{f.areaHectares} ha</td>
                    <td className="px-4 py-3 font-mono text-xs">{f.lat.toFixed(4)}, {f.lng.toFixed(4)}</td>
                    <td className="px-4 py-3">{f.sowingDate}</td>
                    <td className="px-4 py-3">
                      {health ? (
                        <span className="font-medium" style={{ color: STRESS_CLASS_COLORS[health.stressClass] }}>
                          {health.stressClass} · NDVI {health.ndvi.toFixed(2)}
                        </span>
                      ) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="field-cards">
        <h2 id="field-cards" className="text-xl font-bold tracking-tight">
          Status at a glance
        </h2>
        <div className="mt-4">
          <FieldHealthGrid />
        </div>
      </section>
    </div>
  );
}
