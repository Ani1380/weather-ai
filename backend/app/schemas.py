from pydantic import BaseModel, Field


class Location(BaseModel):
    name: str
    latitude: float
    longitude: float
    country: str | None = None
    admin1: str | None = None
    timezone: str | None = None


class CurrentWeather(BaseModel):
    temperature_celsius: float
    humidity: float
    pressure_mb: float
    wind_kph: float
    cloud: float
    visibility_km: float
    uv_index: float
    is_day: bool
    precipitation_mm: float = 0.0
    weather_code: int | None = None


class Prediction(BaseModel):
    temperature_celsius: float
    difference_from_current_celsius: float


class WeatherResponse(BaseModel):
    location: Location
    current: CurrentWeather
    prediction: Prediction
    model: dict
