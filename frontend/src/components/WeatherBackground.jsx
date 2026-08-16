import { weatherKind } from "./WeatherIcon";

export default function WeatherBackground({ weather }) {
  const kind = weatherKind(weather);

  return (
    <div className={`weather-bg ${kind}`} aria-hidden="true">
      <div className="orb orb-a" />
      <div className="orb orb-b" />

      {kind === "rain" || kind === "storm" ? (
        <div className="rain">
          {Array.from({ length: 70 }, (_, i) => (
            <i key={i} style={{ "--i": i }} />
          ))}
        </div>
      ) : null}

      {kind === "snow" ? (
        <div className="snow">
          {Array.from({ length: 40 }, (_, i) => (
            <i key={i} style={{ "--i": i }} />
          ))}
        </div>
      ) : null}

      {kind === "cloudy" || kind === "partly-cloudy" ? (
        <div className="clouds">
          <span />
          <span />
          <span />
        </div>
      ) : null}

      {kind === "night" ? <div className="stars" /> : null}
    </div>
  );
}
