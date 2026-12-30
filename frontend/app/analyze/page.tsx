'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MapPin, UploadCloud, LocateFixed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { FileUpload } from '@/components/site/file-upload';
import { LocationPicker } from '@/components/site/location-picker';
import { API_ENDPOINTS, apiGet, apiPostJson, getErrorMessage, uploadAsset } from '@/lib/api';

type Mode = 'image' | 'location';
type Point = { lat: number; lng: number };

function objectValue(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function firstValue(data: Record<string, unknown>, keys: string[]): unknown {
  const entry = Object.entries(data).find(([key, value]) => keys.includes(key.toLowerCase()) && value !== null && value !== undefined);
  return entry?.[1];
}

export default function AnalyzePage() {
  const [modelsMessage, setModelsMessage] = useState('Checking registered backend models…');
  useEffect(() => {
    apiGet<unknown>(API_ENDPOINTS.models).then(data => setModelsMessage(`Backend models response: ${JSON.stringify(data)}`)).catch(error => setModelsMessage(getErrorMessage(error)));
  }, []);

  const [mode, setMode] = useState<Mode>('image');
  const [file, setFile] = useState<File | null>(null);
  const [locationName, setLocationName] = useState('');
  const [point, setPoint] = useState<Point | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [uploadedAsset, setUploadedAsset] = useState<Record<string, unknown> | null>(null);
  const [prediction, setPrediction] = useState<unknown>(null);
  const [fieldResponse, setFieldResponse] = useState<unknown>(null);

  async function handleImageUpload() {
    if (!file) { setMessage('Please select a wheat image first.'); return; }
    setBusy(true); setMessage(null); setUploadedAsset(null); setPrediction(null);
    try {
      const asset = await uploadAsset<Record<string, unknown>>(file);
      setUploadedAsset(asset);
      const id = asset.asset_id ?? asset.id;
      if (!id) {
        setMessage('The image was uploaded, but the backend response did not include asset_id or id. Prediction was not requested.');
        return;
      }
      const result = await apiPostJson<unknown>(API_ENDPOINTS.predictions, { asset_id: id });
      setPrediction(result);
    } catch (error) { setMessage(getErrorMessage(error)); }
    finally { setBusy(false); }
  }

  async function handleLocationSave() {
    if (!locationName.trim() && !point) { setMessage('Enter a city/village/field name or select a point on the map.'); return; }
    setBusy(true); setMessage(null); setFieldResponse(null);
    const payload: Record<string, unknown> = { name: locationName.trim() || 'Selected map location', crop: 'Wheat' };
    if (point) { payload.latitude = point.lat; payload.longitude = point.lng; }
    try { setFieldResponse(await apiPostJson<unknown>(API_ENDPOINTS.fields, payload)); }
    catch (error) { setMessage(`Location save request: ${getErrorMessage(error)} The backend may require coordinates or different field names; confirm its field schema if it returns 422.`); }
    finally { setBusy(false); }
  }

  function useCurrentLocation() {
    setMessage(null);
    if (!navigator.geolocation) { setMessage('Location access is not supported by this browser.'); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      position => { setPoint({ lat: Number(position.coords.latitude.toFixed(6)), lng: Number(position.coords.longitude.toFixed(6)) }); setBusy(false); },
      error => { setMessage(error.message || 'Could not access your current location.'); setBusy(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const predictionObject = objectValue(prediction);
  const label = predictionObject ? firstValue(predictionObject, ['class_label', 'stress_class', 'label', 'predicted_class', 'prediction']) : undefined;
  const confidence = predictionObject ? firstValue(predictionObject, ['confidence', 'confidence_score', 'probability']) : undefined;

  return <div className="mx-auto max-w-5xl space-y-7 px-4 py-10 sm:px-6 lg:px-8">
    <header><h1 className="text-3xl font-bold tracking-tight">Analyze</h1><p className="mt-2 max-w-2xl text-muted-foreground">Choose an image workflow or record a field location. Results appear only when the backend returns real data.</p></header>
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Analysis type">
      <Button variant={mode === 'image' ? 'default' : 'outline'} onClick={() => { setMode('image'); setMessage(null); }}><UploadCloud className="mr-2 h-4 w-4" />Image-based analysis</Button>
      <Button variant={mode === 'location' ? 'default' : 'outline'} onClick={() => { setMode('location'); setMessage(null); }}><MapPin className="mr-2 h-4 w-4" />Location-based analysis</Button>
    </div>

    {mode === 'image' ? <Card><CardHeader><CardTitle>Upload wheat image</CardTitle></CardHeader><CardContent className="space-y-5">
      <p className="text-sm text-muted-foreground">Select a PNG, JPG or TIFF image. The actual file is sent using multipart/form-data.</p>
      <FileUpload onFileChange={next => { setFile(next); setUploadedAsset(null); setPrediction(null); setMessage(null); }} />
      <Button onClick={handleImageUpload} disabled={busy || !file}>{busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</> : 'Upload image and request prediction'}</Button>
      {uploadedAsset && <Alert><CheckCircle2 className="h-4 w-4" /><AlertTitle>File upload response (not a prediction)</AlertTitle><AlertDescription><pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(uploadedAsset, null, 2)}</pre></AlertDescription></Alert>}
      {prediction !== null && <Alert><CheckCircle2 className="h-4 w-4" /><AlertTitle>Backend prediction response</AlertTitle><AlertDescription>
        {label !== undefined && <p className="mt-2"><strong>Class:</strong> {String(label)}</p>}
        {confidence !== undefined && <p><strong>Confidence:</strong> {typeof confidence === 'number' && confidence <= 1 ? `${(confidence * 100).toFixed(1)}%` : String(confidence)}</p>}
        <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(prediction, null, 2)}</pre>
      </AlertDescription></Alert>}
      <div className="rounded-lg border bg-muted/30 p-3"><p className="text-sm font-medium">Backend model availability</p><p className="mt-1 break-words text-xs text-muted-foreground">{modelsMessage}</p></div>
    </CardContent></Card> : <Card><CardHeader><CardTitle>Select field location</CardTitle></CardHeader><CardContent className="space-y-4">
      <div className="space-y-2"><label htmlFor="location-name" className="text-sm font-medium">City, village or field name (optional if map pin is selected)</label><input id="location-name" className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={locationName} onChange={e => setLocationName(e.target.value)} placeholder="e.g. Faisalabad or UAF wheat field" /></div>
      <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={useCurrentLocation} disabled={busy}><LocateFixed className="mr-2 h-4 w-4" />Use my current location</Button></div>
      <p className="text-sm text-muted-foreground">You can enter a place name, click the map to place a pin, or use your device location. Latitude and longitude sync when a point is selected.</p>
      <LocationPicker value={point} onChange={setPoint} />
      <div className="grid gap-3 sm:grid-cols-2"><div><label className="text-xs text-muted-foreground">Latitude</label><input readOnly value={point?.lat ?? ''} className="h-10 w-full rounded-md border bg-muted px-3 text-sm" /></div><div><label className="text-xs text-muted-foreground">Longitude</label><input readOnly value={point?.lng ?? ''} className="h-10 w-full rounded-md border bg-muted px-3 text-sm" /></div></div>
      <Button onClick={handleLocationSave} disabled={busy || (!locationName.trim() && !point)}><MapPin className="mr-2 h-4 w-4" />{busy ? 'Saving…' : 'Save location'}</Button>
      {fieldResponse !== null && <Alert><CheckCircle2 className="h-4 w-4" /><AlertTitle>Backend location response</AlertTitle><AlertDescription><pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(fieldResponse, null, 2)}</pre></AlertDescription></Alert>}
      <p className="text-xs text-muted-foreground">Location capture is not satellite analysis. NDVI, NDWI and temperature are not shown unless a real data API supplies them.</p>
    </CardContent></Card>}

    {message && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertTitle>Information</AlertTitle><AlertDescription>{message}</AlertDescription></Alert>}
    <p className="text-xs text-muted-foreground">Research prototype only. An uploaded file or saved location does not mean an AI prediction or satellite analysis has been made.</p>
  </div>;
}
