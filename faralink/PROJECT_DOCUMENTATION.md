# Faralink — Project Documentation

**Faralink** is a Progressive Web App (PWA) and cloud platform that connects long-range wireless field gateways (`FRLNK-GW_1.x`) to a real-time agricultural monitoring dashboard. The app ingests soil, atmospheric, and nutrient telemetry, runs an AI service layer to diagnose environmental risk, and serves step-by-step recovery instructions to farmers via a mobile-first interface.

---

## Table of Contents

1. [Product Overview](#product-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Local Setup & Running](#local-setup--running)
5. [API Reference](#api-reference)
6. [Database Schema](#database-schema)
7. [Deployment](#deployment)
8. [Extensibility](#extensibility)

---

## Product Overview

### Problem

Traditional farming faces decreasing crop yields, quality degradation, and financial loss due to unpredictable environmental factors:
- Extreme weather and temperature spikes
- Humidity-driven fungal disease
- Soil degradation and nutrient imbalances
- Late detection of drift → late corrective action → yield loss

### Solution

**Faralink** provides:
- **Real-time field monitoring** via low-power, long-range wireless gateways
- **AI-driven diagnosis** that identifies environmental anomalies the moment a sensor reading is out of range
- **Structured mitigation steps** delivered to farmers in plain language, mobile-first interface designed for use in the field, on tablets or phones, in direct sunlight

### Target Audience

- Farmers (any scale) who lack advanced monitoring infrastructure
- Agricultural field managers and agronomists
- Students studying precision agriculture

### Monetization

**Freemium SaaS model:**
- **Free tier:** 1 gateway, local server monitoring, basic telemetry storage
- **Cloud tier (paid):** Unlimited gateways, multi-tenant data isolation, custom AI reports, cloud backups

---

## Technology Stack

### Frontend
- **React 18** with TypeScript (strict mode)
- **Vite** (build tool; ~HMR in dev, ~100ms cold start)
- **Tailwind CSS 3.4** (mobile-first utility-first styling; custom design tokens)
- **Vite PWA Plugin** (service workers, offline caching, manifest auto-generation)
- **React Router v6** (client-side routing)

**Why this stack?**
- React + TS: Mature, type-safe, excellent mobile library ecosystem
- Vite: Industry-standard for React; fast builds; native ESM
- Tailwind: Constraint-based design; visible in direct sunlight (high contrast tokens)
- PWA: Farmers often work in areas with poor 4G/5G coverage; offline-first data cache ensures dashboard is accessible
- React Router: Lightweight; clean URL-driven UX for field tablets

### Backend
- **Python 3.11+** (async-ready runtime)
- **Flask 3.0** with Blueprints (modular route organization)
- **SQLAlchemy 2.0** (ORM; async support ready; SQL injection protection via parameterized queries)
- **Flask-JWT-Extended** (OAuth2-style token auth; refresh tokens)
- **Flask-CORS** (cross-origin requests; dev/prod config)
- **Flask-Limiter** (rate limiting; protects ingestion endpoints)

**Database:**
- **SQLite** (development; included)
- **PostgreSQL 14+** (production; set via `DATABASE_URL` env var)

**Why this stack?**
- Python: Mature; rich data science/ML ecosystem (for future custom LLM integration)
- Flask: Lightweight; doesn't impose structure; works well for IoT → REST API pattern
- SQLAlchemy: Industry standard; multi-dialect support; lazy loading, query optimization
- JWT: Stateless auth; no session table; scales to cloud
- Limiter: Built-in; prevents sensor-spam DOS
- SQLite→Postgres: Zero-effort local dev; production-grade database swap

### Security & Compliance
- **GDPR-compliant consent banner** (user consent timestamp stored; data export/delete flows stubbed)
- **Input sanitization** (Bleach library; bounded numeric ranges to prevent overflow attacks)
- **Rate limiting** (200 requests/hour general; 120 requests/minute for sensor ingestion)
- **Multi-tenant data isolation** (every record scoped by `tenant_id`; queries enforce tenant boundary even if user code has bugs)
- **JWT refresh tokens** (8-hour access token TTL; 30-day refresh token TTL)

---

## Architecture

### System Diagram

```
┌─────────────────────────────────────────────────────┐
│                 Field Gateways                      │
│  FRLNK-GW_1.1 ··· FRLNK-GW_1.5                      │
│ (collect sensor data via LoRa/802.15.4)             │
└────────────────┬────────────────────────────────────┘
                 │ HTTP POST /api/areas/{id}/telemetry
                 ▼
       ┌─────────────────────────┐
       │   Faralink Cloud (AWS)  │
       ├─────────────────────────┤
       │  ┌──────────────────┐   │
       │  │  Flask API       │   │
       │  │  (auth, gateways,│   │
       │  │   telemetry)     │   │
       │  └────────┬─────────┘   │
       │           │             │
       │  ┌────────▼─────────┐   │
       │  │  ai_service.py   │   │ ← AI diagnosis layer
       │  │  (rule engine)   │   │
       │  └──────────────────┘   │
       │           │             │
       │  ┌────────▼─────────┐   │
       │  │ SQLAlchemy ORM   │   │
       │  │ (PostgreSQL)     │   │
       │  └──────────────────┘   │
       └─────────────────────────┘
           ▲                    ▲
           │ REST API           │ REST API
        (HTTP)              (HTTPS)
           │                    │
    ┌──────┴──────┐        ┌────┴──────┐
    │ Frontend Dev│        │ Production│
    │ (localhost) │        │ (PWA App) │
    └─────────────┘        └───────────┘
```

### Component Map

#### Backend (`/backend`)

```
app/
├── __init__.py              # App factory: create_app(config_name)
├── config.py                # Config classes: Development, Production, Testing
├── extensions.py            # Flask extension instances (db, jwt, cors, limiter)
├── models/
│   ├── user.py              # Tenant, User models (multi-tenant isolation)
│   ├── gateway.py           # Gateway, Area models (device + field zone)
│   ├── telemetry.py         # TelemetryLog model (sensor readings)
│   ├── recommendation.py    # AIRecommendation model (AI diagnosis + steps)
│   └── __init__.py
├── routes/
│   ├── auth.py              # /api/auth/* (register, login, refresh, consent)
│   ├── gateways.py          # /api/gateways/* (list/create gateways + areas)
│   ├── telemetry.py         # /api/areas/<id>/telemetry/* (ingest, latest, history)
│   └── __init__.py
├── services/
│   ├── ai_service.py        # generate_insight(reading) → Insight dict
│   └── __init__.py
└── utils/
    ├── errors.py            # APIError, register_error_handlers()
    ├── sanitize.py          # clean_text(), clean_float(), require_fields()
    └── tenancy.py           # current_user(), current_tenant_id(), scoped_or_404()

run.py                        # Flask app entry point
seed.py                       # Populate demo data (5 gateways, sample telemetry)
requirements.txt              # Python dependencies
.env.example                  # Environment variables template
```

#### Frontend (`/frontend`)

```
src/
├── main.tsx                 # React entry point; SW registration
├── App.tsx                  # Router; protected routes
├── index.css                # Tailwind + global styles
├── api/
│   └── client.ts            # Typed API fetch wrapper; token management
├── context/
│   └── AppContext.tsx       # Auth state; gateway selection; consent; online status
├── components/
│   ├── BottomNav.tsx        # Fixed bottom navigation (Home/Features/About/Me)
│   ├── ConsentBanner.tsx    # GDPR consent widget
│   ├── GaugeCard.tsx        # Soil moisture gauge (semi-circle; Low/Mid/High zones)
│   ├── ThermometerCard.tsx  # Temperature with warning thresholds
│   ├── HumidityCard.tsx     # Humidity % with water-drop graphic
│   ├── NutrientCard.tsx     # N-P-K bar chart
│   └── AIAlertModal.tsx     # "Faralink Update" modal (diagnosis + mitigation steps)
├── pages/
│   ├── SplashScreen.tsx     # Faralink logo + "Enter" button
│   ├── Login.tsx            # Login + register form
│   ├── GatewaySelector.tsx  # List gateways; animated circuit-trace (signature element)
│   ├── Dashboard.tsx        # 4 metric cards + AI alert modal
│   ├── Features.tsx         # Platform capabilities list
│   ├── AboutUs.tsx          # Vision, Mission, Team profiles
│   └── Me.tsx               # Profile, subscription, data/privacy, logout
├── types/
│   └── index.ts             # Shared TS interfaces (User, Gateway, Telemetry, etc)
├── hooks/                   # Placeholder for custom hooks
└── context/

public/
├── icons/
│   ├── icon-192.svg         # PWA icon (192×192)
│   └── icon-512.svg         # PWA icon (512×512)
└── manifest.webmanifest     # Auto-generated by vite-plugin-pwa

vite.config.ts              # Vite + PWA plugin config
tailwind.config.js          # Design tokens: colors, fonts, shadows
postcss.config.js           # PostCSS + Autoprefixer
tsconfig.json               # TypeScript strict config
package.json                # Dependencies
index.html                  # HTML entry point
.gitignore
```

---

## Local Setup & Running

### Prerequisites

- **Node.js 18+** (npm or yarn)
- **Python 3.11+** (pip, venv)
- **Git** (optional, for cloning)

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # macOS/Linux
# OR: venv\Scripts\activate  # Windows

pip install -r requirements.txt
cp .env.example .env
# (leave defaults; SQLite will be created automatically)

python seed.py  # Populate demo data (5 gateways, sample telemetry with alert)
python run.py   # Start Flask dev server at http://localhost:5000
```

The Flask dev server will:
1. Create SQLite database (`backend/faralink.db`) on first run
2. Create all tables from models
3. Run in debug mode with auto-reload

**Demo login credentials** (after `seed.py`):
```
Email:    demo@faralink.app
Password: faralink-demo-2026
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev   # Start Vite dev server at http://localhost:5173
```

The Vite dev server will:
1. Proxy `/api/*` requests to `http://localhost:5000`
2. Open browser to `http://localhost:5173`
3. Auto-reload on file changes
4. Service Worker registered (offline caching active)

### Full Stack Test

1. Backend running on `:5000` ✓
2. Frontend running on `:5173` ✓
3. Open browser to `http://localhost:5173`
4. Click "Enter" → Login with demo credentials
5. Select a gateway → view dashboard with sample telemetry + AI alert modal

### Creating a Production Build

```bash
# Frontend
cd frontend
npm run build
# Output: dist/ (ready for S3 / Netlify / Vercel)

# Backend
cd backend
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 run:app
# Or: export FLASK_ENV=production && python run.py
```

---

## API Reference

### Authentication

#### `POST /api/auth/register`
Create a new tenant + user account.

**Request:**
```json
{
  "email": "farmer@example.com",
  "password": "secure-8-char-min",
  "full_name": "John Doe",
  "farm_name": "Green Valley Farms"
}
```

**Response (201):**
```json
{
  "user": {
    "id": "uuid",
    "tenant_id": "uuid",
    "email": "farmer@example.com",
    "full_name": "John Doe",
    "role": "farmer",
    "plan": "free"
  },
  "access_token": "eyJ0eXAi...",
  "refresh_token": "eyJ0eXAi..."
}
```

#### `POST /api/auth/login`
Authenticate and receive tokens.

**Request:**
```json
{
  "email": "farmer@example.com",
  "password": "secure-8-char-min"
}
```

**Response (200):** Same as `/register`

#### `POST /api/auth/refresh`
Exchange refresh token for new access token.

**Headers:** `Authorization: Bearer {refresh_token}`

**Response (200):**
```json
{
  "access_token": "eyJ0eXAi..."
}
```

#### `GET /api/auth/me`
Fetch current user profile.

**Headers:** `Authorization: Bearer {access_token}`

**Response (200):**
```json
{
  "id": "uuid",
  "tenant_id": "uuid",
  "email": "farmer@example.com",
  "full_name": "John Doe",
  "role": "farmer",
  "plan": "free"
}
```

#### `POST /api/auth/consent`
Record GDPR consent acceptance.

**Headers:** `Authorization: Bearer {access_token}`

**Response (200):**
```json
{
  "consent_given_at": "2026-01-15T10:30:00"
}
```

---

### Gateways

#### `GET /api/gateways`
List all gateways for the authenticated tenant.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
[
  {
    "id": "uuid",
    "code": "FRLNK-GW_1.1",
    "label": "Gateway 1",
    "firmware_version": "1.0.0",
    "status": "online",
    "last_seen_at": "2026-01-15T10:25:00",
    "area_count": 2
  }
]
```

#### `POST /api/gateways`
Register a new gateway.

**Headers:** `Authorization: Bearer {token}` | **Body:**
```json
{
  "code": "FRLNK-GW_1.6",
  "label": "East Field Gateway"
}
```

**Response (201):** Gateway object

#### `GET /api/gateways/{gateway_id}`
Fetch a single gateway + its areas.

**Response (200):**
```json
{
  "id": "uuid",
  "code": "FRLNK-GW_1.1",
  "label": "Gateway 1",
  "areas": [
    {
      "id": "uuid",
      "gateway_id": "uuid",
      "name": "Area 1",
      "crop_type": "Corn"
    }
  ]
}
```

#### `POST /api/gateways/{gateway_id}/areas`
Create a new area under a gateway.

**Body:**
```json
{
  "name": "Area 2",
  "crop_type": "Soybeans"
}
```

**Response (201):** Area object

---

### Telemetry & AI

#### `POST /api/areas/{area_id}/telemetry`
Ingest a sensor reading from a gateway; triggers AI diagnosis.

**Body:**
```json
{
  "soil_moisture_pct": 22.0,
  "temperature_c": 36.5,
  "humidity_pct": 48.0,
  "nitrogen_ppm": 35.0,
  "phosphorus_ppm": 22.0,
  "potassium_ppm": 40.0
}
```

**Response (201):**
```json
{
  "telemetry": {
    "id": "uuid",
    "area_id": "uuid",
    "soil_moisture_pct": 22.0,
    "temperature_c": 36.5,
    "humidity_pct": 48.0,
    "npk": { "nitrogen_ppm": 35.0, "phosphorus_ppm": 22.0, "potassium_ppm": 40.0 },
    "recorded_at": "2026-01-15T10:30:00"
  },
  "recommendation": {
    "id": "uuid",
    "area_id": "uuid",
    "severity": "critical",
    "title": "Low Soil Moisture Detected",
    "diagnosis": "Soil moisture is at 22%, 8 points below the healthy minimum of 30%...",
    "steps": [
      { "label": "Irrigate now", "detail": "Run drip or sprinkler irrigation for 20-30 minutes..." },
      { "label": "Target depth", "detail": "Water to a soil depth of 15-20cm..." }
    ],
    "acknowledged": false,
    "created_at": "2026-01-15T10:30:00"
  }
}
```

#### `GET /api/areas/{area_id}/telemetry/latest`
Fetch the most recent sensor reading + AI recommendation.

**Response (200):** Telemetry + recommendation objects

#### `GET /api/areas/{area_id}/telemetry/history?limit=50`
Fetch historical telemetry (default limit 50; max 500).

**Response (200):** Array of telemetry objects

#### `POST /api/areas/{area_id}/recommendations/{recommendation_id}/acknowledge`
Mark an AI recommendation as reviewed by the user.

**Response (200):** Updated recommendation object (acknowledged=true)

---

## Database Schema

### Tenants
```sql
CREATE TABLE tenants (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  plan VARCHAR(20) DEFAULT 'free',  -- free | pro
  created_at DATETIME
);
```

### Users
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(36) FOREIGN KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  role VARCHAR(20) DEFAULT 'farmer',  -- farmer | manager | admin
  consent_given_at DATETIME,
  created_at DATETIME
);
```

### Gateways
```sql
CREATE TABLE gateways (
  id VARCHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(36) FOREIGN KEY,
  code VARCHAR(40) NOT NULL,  -- e.g. FRLNK-GW_1.1
  label VARCHAR(120) NOT NULL,
  firmware_version VARCHAR(20) DEFAULT '1.0.0',
  status VARCHAR(20) DEFAULT 'offline',  -- online | offline | degraded
  last_seen_at DATETIME,
  created_at DATETIME,
  UNIQUE (tenant_id, code)
);
```

### Areas
```sql
CREATE TABLE areas (
  id VARCHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(36) FOREIGN KEY,
  gateway_id VARCHAR(36) FOREIGN KEY,
  name VARCHAR(120) NOT NULL,  -- e.g. "Area 1"
  crop_type VARCHAR(80),
  created_at DATETIME
);
```

### TelemetryLogs
```sql
CREATE TABLE telemetry_logs (
  id VARCHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(36) FOREIGN KEY,
  area_id VARCHAR(36) FOREIGN KEY,
  soil_moisture_pct FLOAT,
  temperature_c FLOAT,
  humidity_pct FLOAT,
  nitrogen_ppm FLOAT,
  phosphorus_ppm FLOAT,
  potassium_ppm FLOAT,
  recorded_at DATETIME INDEX
);
```

### AIRecommendations
```sql
CREATE TABLE ai_recommendations (
  id VARCHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(36) FOREIGN KEY,
  area_id VARCHAR(36) FOREIGN KEY,
  telemetry_log_id VARCHAR(36) FOREIGN KEY,
  severity VARCHAR(20) DEFAULT 'info',  -- info | warning | critical
  title VARCHAR(160) NOT NULL,
  diagnosis TEXT NOT NULL,
  steps JSON,  -- [{"label": ..., "detail": ...}, ...]
  acknowledged BOOLEAN DEFAULT FALSE,
  created_at DATETIME
);
```

**Multi-tenant isolation:** Every read query filters by `tenant_id` at the ORM level, preventing accidental data leaks even if route code has bugs.

---

## Deployment

### Frontend (Vercel / Netlify / S3 + CloudFront)

```bash
cd frontend
npm run build
# dist/ contains production PWA bundle

# To Vercel:
# npx vercel deploy --prod

# To Netlify:
# netlify deploy --prod --dir dist

# To S3:
# aws s3 sync dist/ s3://my-bucket --delete
```

### Backend (Heroku / Railway / AWS EC2)

**Environment variables** (set in Heroku Config or `.env`):
```
FLASK_ENV=production
SECRET_KEY=<generate-random-64-char-string>
JWT_SECRET_KEY=<generate-random-64-char-string>
DATABASE_URL=postgresql://user:pass@host:5432/faralink
CORS_ORIGINS=https://faralink.app
RATELIMIT_STORAGE_URI=redis://localhost:6379
```

**Heroku:**
```bash
cd backend
heroku create faralink-api
heroku addons:create heroku-postgresql:standard-0
git push heroku main
```

**Railway / Render:** Deploy from Git with the above env vars set.

**Docker (optional):**
```dockerfile
FROM python:3.11
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install -r requirements.txt
COPY backend .
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "run:app"]
```

---

## Extensibility

### Swapping the AI Service

The `ai_service.py` module is abstracted from routes:

```python
# Current: rule-based engine
insight = ai_service.generate_insight(reading)
```

To integrate **Anthropic's Claude API** (or any LLM):

```python
# app/services/ai_service_llm.py
from anthropic import Anthropic

def generate_insight(reading: dict) -> dict:
    client = Anthropic()
    prompt = f"""
    You are an AI agronomist. A farmer's field sensor just reported:
    - Soil moisture: {reading['soil_moisture_pct']}%
    - Temperature: {reading['temperature_c']}°C
    - Humidity: {reading['humidity_pct']}%
    - N-P-K: {reading['nitrogen_ppm']}, {reading['phosphorus_ppm']}, {reading['potassium_ppm']} ppm
    
    Provide a diagnosis and up to 4 mitigation steps in JSON format.
    """
    msg = client.messages.create(model="claude-opus", max_tokens=500, messages=[{"role": "user", "content": prompt}])
    # Parse JSON from msg.content[0].text and return Insight dict
```

Then swap the import in `/routes/telemetry.py`:
```python
from app.services import ai_service_llm as ai_service  # or ai_service (rule-based)
```

### Adding Custom Metrics

1. **Extend telemetry schema:**
   ```python
   # models/telemetry.py
   class TelemetryLog(db.Model):
       ...
       ph_level = db.Column(db.Float)  # new column
   ```

2. **Update ingestion route:**
   ```python
   # routes/telemetry.py
   reading["ph_level"] = clean_float(payload["ph_level"], "ph_level", 0, 14)
   ```

3. **Add UI card:**
   ```tsx
   // frontend/src/components/PhCard.tsx
   export default function PhCard({ valuePh }: { valuePh: number }) {
     // Similar structure to GaugeCard, HumidityCard, etc.
   }
   ```

4. **Render on dashboard:**
   ```tsx
   // pages/Dashboard.tsx
   <PhCard valuePh={reading.ph_level} />
   ```

### Adding Authentication Providers (OAuth2)

Use **Flask-Login** + **Authlib** to add Google, GitHub, or Azure login:

```python
# app/routes/oauth.py
from authlib.integrations.flask_client import OAuth

oauth = OAuth(app)
google = oauth.register('google', ...)

@bp.get('/auth/google')
def login_google():
    redirect_uri = url_for('oauth.authorize_google', _external=True)
    return google.authorize_redirect(redirect_uri)
```

Then update login page to offer "Sign in with Google" button.

---

## Troubleshooting

### "Backend not reachable" in frontend dev mode

Ensure Flask is running on `:5000`:
```bash
cd backend
python run.py  # should see "Running on http://127.0.0.1:5000"
```

Vite proxy (`vite.config.ts`) routes `/api/*` to `http://localhost:5000`.

### "Module not found" errors in frontend

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Service Worker caching issues

Service Worker caches GET requests to `/api/gateways` and `/api/areas/*/telemetry` per `vite.config.ts` config (registration is auto-injected by `vite-plugin-pwa`, not manual). To bypass cache in dev, open DevTools → Application → Service Workers → "Unregister".

### Database locked (SQLite)

SQLite can only handle one writer at a time. If you get a "database is locked" error during testing:
```bash
# Reset database
rm backend/faralink.db
python seed.py
```

For production, use **PostgreSQL** (no such limit).

---

## Support & Contributions

For issues, feature requests, or contributions, reach out to the Faralink team.

**Current team:**
- M. Reyes — Product & Agronomy
- J. Dela Cruz — Firmware & Gateways
- A. Santos — AI & Backend
- K. Panganiban — Design & Frontend

---

**Last updated:** January 2026  
**Version:** 1.0.0
