from __future__ import annotations

from datetime import datetime, timezone

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .config import ALLOWED_ORIGINS, GEOCODING_BASE, OPEN_METEO_BASE, REQUEST_TIMEOUT
from .model import get_model
from .schemas import CurrentWeather, Location, Prediction, WeatherResponse
NOMINATIM_REVERSE = "https://nominatim.openstreetmap.org/reverse"

app = FastAPI(
    title="Weather AI API",
    version="1.0.0",
    description="Live weather + ML temperature prediction API.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    try:
        model = get_model()
        return {
            "status": "ok",
            "model_loaded": True,
            "features": model.features,
        }
    except Exception as exc:
        return {"status": "degraded", "model_loaded": False, "error": str(exc)}


@app.get("/search")
async def search(
    q: str = Query(min_length=2, max_length=100),
    count: int = Query(default=8, ge=1, le=10),
):
    params = {
        "name": q.strip(),
        "count": count,
        "language": "en",
        "format": "json",
    }

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            response = await client.get(GEOCODING_BASE, params=params)
            response.raise_for_status()
            data = response.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Geocoding service unavailable: {exc}") from exc

    results = data.get("results", [])
    return {
        "results": [
            {
                "name": item.get("name"),
                "latitude": item.get("latitude"),
                "longitude": item.get("longitude"),
                "country": item.get("country"),
                "admin1": item.get("admin1"),
                "timezone": item.get("timezone"),
            }
            for item in results
        ]
    }

async def reverse_geocode(latitude: float, longitude: float):
    params = {
        "lat": latitude,
        "lon": longitude,
        "format": "json",
        "zoom": 10,
    }

    headers = {
        "User-Agent": "WeatherAI/1.0"
    }

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            response = await client.get(
                NOMINATIM_REVERSE,
                params=params,
                headers=headers,
            )
            response.raise_for_status()
            data = response.json()

        address = data.get("address", {})

        city = (
            address.get("city")
            or address.get("town")
            or address.get("municipality")
            or address.get("village")
            or "Unknown location"
        )

        state = address.get("state")
        country = address.get("country")

        return {
            "name": city,
            "admin1": state,
            "country": country,
        }

    except Exception:
        return {
            "name": "Current location",
            "admin1": None,
            "country": None,
        }

@app.get("/weather", response_model=WeatherResponse)
async def weather(
    latitude: float = Query(ge=-90, le=90),
    longitude: float = Query(ge=-180, le=180),
    name: str | None = Query(default=None, max_length=100),
    country: str | None = Query(default=None, max_length=100),
):
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": ",".join(
            [
                "temperature_2m",
                "relative_humidity_2m",
                "surface_pressure",
                "wind_speed_10m",
                "cloud_cover",
                "visibility",
                "uv_index",
                "is_day",
                "precipitation",
                "weather_code",
            ]
        ),
        "timezone": "auto",
        "forecast_days": 1,
    }

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            response = await client.get(OPEN_METEO_BASE, params=params)
            response.raise_for_status()
            data = response.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Weather service unavailable: {exc}") from exc

    current = data.get("current")
    if not current:
        raise HTTPException(status_code=502, detail="Weather service returned no current weather.")

    now = datetime.now(timezone.utc)

    values = {
        "humidity": float(current["relative_humidity_2m"]),
        "pressure_mb": float(current["surface_pressure"]),
        "wind_kph": float(current["wind_speed_10m"]),
        "cloud": float(current["cloud_cover"]),
        "visibility_km": float(current["visibility"]) / 1000.0,
        "uv_index": float(current["uv_index"]),
        "hour": float(now.hour),
        "month": float(now.month),
    }

    try:
        model_service = get_model()
        predicted = model_service.predict(values)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    actual = float(current["temperature_2m"])

    resolved_location = await reverse_geocode(latitude, longitude)

    if name:
        resolved_location["name"] = name

    if country:
        resolved_location["country"] = country

    location = Location(
        name=resolved_location["name"],
        latitude=latitude,
        longitude=longitude,
        country=resolved_location["country"],
        admin1=resolved_location["admin1"],
        timezone=data.get("timezone"),
    )

    weather_now = CurrentWeather(
        temperature_celsius=actual,
        humidity=float(current["relative_humidity_2m"]),
        pressure_mb=float(current["surface_pressure"]),
        wind_kph=float(current["wind_speed_10m"]),
        cloud=float(current["cloud_cover"]),
        visibility_km=float(current["visibility"]) / 1000.0,
        uv_index=float(current["uv_index"]),
        is_day=bool(current["is_day"]),
        precipitation_mm=float(current.get("precipitation", 0)),
        weather_code=current.get("weather_code"),
    )

    return WeatherResponse(
        location=location,
        current=weather_now,
        prediction=Prediction(
            temperature_celsius=round(predicted, 2),
            difference_from_current_celsius=round(predicted - actual, 2),
        ),
        model={
            "type": "LinearRegression",
            "features": model_service.features,
        },
    )
