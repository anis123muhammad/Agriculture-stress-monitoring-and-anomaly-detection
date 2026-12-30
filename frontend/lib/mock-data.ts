import type { Season } from './types';

/** Static selector options only. No sample field records or mock prediction values are stored here. */
export const CROPS = ['Wheat'] as const;

export const SEASONS: { value: Season; label: string; months: string }[] = [
  { value: 'Rabi', label: 'Rabi (Nov–Apr)', months: 'November – April' },
  { value: 'Kharif', label: 'Kharif (Jun–Oct)', months: 'June – October' },
  { value: 'Zaid', label: 'Zaid (Mar–Jun)', months: 'March – June' },
];

/** Presentation colours for real class labels returned by a future model. */
export const STRESS_CLASS_COLORS: Record<string, string> = {
  Healthy: '#16a34a',
  'Mild Stress': '#eab308',
  'Moderate Stress': '#f97316',
  'Severe Stress': '#dc2626',
};
