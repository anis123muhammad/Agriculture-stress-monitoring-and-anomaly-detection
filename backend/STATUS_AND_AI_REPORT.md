# Backend, Database and AI Technology Review

**Project:** Agriculture Stress Monitoring & Anomaly Detection  
**Scope:** Phase 1 backend readiness before trained-model integration  
**Review date:** 30 December 2026

## 1. Executive summary

The submitted backend already contains the six-table SQLAlchemy schema, an initial Alembic migration, FastAPI routes, local upload storage, CSV validation, and a six-test baseline suite. The backend is a Phase 1 API/data foundation. It does not currently perform real crop-stress classification, anomaly detection, satellite analysis, or image inference.

Changes in this review add image-file retrieval, paginated asset/CSV history endpoints, explicit ORM relationships, a unique model-name/version constraint, and prediction lookup indexes. The test suite now contains eight tests.

## 2. Technology currently present

| Technology | Evidence / role |
|---|---|
| Python | Backend implementation language |
| FastAPI | REST API and Swagger/OpenAPI documentation |
| Uvicorn | ASGI server listed in requirements |
| SQLAlchemy 2 | ORM models and database access |
| PostgreSQL | Intended production database |
| psycopg 3 | PostgreSQL driver declared in requirements |
| Alembic | Database migration management |
| Pydantic / pydantic-settings | Request/response validation and environment configuration |
| Pandas | Declared dependency; no active pandas-based inference pipeline found in the reviewed backend files |
| python-multipart | Multipart file upload support |
| pytest / httpx | API test suite |

The project README lists Logistic Regression, Random Forest, XGBoost and Isolation Forest as candidate research models. The reviewed backend does not contain their training or inference implementation. Its requirements file also does not include scikit-learn or XGBoost, and no model-weight/artifact file or model loader was found in the submitted backend tree.

**Conclusion:** these are planned/candidate ML approaches, not currently integrated AI models. `POST /api/v1/predictions` intentionally returns HTTP 501 until the AI team supplies a tested artifact and preprocessing specification.

## 3. Database schema review

Six tables are defined in both SQLAlchemy and the initial migration:

1. `fields` — registered plots, crop and geographic information.
2. `uploaded_assets` — image/file metadata and relative storage path.
3. `csv_uploads` — upload metadata, row counts and validation report.
4. `observations` — dated environmental/agricultural measurements.
5. `model_versions` — model registry metadata and JSON configuration/labels/metrics.
6. `predictions` — model output and references to source records.

The migration and ORM definitions agree on the principal six-table structure and foreign-key links. JSON columns use PostgreSQL JSONB through a SQLAlchemy dialect variant. The model includes a few more explicit names than the mentor's summary, including `file_size_bytes`, `temperature_c`, `model_type` and `prediction_status`.

Improvements added:

- Explicit ORM relationships for fields, assets, CSV uploads, observations, models and predictions.
- Unique constraint on `(model_name, version)` to avoid duplicate model registry versions.
- Indexes on prediction creation time and model reference for common history/model lookups.

Still requiring a real PostgreSQL check:

- Confirm the `wheat_stress` database and credentials on the target machine/server.
- Run `alembic current` and `alembic upgrade head` against the approved database after a backup and target confirmation.
- Inspect the live table definitions, constraints, indexes and Alembic revision.
- Confirm the database account has the required permissions.

A successful SQLite migration check is not proof that the team's PostgreSQL database has been migrated.

## 4. API contract currently available

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health check |
| POST | `/api/v1/fields` | Create a field |
| GET | `/api/v1/fields` | List fields |
| GET | `/api/v1/fields/{field_id}` | Field detail |
| POST | `/api/v1/assets` | Upload image/file metadata and store image bytes |
| GET | `/api/v1/assets` | Paginated asset history (`offset`, `limit`) |
| GET | `/api/v1/assets/{asset_id}` | Asset metadata |
| GET | `/api/v1/assets/{asset_id}/file` | Retrieve stored image bytes |
| POST | `/api/v1/csv-uploads` | Upload, validate and record CSV |
| GET | `/api/v1/csv-uploads` | Paginated CSV upload history (`offset`, `limit`) |
| GET | `/api/v1/csv-uploads/{upload_id}` | CSV upload detail and validation summary |
| GET | `/api/v1/models` | Registered model list |
| POST | `/api/v1/predictions` | Deliberately disabled; returns 501 until model integration |

### Image upload flow

The frontend sends a multipart/form-data request to `POST /api/v1/assets` with `file` and optional `field_id`, `image_type`, `source` and `licence`. The backend validates the extension and configured maximum size, stores the bytes under local storage, writes the metadata row to `uploaded_assets`, and returns an asset ID and metadata. The frontend can retrieve metadata using `GET /api/v1/assets/{asset_id}` and the actual file using `GET /api/v1/assets/{asset_id}/file`.

### CSV upload flow

The frontend sends a multipart/form-data request to `POST /api/v1/csv-uploads` with `file` and optional `field_id`. The backend validates CSV headers and row values, stores the CSV file, saves the upload summary and validation report, and creates `observations` for valid rows when a valid field is associated. This is data ingestion/validation, not AI inference.

## 5. Local verification performed for this review

- Python source compilation: passed.
- API tests: **8 passed** using the test suite's SQLite test database and a temporary SQLite URL for application startup.
- Alembic migration chain: initial migration plus the new migration successfully applied to a clean SQLite verification database; current revision reported as `7a21c9d4b610`.
- PostgreSQL: not verified in this review environment. The uploaded `.env` points to localhost, which is not the user's actual machine/database from this isolated environment.

The first test attempt without overriding the environment failed during collection because `psycopg` was unavailable in the review runtime. The project `requirements.txt` already declares `psycopg[binary]`; install the requirements in the user's backend virtual environment before running against PostgreSQL.

## 6. Remaining actions before mentor sign-off

1. On the developer's machine, activate the backend `.venv` and install `requirements.txt`.
2. Verify `.env` locally; do not commit or share real credentials.
3. Confirm the database target and take a backup before running migrations.
4. Run `alembic current`, `alembic upgrade head`, and `alembic current` against PostgreSQL.
5. Start Uvicorn and verify `/health` and `/docs`.
6. Run all eight tests in the developer's environment.
7. Share the endpoint contract with the frontend developer and test real browser-origin CORS requests.
8. Plan persistent storage/backups if the backend is deployed to an ephemeral host; local disk storage alone is not durable on every hosting platform.
9. Decide and document the exact one-source-input rule for future prediction records before enabling inference.
10. Integrate the trained model only after the AI team provides its artifact, expected input schema, preprocessing, class-label mapping and evaluation evidence.

## 7. Out of scope

Model training, model weights, real inference, 15-class mapping, satellite data ingestion, NDVI/NDMI generation from imagery, and live remote-sensing predictions remain out of scope until the required data/model pipeline is supplied and approved.
