'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, Clock3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { API_ENDPOINTS, apiGet, getErrorMessage } from '@/lib/api';

export default function HistoryPage() {
  const [status, setStatus] = useState('Loading backend connection…');
  useEffect(() => {
    // The published Phase-1 backend does not document a prediction-history list route.
    // Do not populate this page with invented/mock runs.
    apiGet<unknown>(API_ENDPOINTS.health).then(() => setStatus('Backend is reachable, but a prediction-history/list endpoint is not yet available in the published Phase-1 API.'))
      .catch((error) => setStatus(getErrorMessage(error)));
  }, []);
  return <div className="mx-auto max-w-5xl space-y-7 px-4 py-10 sm:px-6 lg:px-8">
    <header><h1 className="text-3xl font-bold tracking-tight">History</h1><p className="mt-2 text-muted-foreground">Real prediction history will appear here when the backend provides a list endpoint.</p></header>
    <Card><CardHeader><CardTitle className="flex items-center gap-2"><Clock3 className="h-5 w-5"/>Prediction history</CardTitle></CardHeader><CardContent className="space-y-3"><div className="flex items-start gap-2 text-sm text-muted-foreground"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0"/>{status}</div><p className="text-xs text-muted-foreground">No sample predictions are displayed as real history. CSV export is disabled until a real history endpoint is available.</p></CardContent></Card>
  </div>;
}
