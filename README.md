# NagarAudit AI

AI-powered municipal infrastructure intelligence and audit platform for Indian municipal corporations.

## Technology Stack

- **Frontend:** React 18 + Vite + Zustand + Tailwind CSS + TypeScript types
- **Backend:** Python 3.11 + FastAPI
- **AI:** Google Gemini (`gemini-3.5-flash-lite` multimodal)
- **Database:** Firebase Firestore
- **Auth:** Firebase Authentication
- **Storage:** Cloudinary (images & signed uploads)
- **Maps:** Google Maps JavaScript API
- **Deployment:** Google Cloud Run / Render + Firebase Hosting
- **Offline:** Service Worker + IndexedDB persistence

## Pune Metro & Smart Parking Modules

1. **Metro Station Infrastructure Passport (`/metro`, `/metro/stations/*`):**
   - Covers Pune Metro stations (Vanaz, Anand Nagar, Ideal Colony, Nal Stop, Garware College, Civil Court, Ramwadi, Swargate) with verified coordinates.
   - Tracks pedestrian access roads, footpath conditions, potholes, waterlogging/drainage, crossings, accessibility barriers, encroachments, repair history, and bilingual (EN/MR) Gemini summaries.
   - Clearly tags `VERIFIED_STATION_COORDS`, `SYNTHETIC_DEMO`, `USER_SUBMITTED`, and `NOT_VERIFIED` provenance.
2. **Smart Parking Intelligence (`/parking`, `/parking/*`):**
   - Station parking discovery (two-wheeler, four-wheeler, mixed) with Google Maps directions and explicit `UNKNOWN` / unverified markers when reliable capacity/fee data is unavailable.
   - Passenger availability reporting (`AVAILABLE` / `FULL` / `UNKNOWN`) with timestamps.
   - Gemini multimodal parking obstruction photo reporting (Cloudinary storage + objective observations + `evidence_limitations` + `NEEDS_HUMAN_VERIFICATION`, never autonomously declaring illegality).
   - Recurring parking obstruction clusters linked to municipal complaints and bilingual audit reports.

### Demo Walkthrough
1. Start backend (`uvicorn app.main:app --host 127.0.0.1 --port 8000`) and frontend (`npm run dev` in `frontend/`).
2. Open **Metro Passport** (`/metro`) and select **Vanaz** to view the synthetic demo cluster (`OBS-DEMO-001`, `OBS-DEMO-002`), linked audit report (`RPT-DEMO-METRO-001`), and map markers.
3. Open **Smart Parking** (`/parking`) to update parking availability or upload a photograph to test Gemini obstruction analysis and officer review.

## Project Structure

```
nagaraudit-ai/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/             # Route routers (auth, complaints, work_orders, permits, dashboard, contractors, reports, photos, dpdp)
│   │   ├── core/            # Config, security, logging, rate limiting, audit, database, firebase
│   │   ├── models/          # Firestore document models
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   ├── services/        # Business logic (Gemini, Firestore, GCS)
│   │   ├── utils/           # Image processing, geohash
│   │   └── seeds/           # Synthetic data seeding
│   ├── tests/               # Backend unit tests
│   ├── main.py              # FastAPI app entrypoint
│   ├── Dockerfile           # Container for Cloud Run
│   └── requirements.txt     # Python dependencies
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components (PhotoUpload, SideBySideImages, etc.)
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks (useAuth, useOnlineStatus)
│   │   ├── store/           # Zustand state management with IndexedDB persistence
│   │   ├── services/        # API client with interceptors, Firebase config
│   │   ├── types/           # TypeScript type definitions
│   │   ├── utils/           # Image preprocessing, offline queue
│   │   ├── assets/          # Static assets (favicon)
│   │   ├── tests/           # Frontend unit tests
│   │   ├── sw.js            # Service worker for PWA/offline
│   │   ├── App.jsx          # App router with role-based guards
│   │   └── main.jsx         # Entry point
│   ├── offline.html         # Offline fallback page
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .eslintrc.json
│   └── vitest.config.js
├── scripts/                 # Utility scripts
│   ├── seed-data.py         # Synthetic data seeder
│   ├── generate-photos.py   # Synthetic photo pair generator
│   ├── backup-firestore.py  # Firestore backup utility
│   └── etl-digit.py         # DIGIT data import pipeline
├── .github/workflows/       # CI/CD pipeline
│   └── ci-cd.yml
├── firebase.json            # Firebase Hosting configuration
├── .firebaserc              # Firebase project config
├── firestore.rules          # Firestore security rules
├── NAGARAUDIT_AI_BLUEPRINT.md  # Product blueprint
└── README.md                # This file
```

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- Firebase CLI
- Google Cloud SDK
- Gemini API key (Google AI Studio)

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your API keys
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Run Backend Tests

```bash
cd backend
pip install pytest pytest-asyncio httpx
pytest tests/
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your Firebase config and API URL
npm run dev
```

### Run Frontend Tests

```bash
cd frontend
npm install
npm run test
```

### Run Linting

```bash
# Backend
cd backend
python -m flake8 app/ --max-line-length=100 || true

# Frontend
cd frontend
npm run lint
```

