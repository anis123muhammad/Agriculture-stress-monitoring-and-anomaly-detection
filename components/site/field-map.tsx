'use client';

import { useState } from 'react';
import { LocationPicker } from '@/components/site/location-picker';

/** A neutral location picker with no invented sample-field markers or stress labels. */
export function FieldMap() {
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null);
  return <div className="space-y-3"><LocationPicker value={point} onChange={setPoint} />{point && <p className="text-sm">Selected coordinates: {point.lat}, {point.lng}</p>}</div>;
}
