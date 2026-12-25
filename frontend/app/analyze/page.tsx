'use client';

import { useState } from 'react';
import {
  AlertCircle,
  Activity,
  BarChart3,
  FlaskConical,
  Gauge,
  LineChart as LineChartIcon,
  Loader2,
  PlayCircle,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { FilterBar } from '@/components/site/filter-bar';
import { FileUpload } from '@/components/site/file-upload';
import { StressBadge } from '@/components/site/stress-badge';
import { useFilters } from '@/lib/filters';
import { runAnalysis, MOCK_NOTE } from '@/lib/api';
import { STRESS_CLASS_COLORS } from '@/lib/mock-data';
import type { AnalysisResult } from '@/lib/types';

const CHART_SERIES: { key: 'ndvi' | 'ndwi' | 'soilMoisture'; label: string; color: string }[] = [
  { key: 'ndvi', label: 'NDVI', color: '#16a34a' },
  { key: 'ndwi', label: 'NDWI', color: '#0e7490' },
  { key: 'soilMoisture', label: 'Soil moisture (%)', color: '#b45309' },
];

export default function AnalyzePage() {
  const { fieldId, date, season, crop } = useFilters();
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function handleRun() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await runAnalysis({ fieldId, date, season, crop, fileName: attachedFile ?? undefined });
      setResult(res);
    } catch {
      setError('The analysis service could not be reached. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Analyze</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Choose a field and observation window, optionally attach a data file,
          then run the stress analysis. Results below use clearly labelled mock
          data until the FastAPI backend is connected.
        </p>
      </header>

      <FilterBar />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" aria-hidden />
              Data file (optional)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FileUpload onFileChange={(f) => setAttachedFile(f?.name ?? null)} />
          </CardContent>
        </Card>

        <Card className="flex flex-col lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PlayCircle className="h-4 w-4 text-primary" aria-hidden />
              Run analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              The request is prepared as{' '}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">POST /api/v1/analyze</code>{' '}
              for the future FastAPI service. Until then a mock response is shown
              after a short simulated delay.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={handleRun} disabled={loading} size="lg">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                    Analyzing…
                  </>
                ) : (
                  <>
                    <PlayCircle className="mr-2 h-4 w-4" aria-hidden />
                    Run analysis
                  </>
                )}
              </Button>
              {result && (
                <Button variant="outline" onClick={() => setResult(null)} disabled={loading}>
                  <X className="mr-1.5 h-4 w-4" aria-hidden />
                  Clear results
                </Button>
              )}
              <span className="text-xs text-muted-foreground">
                {attachedFile ? `Attached: ${attachedFile}` : 'No file attached — field data only'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <Alert variant="destructive" role="alert">
          <AlertCircle className="h-4 w-4" aria-hidden />
          <AlertTitle>Analysis failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading && (
        <div className="space-y-4" aria-busy="true" aria-live="polite">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Crunching mock indicators for {fieldId}…
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="space-y-3 pt-6">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-8 w-1/2" />
                  <Skeleton className="h-3 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6" aria-live="polite">
          {/* Result cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-2" style={{ borderColor: STRESS_CLASS_COLORS[result.stressClass] }}>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs font-medium text-muted-foreground">Stress class</CardTitle>
              </CardHeader>
              <CardContent>
                <StressBadge stressClass={result.stressClass} className="text-sm" />
                <p className="mt-2 text-xs text-muted-foreground">
                  {result.fieldName} · {result.date} · {result.season}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
                <CardTitle className="text-xs font-medium text-muted-foreground">Anomaly score</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" aria-hidden />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{result.anomalyScore}<span className="text-base font-medium text-muted-foreground">/100</span></p>
                <p className="mt-1 text-xs text-muted-foreground">Higher values = more unusual vs the field baseline</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
                <CardTitle className="text-xs font-medium text-muted-foreground">Model confidence</CardTitle>
                <Gauge className="h-4 w-4 text-muted-foreground" aria-hidden />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{result.confidence}<span className="text-base font-medium text-muted-foreground">%</span></p>
                <p className="mt-1 text-xs text-muted-foreground">Simulated confidence in this classification</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
                <CardTitle className="text-xs font-medium text-muted-foreground">Warnings</CardTitle>
                <ShieldAlert className="h-4 w-4 text-amber-600" aria-hidden />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{result.warnings.length}</p>
                <ul className="mt-1 space-y-1">
                  {result.warnings.map((w) => (
                    <li key={w} className="text-xs leading-snug text-muted-foreground">{w}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Indicators */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mock indicator values</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {[
                ['NDVI', result.metrics.ndvi.toFixed(2)],
                ['NDWI', result.metrics.ndwi.toFixed(2)],
                ['Soil moisture', `${result.metrics.soilMoisturePct}%`],
                ['Temp anomaly', `+${result.metrics.tempAnomalyC} °C`],
                ['Rainfall', `${result.metrics.rainfallMm} mm`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-lg font-bold">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <LineChartIcon className="h-4 w-4 text-primary" aria-hidden />
                  Vegetation &amp; moisture trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72" role="img" aria-label="Line chart of NDVI, NDWI and soil moisture over recent weeks (mock data)">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={result.timeSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                      <XAxis dataKey="label" fontSize={11} tickLine={false} />
                      <YAxis fontSize={11} tickLine={false} />
                      <Tooltip />
                      {CHART_SERIES.map((s) => (
                        <Line
                          key={s.key}
                          type="monotone"
                          dataKey={s.key}
                          name={s.label}
                          stroke={s.color}
                          strokeWidth={2}
                          dot={{ r: 3 }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Activity className="h-4 w-4 text-primary" aria-hidden />
                  Anomaly score trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72" role="img" aria-label="Line chart of anomaly score over recent weeks (mock data)">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={result.timeSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                      <XAxis dataKey="label" fontSize={11} tickLine={false} />
                      <YAxis fontSize={11} tickLine={false} domain={[0, 100]} />
                      <Tooltip />
                      <ReferenceLine
                        y={40}
                        stroke="#f59e0b"
                        strokeDasharray="4 4"
                        label={{ value: 'Alert threshold', fontSize: 11, position: 'insideTopRight' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="anomaly"
                        name="Anomaly score"
                        stroke="#dc2626"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <p className="flex items-center gap-1.5 text-xs italic text-muted-foreground">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden />
            {MOCK_NOTE}
          </p>
        </div>
      )}
    </div>
  );
}
