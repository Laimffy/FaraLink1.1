# Faralink — Smart Farming Transition Platform

Real-time field monitoring and AI-driven crop mitigation for farmers.

```
         ╔══════════════════════════════════════╗
         ║      🌾 Faralink PWA Platform 🌾    ║
         ║                                      ║
         ║  React + Vite + Tailwind (Frontend)  ║
         ║  Flask + SQLAlchemy (Backend)        ║
         ║  PWA with offline caching            ║
         ║  Multi-tenant data isolation         ║
         ╚══════════════════════════════════════╝
```

## Quick Start

### 1. Backend Setup (Flask API)

```bash
cd backend
python -m venv venv
source venv/bin/activate    # macOS/Linux
# OR: venv\Scripts\activate  # Windows

pip install -r requirements.txt
python seed.py              # Create demo data (gateways + telemetry)
python run.py               # Start on http://localhost:5000
```

### 2. Frontend Setup (React PWA)

```bash
cd frontend
npm install
npm run dev                 # Start on http://localhost:5173
```

### 3. Log In

1. Open browser to `http://localhost:5173`
2. Click "Enter" → Login
3. Use demo credentials:
   ```
   Email:    demo@faralink.app
   Password: faralink-demo-2026
   ```
4. Select a gateway → view dashboard with sample telemetry + AI alert

---

## What's Included

### Frontend
- **Splash screen** with Faralink logo
- **Login / Register** (JWT auth)
- **Gateway Selector** — list connected FRLNK-GW_1.x devices (with animated circuit-trace signature element)
- **Dashboard** — 4 metric cards:
  - Soil Moisture (gauge)
  - Temperature (thermometer)
  - Humidity (water drop)
  - Soil Nutrients (N-P-K bars)
- **AI Alert Modal** — "Faralink Update" with diagnosis + mitigation steps
- **Features, About Us, Me** — navigation via bottom bar
- **PWA** — offline-first with service worker caching; installable on mobile

### Backend
- **Flask REST API** with multi-tenant data isolation
- **OAuth2-style JWT auth** (login, refresh, consent)
- **Gateway & Area management** (FRLNK-GW_1.x wireless device registration)
- **Telemetry ingestion** (`POST /api/areas/{id}/telemetry`)
- **AI service layer** — rule-based diagnosis of soil moisture, temperature, humidity, nutrient imbalances
- **Demo data** — 5 gateways + sample area with sensor reading + alert recommendation
- **SQLite for dev** (automatic); PostgreSQL for production

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + TypeScript + Vite + Tailwind CSS |
| **Backend** | Python 3 + Flask + SQLAlchemy |
| **Auth** | JWT (access + refresh tokens) |
| **Database** | SQLite (dev) / PostgreSQL (prod) |
| **Security** | Input sanitization, rate limiting, GDPR consent banner |
| **PWA** | Service Worker, offline caching, manifest |

---

## Project Structure

```
faralink/
├── backend/                   # Flask API
│   ├── app/
│   │   ├── models/           # SQLAlchemy models (User, Gateway, Area, Telemetry, etc.)
│   │   ├── routes/           # Flask blueprints (auth, gateways, telemetry)
│   │   ├── services/         # AI service layer
│   │   └── utils/            # Errors, sanitization, tenancy
│   ├── run.py                # App entry point
│   ├── seed.py               # Demo data script
│   └── requirements.txt       # Dependencies
│
├── frontend/                  # React PWA
│   ├── src/
│   │   ├── pages/            # Page components (Splash, Login, Dashboard, etc.)
│   │   ├── components/       # Reusable UI (BottomNav, Cards, Modal, etc.)
│   │   ├── api/              # Typed fetch client
│   │   ├── context/          # AppContext (auth state)
│   │   ├── types/            # Shared TypeScript interfaces
│   │   ├── App.tsx           # Router
│   │   └── main.tsx          # React entry point
│   ├── vite.config.ts        # PWA plugin config
│   ├── tailwind.config.js    # Design tokens
│   └── package.json          # Dependencies
│
└── PROJECT_DOCUMENTATION.md   # Full architecture + API reference
```

---

## Design Highlights

### Visual Identity
- **Deep pine (#10231A)** background (high contrast for outdoor/sunlight visibility)
- **Leaf-green signal accent (#6BCB3A)** for critical UI (buttons, alerts)
- **Tailwind CSS** utilities for consistent spacing + responsive design
- **56px+ touch targets** for glove-friendly field tablet use

### Signature Element
The **animated circuit-trace** in the Gateway Selector represents the long-range wireless mesh connecting gateways back to the dashboard — a visual metaphor for the data flow.

### Mobile-First
- Responsive grid (1 col mobile → 2 col tablet/desktop)
- Bottom navigation (accessible from any screen)
- Offline caching via PWA Service Worker

---

## Local Testing

### Test the AI Service
The demo data includes a sample reading with **low soil moisture (22%) + high temperature (36.5°C)**, which triggers both a **critical** and **warning** alert. The modal will show on the dashboard.

To manually test the AI service:
```python
# backend/python repl
from app.services import ai_service

reading = {
    "soil_moisture_pct": 22.0,
    "temperature_c": 36.5,
    "humidity_pct": 48.0,
    "nitrogen_ppm": 35.0,
    "phosphorus_ppm": 22.0,
    "potassium_ppm": 40.0,
}

insight = ai_service.generate_insight(reading)
print(insight)  # {'severity': 'critical', 'title': '...', 'diagnosis': '...', 'steps': [...]}
```

### Test Offline Mode
1. Open DevTools → Network → set to "Offline"
2. Reload dashboard — last synced data is cached and visible
3. Go back online → data re-syncs

---

## Environment Variables

### Backend (`.env`)
```
FLASK_ENV=development
SECRET_KEY=change-me-in-production
JWT_SECRET_KEY=change-me-too
DATABASE_URL=sqlite:///faralink.db
CORS_ORIGINS=http://localhost:5173
RATELIMIT_STORAGE_URI=memory://
```

### Frontend (`.env` or inline in `vite.config.ts`)
No env vars needed; Vite proxy routes `/api/*` to Flask `:5000` in dev.

---

## Production Deployment

### Frontend
```bash
cd frontend
npm run build
# dist/ → deploy to Vercel, Netlify, or S3 + CloudFront
```

### Backend
```bash
cd backend
export DATABASE_URL=postgresql://...
export FLASK_ENV=production
gunicorn -w 4 -b 0.0.0.0:5000 run:app
# Or: deploy to Heroku, Railway, AWS Lambda, etc.
```

See `PROJECT_DOCUMENTATION.md` for full deployment guide.

---

## Next Steps

1. **Customize AI thresholds** — edit `backend/app/services/ai_service.py` to tune soil moisture, temperature, humidity, and nutrient ranges for your crops
2. **Integrate LLM** — swap rule-based AI for Claude / OpenAI / Gemini API calls
3. **Add more metrics** — extend `TelemetryLog` model with pH, EC, canopy temperature, etc.
4. **Custom branding** — update logo, colors, copy in frontend components
5. **Production database** — set `DATABASE_URL` to PostgreSQL
6. **OAuth2 login** — add Google / GitHub sign-in via Authlib

See `PROJECT_DOCUMENTATION.md` for code examples and extensibility patterns.

---

## Support

For questions, issues, or feature requests, reach out to the development team or refer to the full documentation in `PROJECT_DOCUMENTATION.md`.

---

**Faralink v1.0.0** — January 2026  
Built with ❤️ for farmers.
