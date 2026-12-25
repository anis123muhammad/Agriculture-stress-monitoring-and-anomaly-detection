'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Season } from './types';
import { FIELDS } from './mock-data';

interface GlobalFilters {
  fieldId: string;
  date: string;
  season: Season;
  crop: 'Wheat';
  setFieldId: (id: string) => void;
  setDate: (d: string) => void;
  setSeason: (s: Season) => void;
}

const GlobalFilterContext = createContext<GlobalFilters | null>(null);

function defaultDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function FilterProvider({ children }: { children: ReactNode }) {
  const [fieldId, setFieldId] = useState(FIELDS[0].id);
  const [date, setDate] = useState(defaultDate);
  const [season, setSeason] = useState<Season>('Rabi');

  const value = useMemo(
    () => ({ fieldId, date, season, crop: 'Wheat' as const, setFieldId, setDate, setSeason }),
    [fieldId, date, season]
  );

  return <GlobalFilterContext.Provider value={value}>{children}</GlobalFilterContext.Provider>;
}

export function useFilters(): GlobalFilters {
  const ctx = useContext(GlobalFilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}
