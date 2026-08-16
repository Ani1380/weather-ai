import {
  Cloud,
  CloudRain,
  CloudSun,
  Moon,
  Sun,
  CloudLightning,
  Snowflake,
} from "lucide-react";

export function weatherKind(weather) {
  if (!weather) return "default";
  const code = weather.weather_code;

  if (code === 0) return weather.is_day ? "sunny" : "night";
  if ([1, 2].includes(code)) return "partly-cloudy";
  if ([3].includes(code)) return "cloudy";
  if ([45, 48].includes(code)) return "fog";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "storm";
  return weather.is_day ? "sunny" : "night";
}

export function WeatherIcon({ weather, size = 64 }) {
  const kind = weatherKind(weather);
  const props = { size, strokeWidth: 1.5 };

  if (kind === "sunny") return <Sun {...props} />;
  if (kind === "night") return <Moon {...props} />;
  if (kind === "partly-cloudy") return <CloudSun {...props} />;
  if (kind === "cloudy" || kind === "fog") return <Cloud {...props} />;
  if (kind === "rain") return <CloudRain {...props} />;
  if (kind === "snow") return <Snowflake {...props} />;
  if (kind === "storm") return <CloudLightning {...props} />;
  return <CloudSun {...props} />;
}
