'use client';

import { useFilters } from '@/lib/filters';
import { FIELDS, SEASONS, CROPS } from '@/lib/mock-data';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { MapPin, CalendarDays, Sun, Wheat } from 'lucide-react';

/** Shared crop / field / date / season control bar used on Analyze and Map. */
export function FilterBar({ showDate = true }: { showDate?: boolean }) {
  const { fieldId, setFieldId, date, setDate, season, setSeason, crop } = useFilters();
  const field = FIELDS.find((f) => f.id === fieldId) ?? FIELDS[0];

  return (
    <div className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-1.5">
        <Label htmlFor="crop-select" className="text-xs font-medium text-muted-foreground">
          <Wheat className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Crop
        </Label>
        <Select value={crop} disabled>
          <SelectTrigger id="crop-select" aria-label="Crop selection">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CROPS.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="field-select" className="text-xs font-medium text-muted-foreground">
          <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Field / Location
        </Label>
        <Select value={fieldId} onValueChange={setFieldId}>
          <SelectTrigger id="field-select" aria-label="Field or location">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FIELDS.map((f) => (
              <SelectItem key={f.id} value={f.id}>
                {f.name} · {f.areaHectares} ha
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showDate && (
        <div className="space-y-1.5">
          <Label htmlFor="date-input" className="text-xs font-medium text-muted-foreground">
            <CalendarDays className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Observation date
          </Label>
          <Input
            id="date-input"
            type="date"
            value={date}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="season-select" className="text-xs font-medium text-muted-foreground">
          <Sun className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Season
        </Label>
        <Select value={season} onValueChange={(v) => setSeason(v as typeof season)}>
          <SelectTrigger id="season-select" aria-label="Season">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SEASONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-4">
        Selected: <span className="font-medium text-foreground">{field.name}</span> — wheat, variety{' '}
        {field.variety}, sown {field.sowingDate}. Coordinates{' '}
        {field.lat.toFixed(4)}, {field.lng.toFixed(4)}.
      </p>
    </div>
  );
}
