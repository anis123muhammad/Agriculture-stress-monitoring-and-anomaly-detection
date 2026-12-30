'use client';

import { useFilters } from '@/lib/filters';
import { SEASONS, CROPS } from '@/lib/mock-data';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { CalendarDays, Sun, Wheat } from 'lucide-react';

/** Crop/date/season controls; deliberately contains no fabricated field list. */
export function FilterBar({ showDate = true }: { showDate?: boolean }) {
  const { date, setDate, season, setSeason, crop } = useFilters();
  return <div className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-3">
    <div className="space-y-1.5"><Label htmlFor="crop-select" className="text-xs font-medium text-muted-foreground"><Wheat className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Crop</Label><Select value={crop} disabled><SelectTrigger id="crop-select"><SelectValue /></SelectTrigger><SelectContent>{CROPS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
    {showDate && <div className="space-y-1.5"><Label htmlFor="date-input" className="text-xs font-medium text-muted-foreground"><CalendarDays className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Observation date</Label><Input id="date-input" type="date" value={date} max={new Date().toISOString().slice(0,10)} onChange={e => setDate(e.target.value)} /></div>}
    <div className="space-y-1.5"><Label htmlFor="season-select" className="text-xs font-medium text-muted-foreground"><Sun className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Season</Label><Select value={season} onValueChange={v => setSeason(v as typeof season)}><SelectTrigger id="season-select"><SelectValue /></SelectTrigger><SelectContent>{SEASONS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent></Select></div>
    <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-3">Field selection is available after verified fields are returned by the backend. No sample field is selected by default.</p>
  </div>;
}
