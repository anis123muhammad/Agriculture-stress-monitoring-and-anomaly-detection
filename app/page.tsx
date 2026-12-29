import Link from 'next/link';
import { ArrowRight, ChartSpline, Droplets, FlaskConical, Map as MapIcon, Satellite, ShieldAlert, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const FEATURES = [
  { icon: Satellite, title: 'Image-based workflow', body: 'Upload a wheat image and send the actual file to the backend. A stress label is shown only when a real model response is returned.' },
  { icon: MapIcon, title: 'Location selection', body: 'Enter a city, village or field name, or select a point on the map and capture its coordinates.' },
  { icon: ShieldAlert, title: 'Anomaly detection', body: 'Anomaly results will be displayed when a verified backend analysis service is available.' },
  { icon: ChartSpline, title: 'Research outputs', body: 'Confidence, stress class and other metrics are reserved for actual model/API responses.' },
  { icon: Upload, title: 'Data upload', body: 'The upload workflow validates image type and size and sends the selected file as multipart form data.' },
  { icon: FlaskConical, title: 'Research-first', body: 'This Phase 1 frontend does not invent AI predictions or claim that sample satellite values are real.' },
];

export default function OverviewPage() {
  return (
    <div>
      <section className="border-b bg-gradient-to-b from-secondary/60 to-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"><Droplets className="h-3.5 w-3.5" aria-hidden /> Wheat water-stress monitoring · Phase 1</span>
              <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">Agriculture Stress Monitoring &amp; <span className="text-primary">Anomaly Detection</span></h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">A research frontend for wheat image uploads and field-location capture. Real stress analysis will be displayed only after the backend model and data services are available.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg"><Link href="/analyze">Open analysis <ArrowRight className="ml-2 h-4 w-4" aria-hidden /></Link></Button>
                <Button asChild size="lg" variant="outline"><Link href="/map"><MapIcon className="mr-2 h-4 w-4" aria-hidden />Select field location</Link></Button>
              </div>
              <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground"><FlaskConical className="h-3.5 w-3.5" aria-hidden /> University research prototype · no real predictions displayed</p>
            </div>
            <Card className="border-2"><CardHeader><CardTitle className="text-base">Analysis service status</CardTitle></CardHeader><CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">AI inference is not part of this Phase 1 frontend. Uploading an image does not mean that a prediction has been generated.</p>
              <div className="rounded-lg border bg-muted/40 p-4"><p className="font-semibold">No verified prediction available</p><p className="mt-1 text-sm text-muted-foreground">When the backend returns a real model result, its class label, confidence and available details can be shown dynamically.</p></div>
              <Button asChild variant="outline" className="w-full"><Link href="/analyze">Go to Analyze <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </CardContent></Card>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"><h2 className="text-2xl font-bold tracking-tight">Platform workflows</h2><p className="mt-2 max-w-2xl text-muted-foreground">The Phase 1 interface is prepared for future backend and AI model integration.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{FEATURES.map(({ icon: Icon, title, body }) => <Card key={title} className="transition-shadow hover:shadow-md"><CardHeader className="pb-2"><span className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary"><Icon className="h-5 w-5" aria-hidden /></span><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent><p className="text-sm leading-relaxed text-muted-foreground">{body}</p></CardContent></Card>)}</div>
      </section>
    </div>
  );
}
