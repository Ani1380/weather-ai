<<<<<<< HEAD
# weather-ai
=======
# 🌦️ Weather AI — Production-Ready MVP

A complete weather prediction application built from the India weather dataset.

## Architecture

```text
                    ┌─────────────────────┐
                    │      React UI       │
                    │ Vite + CSS + JS      │
                    └──────────┬──────────┘
                               │ HTTP
                               ▼
                    ┌─────────────────────┐
                    │     FastAPI API     │
                    │ validation + model  │
                    └───────┬───────┬─────┘
                            │       │
                    ┌───────▼───┐ ┌─▼──────────────┐
                    │ ML Model  │ │ Open-Meteo APIs│
                    │ joblib    │ │ weather/search │
                    └───────────┘ └────────────────┘
```

The app:
- detects the user's browser location
- shows current weather
- searches cities worldwide
- gets live weather from Open-Meteo
- feeds the live weather features into your trained ML model
- displays actual temperature and AI predicted temperature
- changes the UI/background based on weather and day/night
- handles loading/error states
- validates API inputs
- has health endpoints
- can be run locally or with Docker

## 1. Requirements

- Python 3.11–3.13 recommended
- Node.js 20+
- npm
- Your Excel dataset

Your dataset should contain at least:

```text
last_updated_epoch
temperature_celsius
humidity
pressure_mb
wind_kph
cloud
visibility_km
uv_index
```

## 2. Train the model

Copy your Excel file into:

```text
data/weather_india.xlsx
```

From the project root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python scripts/train_model.py
```

This creates:

```text
backend/artifacts/weather_model.pkl
backend/artifacts/model_metadata.json
```

The training script:
- checks the dataset schema
- converts `last_updated_epoch`
- creates `hour` and `month`
- sorts by time
- uses an 80/20 chronological split
- trains Linear Regression
- evaluates MAE/RMSE/R²
- saves the model and metadata

## 3. Run backend

From `backend`:

```bash
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

Open:

```text
http://127.0.0.1:8000/docs
```

Health:

```text
http://127.0.0.1:8000/health
```

## 4. Run frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite, normally:

```text
http://localhost:5173
```

## 5. Production build

```bash
cd frontend
npm run build
```

The generated `dist` folder can be served by Nginx, Vercel, Netlify, Cloudflare Pages, etc.

## API

### GET `/health`

Returns API/model status.

### GET `/search?q=Kolkata`

Returns matching locations from the Open-Meteo geocoding service.

### GET `/weather?latitude=22.5726&longitude=88.3639`

Returns:

- location
- current weather
- AI prediction
- prediction error/difference
- model metadata

## Important ML limitation

This is a **baseline prediction model**, not a professional weather forecasting system.

The model was trained on historical observations and predicts temperature from current weather variables. For a serious forecasting system, the next iteration should use lagged weather observations, proper time-series validation, richer historical data, and forecast targets such as temperature 1/3/6/24 hours ahead.

## Security / production notes

Before public deployment:
- restrict CORS to your real frontend domain
- put the API behind HTTPS
- add rate limiting
- add structured logging/monitoring
- cache geocoding/weather requests
- pin dependencies after testing
- use a production ASGI server/process manager
>>>>>>> f53e505 (Initial Commit)
