# Frontend ↔ FastAPI integration notes

## Backend routes used

- `GET /health` — connection check on History page.
- `GET /api/v1/fields` — list saved fields on Field Map page.
- `POST /api/v1/fields` — create a field from the selected map point (provisional JSON: `name`, `crop`, `latitude`, `longitude`; confirm exact Pydantic field names with backend owner).
- `POST /api/v1/assets` — upload the actual selected image as multipart/form-data field `file`.
- `POST /api/v1/csv-uploads` — upload CSV as multipart/form-data field `file`.
- `GET /api/v1/models` — show the backend model registry.
- `POST /api/v1/predictions` — called with `{ "asset_id": "..." }`; backend README states this is reserved for future AI model integration. A 501 response is shown as unavailable; no mock prediction is substituted.

## Configure

Copy `.env.local.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` to the running FastAPI base URL, e.g. `http://127.0.0.1:8000`. Restart Next.js after changing the environment file.

## Important contract items to confirm with backend owner

1. Confirm the multipart field name for image and CSV uploads (`file` is currently used).
2. Confirm the field-create JSON schema; the current form sends `name`, `crop`, `latitude`, and `longitude` as a provisional payload.
3. Confirm the upload response's asset identifier (`asset_id` or `id`).
4. Confirm the prediction request/response schema when the model is integrated. The published Phase-1 README says predictions are reserved and not enabled.
5. A location-based satellite analysis endpoint and a prediction-history list endpoint are not documented in the published Phase-1 API, so the UI does not invent either feature.

No NDVI/NDWI/temperature values or model predictions are fabricated in the updated Analyze and History workflows.
