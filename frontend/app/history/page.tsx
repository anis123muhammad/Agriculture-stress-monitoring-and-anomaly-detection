'use client';

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Download,
  FlaskConical,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StressBadge } from '@/components/site/stress-badge';
import { FilterBar } from '@/components/site/filter-bar';
import { MOCK_HISTORY, STRESS_CLASS_COLORS } from '@/lib/mock-data';
import { MOCK_NOTE } from '@/lib/api';
import type { StressClass } from '@/lib/types';

const STRESS_FILTERS: (StressClass | 'All')[] = [
  'All',
  'Healthy',
  'Mild Stress',
  'Moderate Stress',
  'Severe Stress',
];

export default function HistoryPage() {
  const [query, setQuery] = useState('');
  const [stressFilter, setStressFilter] = useState<StressClass | 'All'>('All');

  const filtered = useMemo(
    () =>
      MOCK_HISTORY.filter((r) => {
        const matchesQuery =
          !query ||
          r.date.includes(query) ||
          r.notes?.toLowerCase().includes(query.toLowerCase()) ||
          r.stressClass.toLowerCase().includes(query.toLowerCase());
        const matchesStress = stressFilter === 'All' || r.stressClass === stressFilter;
        return matchesQuery && matchesStress;
      }),
    [query, stressFilter]
  );

  const chartData = useMemo(
    () =>
      [...MOCK_HISTORY]
        .reverse()
        .map((r) => ({
          date: r.date.slice(5),
          anomaly: r.anomalyScore,
          color: STRESS_CLASS_COLORS[r.stressClass],
        })),
    []
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">History</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Past analysis runs and their mock outcomes, newest first. Useful for
            reviewing how stress indicators moved across the season.
          </p>
        </div>
        <Button variant="outline" onClick={() => window.alert('CSV export will be wired to the FastAPI backend in Phase 2.')}>
          <Download className="mr-2 h-4 w-4" aria-hidden />
          Export CSV
        </Button>
      </header>

      <FilterBar />

      {/* Trend */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Anomaly score by analysis run (mock)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64" role="img" aria-label="Bar chart of anomaly score per past analysis run, mock data">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="date" fontSize={11} tickLine={false} />
                <YAxis fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="anomaly" name="Anomaly score" radius={[4, 4, 0, 0]}>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            placeholder="Search by date, class or note…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
            aria-label="Search history records"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" aria-hidden />
          <Select value={stressFilter} onValueChange={(v) => setStressFilter(v as StressClass | 'All')}>
            <SelectTrigger className="w-[190px]" aria-label="Filter by stress class">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STRESS_FILTERS.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[760px] text-sm">
          <caption className="sr-only">Past analysis runs with mock results</caption>
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="px-4 py-3">Date</th>
              <th scope="col" className="px-4 py-3">Season</th>
              <th scope="col" className="px-4 py-3">Stress class</th>
              <th scope="col" className="px-4 py-3">Anomaly</th>
              <th scope="col" className="px-4 py-3">Confidence</th>
              <th scope="col" className="px-4 py-3">NDVI</th>
              <th scope="col" className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">{r.date}</td>
                <td className="px-4 py-3">{r.season}</td>
                <td className="px-4 py-3"><StressBadge stressClass={r.stressClass} /></td>
                <td className="px-4 py-3">{r.anomalyScore}/100</td>
                <td className="px-4 py-3">{r.confidence}%</td>
                <td className="px-4 py-3 font-mono text-xs">{r.ndvi.toFixed(2)}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{r.notes ?? '—'}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                  <AlertCircle className="mx-auto mb-2 h-5 w-5" aria-hidden />
                  No records match your search or filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="flex items-center gap-1.5 text-xs italic text-muted-foreground">
        <FlaskConical className="h-3.5 w-3.5" aria-hidden />
        {MOCK_NOTE}
      </p>
    </div>
  );
}
