import { Droplets, Eye, Gauge, Sparkles, Wind } from "lucide-react";
import { WeatherIcon } from "./WeatherIcon";

function Metric({ icon, label, value }) {
  return (
    <div className="metric">
      {icon}
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

export default function WeatherCard({ data }) {
  const { location, current, prediction } = data;

  return (
    <main className="weather-card glass">
      <div className="location-line">
        <div>
          <p className="eyebrow">CURRENT WEATHER</p>
          <h1>{location.name}</h1>
          <p className="muted">
            {[location.admin1, location.country].filter(Boolean).join(", ")}
          </p>
        </div>
        <WeatherIcon weather={current} size={72} />
      </div>

      <div className="temperature">
        {Math.round(current.temperature_celsius)}°
        <span>C</span>
      </div>

      <p className="weather-summary">
        {current.is_day ? "Daytime conditions" : "Nighttime conditions"} ·{" "}
        {current.cloud}% cloud cover
      </p>

      <div className="metrics">
        <Metric icon={<Droplets />} label="Humidity" value={`${Math.round(current.humidity)}%`} />
        <Metric icon={<Wind />} label="Wind" value={`${current.wind_kph.toFixed(1)} km/h`} />
        <Metric icon={<Gauge />} label="Pressure" value={`${Math.round(current.pressure_mb)} mb`} />
        <Metric icon={<Eye />} label="Visibility" value={`${current.visibility_km.toFixed(1)} km`} />
      </div>

      <section className="prediction">
        <div className="prediction-title">
          <Sparkles size={19} />
          <span>AI TEMPERATURE PREDICTION</span>
        </div>
        <div className="prediction-value">
          {prediction.temperature_celsius.toFixed(1)}°C
        </div>
        <p>
          Model difference from current temperature:{" "}
          <strong>
            {prediction.difference_from_current_celsius > 0 ? "+" : ""}
            {prediction.difference_from_current_celsius.toFixed(1)}°C
          </strong>
        </p>
      </section>
    </main>
  );
}