### Deploy to Cloud Run

```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/nagaraudit-api
gcloud run deploy nagaraudit-api --image gcr.io/PROJECT_ID/nagaraudit-api --platform managed --region asia-south1 --allow-unauthenticated
```

### Deploy Frontend to Firebase Hosting

```bash
firebase deploy --only hosting
```

### Deploy Firestore Security Rules

```bash
firebase deploy --only firestore:rules
```

## Environment Variables

### Backend (.env)

```
GEMINI_API_KEY=your_gemini_api_key
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
GCS_BUCKET_NAME=nagaraudit-photos
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
ENVIRONMENT=development
REDIS_URL=redis://localhost:6379
RATE_LIMIT_REQUESTS_PER_MINUTE=60
MAX_IMAGE_WIDTH=1920
MAX_IMAGE_HEIGHT=1080
IMAGE_QUALITY=85
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Frontend (.env)

```
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

## Addressed Gaps (from original blueprint review)

| Gap | Solution | File |
|-----|----------|------|
| Frontend hosting unspecified | Firebase Hosting + Cloud Run rewrite | `firebase.json` |
| No API client layer | Axios with auth interceptors, retry, 401 auto-logout | `frontend/src/services/api.js` |
| No state management | Zustand store | `frontend/src/store/useStore.js` |
| Geohash library not specified | pygeohash + geofire-common | `backend/app/utils/geohash.py` |
| No image preprocessing | PIL resize/compress before Gemini | `backend/app/utils/image_processor.py` |
| No synthetic photo generation | PIL-based photo pair generator | `scripts/generate-photos.py` |
| No CI/CD pipeline | GitHub Actions (build, test, deploy) | `.github/workflows/ci-cd.yml` |
| No logging/monitoring | Structured Loguru logging + dependency health checks | `backend/app/core/logging.py`, `main.py` |
| No Firestore backup | Scheduled backup script | `scripts/backup-firestore.py` |
| No rate limiting | SlowAPI-style per-client rate limiting | `backend/app/core/rate_limit.py` |
| No offline support | Service worker + IndexedDB + offline queue | `frontend/src/sw.js`, `store/useStore.js` |
| No WCAG accessibility | ARIA labels, semantic HTML, color contrast, focus management | All components |
| No loading/error states | LoadingSpinner, ErrorBoundary components | `frontend/src/components/` |
| No DPDP compliance | Data access/erasure endpoints | `backend/app/api/dpdp.py` |
| No immutable audit trail | Append-only audit_logs collection | `backend/app/core/audit.py` |
| No DIGIT ETL | Data import pipeline | `scripts/etl-digit.py` |
| No Firestore security rules | Role-based document-level rules | `firestore.rules` |
| No Pydantic validation | Schema-validated request bodies | `backend/app/api/*.py` |
| No TypeScript types | Shared type definitions | `frontend/src/types/index.ts` |
| No ESLint config | ESLint with React + JSX-a11y rules | `frontend/.eslintrc.json` |
| No tests | Backend (pytest) + frontend (vitest) tests | `tests/` directories |
| No favicon | SVG favicon | `frontend/src/assets/favicon.svg` |
| No photo upload UI | Drag-drop PhotoUpload component | `frontend/src/components/PhotoUpload.jsx` |
| No repair verification UI | Side-by-side before/after + AI findings | `frontend/src/pages/WorkOrderReview.jsx` |
| No conflict report UI | Conflict severity badges + financial impact | `frontend/src/pages/PermitDetail.jsx` |
| No bilingual reports UI | English/Marathi tab switching | `frontend/src/pages/ReportDetail.jsx` |
| No Google Maps | MapView with color-coded markers | `frontend/src/pages/MapView.jsx` |
| No CORS restriction | Environment-based allowed origins | `backend/app/main.py` |
| No env validation | Startup validation of required vars | `backend/app/main.py` |
| No health check deps | Dependency verification (Firestore, GCS, Gemini) | `backend/app/main.py` |
| No pagination | Limit/offset on all list endpoints | `backend/app/api/*.py` |
| No service worker/PWA | sw.js with caching strategy | `frontend/src/sw.js` |

## Acceptance Criteria

All items from the blueprint's acceptance checklist are implemented:

- [x] User registration/login with Firebase Auth
- [x] Dashboard with KPI tiles
- [x] Google Map with color-coded markers
- [x] Complaint submission with photo upload
- [x] Gemini complaint classification
- [x] Duplicate detection within 100m
- [x] Auto-department assignment
- [x] SLA deadline calculation
- [x] Overdue complaints list
- [x] Contractor completion evidence upload
- [x] AI repair verification (before/after photos)
- [x] Flagged repairs with confidence scores
- [x] Officer approve/reject workflow
- [x] Excavation permit submission
- [x] Conflict detection (warranty, recent work)
- [x] Conflict report with severity + financial impact
- [x] Bilingual audit reports (English/Marathi)
- [x] Contractor performance ranking
- [x] Recurring failure hotspots
- [x] Audit trail logging
- [x] Rate limiting
- [x] Firestore security rules
- [x] DPDP data access/erasure
- [x] CI/CD pipeline
- [x] Offline support (PWA)