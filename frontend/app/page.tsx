'use client';

import Link from 'next/link';
import {
  ArrowRight,
  ChartSpline,
  Droplets,
  FlaskConical,
  Map as MapIcon,
  Satellite,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FieldHealthGrid } from '@/components/site/field-health-grid';
import { MOCK_RESULT, MOCK_HISTORY } from '@/lib/mock-data';
import { StressBadge } from '@/components/site/stress-badge';

const FEATURES = [
  {
    icon: Satellite,
    title: 'Stress classification',
    body: 'Rates each observation as Healthy, Mild, Moderate or Severe water stress from vegetation and moisture indicators.',
  },
  {
    icon: ShieldAlert,
    title: 'Anomaly detection',
    body: 'Flags sudden deviations in NDVI, soil moisture and temperature so unusual field behaviour is not missed.',
  },
  {
    icon: ChartSpline,
    title: 'Trend charts',
    body: 'Interactive time-series views of vegetation health, water content and anomaly scores across the season.',
  },
  {
    icon: MapIcon,
    title: 'Field map',
    body: 'A labelled Leaflet map of the sample fields with coordinates, crop details and latest mock status.',
  },
  {
    icon: Upload,
    title: 'Data upload',
    body: 'Upload imagery or sensor files with type and size validation, ready to be sent to the future FastAPI backend.',
  },
  {
    icon: FlaskConical,
    title: 'Research-first',
    body: 'Every number on this site is clearly labelled mock demonstration data — no real predictions are claimed.',
  },
];

export default function OverviewPage() {
  const latest = MOCK_HISTORY[0];

  return (
    <div>
      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-secondary/60 to-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                <Droplets className="h-3.5 w-3.5" aria-hidden />
                Wheat water-stress monitoring · Phase 1
              </span>
              <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                Agriculture Stress Monitoring &amp;{' '}
                <span className="text-primary">Anomaly Detection</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                AgriSense helps researchers spot water stress in wheat fields
                early — combining satellite-style vegetation indices, soil
                moisture signals and anomaly scoring in one dashboard.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/analyze">
                    Run an analysis
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/map">
                    <MapIcon className="mr-2 h-4 w-4" aria-hidden />
                    View field map
                  </Link>
                </Button>
              </div>
              <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden />
                University research prototype · mock data only
              </p>
            </div>

            {/* Latest snapshot card */}
            <Card className="border-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Latest snapshot — {MOCK_RESULT.fieldName}
                </CardTitle>
                <StressBadge stressClass={MOCK_RESULT.stressClass} />
              </CardHeader>
              <CardContent className="space-y-5">
                <p className="text-xs text-muted-foreground">
                  {MOCK_RESULT.date} · {MOCK_RESULT.season} season · mock result
                </p>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    ['Anomaly score', `${MOCK_RESULT.anomalyScore}/100`],
                    ['Model confidence', `${MOCK_RESULT.confidence}%`],
                    ['NDVI', MOCK_RESULT.metrics.ndvi.toFixed(2)],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-muted p-3">
                      <p className="text-xl font-bold">{value}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{label}</p>
                    </div>
                  ))}
                </div>
                <ul className="space-y-2">
                  {MOCK_RESULT.warnings.map((w) => (
                    <li key={w} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
                      {w}
                    </li>
                  ))}
                </ul>
                <p className="text-xs italic text-muted-foreground">
                  Mock demonstration values — not real model output.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight">What the platform does</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Phase 1 delivers the full frontend experience on clearly labelled
          demonstration data; the analysis service arrives in Phase 2.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-2">
                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <CardTitle className="text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Field health */}
      <section className="border-t bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Sample field status</h2>
              <p className="mt-2 text-muted-foreground">
                Latest mock reading per sample field. Select a field to keep it
                focused across the site.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/map">
                Open field map
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
          <div className="mt-8">
            <FieldHealthGrid />
          </div>
        </div>
      </section>
    </div>
  );
}
