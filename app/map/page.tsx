'use client';

import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LocationPicker } from '@/components/site/location-picker';
import { API_ENDPOINTS, apiGet, getErrorMessage } from '@/lib/api';

export default function FieldMapPage() {
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [fields, setFields] = useState<unknown>(null);
  const [fieldsMessage, setFieldsMessage] = useState('Loading saved backend fields…');
  useEffect(() => { apiGet<unknown>(API_ENDPOINTS.fields).then((data) => { setFields(data); setFieldsMessage('Saved fields returned by FastAPI'); }).catch((error) => setFieldsMessage(getErrorMessage(error))); }, []);
  return <div className="mx-auto max-w-7xl space-y-7 px-4 py-10 sm:px-6 lg:px-8">
    <header><h1 className="text-3xl font-bold tracking-tight">Field Map</h1><p className="mt-2 max-w-2xl text-muted-foreground">Select a location by clicking the map. No sample field markers or unverified stress indicators are displayed.</p></header>
    <Card><CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary"/>Choose a field point</CardTitle></CardHeader><CardContent className="space-y-4"><LocationPicker value={point} onChange={setPoint}/>{point ? <p className="text-sm">Selected coordinates: <strong>{point.lat}, {point.lng}</strong></p> : <p className="text-sm text-muted-foreground">No point selected yet. Click the map to add a pin.</p>}<div className="border-t pt-4"><h2 className="font-semibold">Backend fields</h2><p className="mt-1 text-sm text-muted-foreground">{fieldsMessage}</p>{fields !== null && <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-all rounded bg-muted p-3 text-xs">{JSON.stringify(fields, null, 2)}</pre>}</div></CardContent></Card>
  </div>;
}
