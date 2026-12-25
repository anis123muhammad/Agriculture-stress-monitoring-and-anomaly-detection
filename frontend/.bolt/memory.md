# Project memory

## Product intent & audience

- "AgriSense" dashboard — Agriculture Stress Monitoring & Anomaly Detection, initial scope: wheat water-stress monitoring; university research project.
- Five pages: Overview, Analyze, Field Map, History, About.
- Phase 1 = frontend UI only; no ML model built or trained. All data is clearly labelled mock JSON; no invented predictions.
- Audience: academic evaluators / researchers; expects a production-quality, professional, responsive UI with a research-prototype disclaimer visible throughout.

## Brand personality & voice

- Scientific, credible, transparent; mock data and demo limitations always flagged.

## Visual design & UX direction

- Green earth-tone agricultural theme; sticky navbar collapsing to hamburger on mobile; footer with disclaimer.
- Analyze page: crop selector (Wheat), field selector, date + season inputs, drag-and-drop upload validated by type (GeoTIFF/PNG/JPEG/JSON/CSV) and 10 MB size limit, loading skeletons, error alert.
- Result cards: stress class, anomaly score, model confidence, warnings. Recharts charts: NDVI/NDWI/soil-moisture, anomaly-score trend with alert threshold line.
- Field Map: Leaflet (dynamic client-only import; stylesheet imported statically), four colour-coded sample fields with popups (variety, area, mock status) plus details table.
- History: searchable/filterable mock runs table, anomaly bar chart, CSV export placeholder. About: scope, methodology pipeline, Phase 1–4 roadmap, references.
- Accessibility: labelled charts/maps; fully mobile responsive.
- Shared filter bar keeps field/date/season selections consistent across pages.

## Decisions, constraints & rationale

- Stack: Next.js (App Router), React, TypeScript, Tailwind, shadcn/ui, lucide-react icons; Recharts and Leaflet added as needed.
- Leaflet pinned to a release compatible with the project's React version (latest wrapper conflicted).
- SWC minification disabled in next.config (WASM SWC minifier corrupted a dependency during page-data collection).
- Client-only loading for Leaflet to avoid SSR `window` errors during prerender.
- FastAPI prep: all analysis requests go through a single API layer using `NEXT_PUBLIC_API_URL` env var; graceful fallback to mock data with simulated delay when backend absent — Phase 2 requires only pointing the env var at the server.
- Global UI/tooling instructions exist in `.bolt/prompt` and are followed (not restated here).

## Open questions & assumptions

- Mock sample field coordinates/labels are illustrative; real field data to come later.
- CSV export in History is a placeholder, not implemented.
- Phase 2 backend contract (endpoints, payload shapes) not yet defined — API layer abstracts this.
- File upload currently validates only type/size; actual file parsing/processing deferred to backend.