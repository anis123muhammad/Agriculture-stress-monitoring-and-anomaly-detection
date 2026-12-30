import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CircleCheck,
  CircleDashed,
  Database,
  FlaskConical,
  Layers,
  Satellite,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Project scope, methodology and roadmap for the AgriSense agriculture stress monitoring research prototype.',
};

const PIPELINE = [
  {
    icon: Satellite,
    title: '1. Data sources',
    body: 'Satellite imagery (e.g. Sentinel-2 style indices) and on-field sensor readings for the sample wheat plots: NDVI, NDWI, soil moisture, temperature and rainfall.',
  },
  {
    icon: Database,
    title: '2. Preprocessing',
    body: 'Cloud masking, index computation, resampling to a common grid and aligning observations to the field boundaries and sowing calendar.',
  },
  {
    icon: BrainCircuit,
    title: '3. Detection models',
    body: 'A classifier assigns a water-stress class; an anomaly detector scores how unusual each observation is against the field baseline. Built in Phase 2.',
  },
  {
    icon: Layers,
    title: '4. Delivery',
    body: 'A FastAPI service exposes predictions to this dashboard: stress class, anomaly score, confidence and warnings per field and date.',
  },
];

const ROADMAP = [
  { label: 'Phase 1 — frontend UI with mock prediction values removed', done: true },
  { label: 'Phase 2 — FastAPI foundation: fields, asset upload, CSV validation and model registry', done: true },
  { label: 'Next — confirm request/response schemas and connect real field and upload workflows', done: false },
  { label: 'Later — trained AI model, real predictions and verified satellite data', done: false },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">About the project</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
          AgriSense is a university research project on{' '}
          <strong className="text-foreground">Agriculture Stress Monitoring &amp; Anomaly
          Detection</strong>. The initial scope is{' '}
          <strong className="text-foreground">wheat water-stress monitoring</strong>:
          detecting when sample wheat fields show signs of water stress and
          flagging anomalous readings so researchers can investigate further.
        </p>
      </header>

      <Alert>
        <FlaskConical className="h-4 w-4" aria-hidden />
        <AlertTitle>Research prototype disclaimer</AlertTitle>
        <AlertDescription>
          This website is a Phase 1 research prototype. No machine-learning model
          has been integrated and no real satellite analysis is currently
          produced. Sample prediction values and field markers are not displayed.
          Nothing here should be used for real farm or irrigation decisions.
        </AlertDescription>
      </Alert>

      <section aria-labelledby="pipeline">
        <h2 id="pipeline" className="text-2xl font-bold tracking-tight">Methodology pipeline</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {PIPELINE.map(({ icon: Icon, title, body }) => (
            <Card key={title}>
              <CardHeader className="pb-2">
                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <CardTitle className="text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="roadmap">
        <h2 id="roadmap" className="text-2xl font-bold tracking-tight">Roadmap</h2>
        <Card className="mt-6">
          <CardContent className="pt-6">
            <ul className="space-y-4">
              {ROADMAP.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  {item.done ? (
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden />
                  ) : (
                    <CircleDashed className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
                  )}
                  <span className={item.done ? 'font-medium' : 'text-muted-foreground'}>{item.label}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="tech">
        <h2 id="tech" className="text-2xl font-bold tracking-tight">Built with</h2>
        <Card className="mt-6">
          <CardContent className="pt-6">
            <ul className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
              <li><strong className="text-foreground">Next.js + React + TypeScript</strong> — pages and interactivity</li>
              <li><strong className="text-foreground">Tailwind CSS + shadcn/ui</strong> — design system and accessibility</li>
              <li><strong className="text-foreground">Recharts</strong> — interactive trend and anomaly charts</li>
              <li><strong className="text-foreground">Leaflet + OpenStreetMap</strong> — user-selected field location</li>
              <li><strong className="text-foreground">FastAPI + PostgreSQL</strong> — Phase 1 backend foundation; prediction integration is pending</li>
            </ul>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="references" className="pb-4">
        <h2 id="references" className="text-2xl font-bold tracking-tight">Suggested references</h2>
        <Card className="mt-6">
          <CardContent className="pt-6">
            <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Remote sensing of vegetation health using spectral vegetation indices (NDVI, NDWI).</li>
              <li>Crop water-stress detection from multi-temporal satellite imagery.</li>
              <li>Anomaly detection methods for agricultural time series.</li>
            </ul>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <BookOpen className="h-4 w-4" aria-hidden />
              Citations to be finalised with the project supervisor in Phase 2.
            </p>
          </CardContent>
        </Card>
      </section>

      <div className="flex flex-wrap gap-3 border-t pt-6">
        <Button asChild>
          <Link href="/analyze">
            Try the analysis flow
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/map">Select field location</Link>
        </Button>
      </div>
    </div>
  );
}
