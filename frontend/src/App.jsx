import { useEffect, useState } from "react";
import { Crosshair, MapPin, RefreshCw } from "lucide-react";

import { getWeather, searchLocations } from "./api";
import SearchBar from "./components/SearchBar";
import WeatherBackground from "./components/WeatherBackground";
import WeatherCard from "./components/WeatherCard";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  async function loadWeather(latitude, longitude, name = "Current location", country = "") {
    setLoading(true);
    setError("");

    try {
      const weather = await getWeather(latitude, longitude, name, country);
      setData(weather);
    } catch (err) {
      setError(err.message || "Unable to load weather.");
    } finally {
      setLoading(false);
    }
  }

  function useMyLocation() {
    setError("");

    if (!navigator.geolocation) {
      setError("Your browser does not support location access.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => loadWeather(coords.latitude, coords.longitude),
      () => setError("Location access was denied. Search for your city instead."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  useEffect(() => {
    useMyLocation();
  }, []);

  useEffect(() => {
    const value = query.trim();

    if (value.length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        setResults(await searchLocations(value));
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  async function selectLocation(location) {
    setQuery(location.name);
    setResults([]);
    await loadWeather(
      location.latitude,
      location.longitude,
      location.name,
      location.country
    );
  }

  function submitSearch(event) {
    event.preventDefault();
    if (results[0]) selectLocation(results[0]);
  }

  return (
    <div className="app">
      <WeatherBackground weather={data?.current} />

      <div className="content">
        <header className="header">
          <div className="brand">
            <span className="brand-mark">W</span>
            <div>
              <strong>Weather AI</strong>
              <span>Forecast intelligence</span>
            </div>
          </div>

          <button className="location-button" onClick={useMyLocation}>
            <Crosshair size={17} />
            Use my location
          </button>
        </header>

        <section className="hero">
          <p className="eyebrow">AI-POWERED WEATHER</p>
          <h2>See the weather.<br /><em>Understand it.</em></h2>
          <p className="hero-copy">
            Live conditions combined with your machine-learning temperature model.
          </p>

          <SearchBar
            value={query}
            setValue={setQuery}
            results={results}
            loading={searching}
            onSubmit={submitSearch}
            onSelect={selectLocation}
          />
        </section>

        {loading && (
          <div className="status glass">
            <RefreshCw className="spin" size={20} />
            Loading weather...
          </div>
        )}

        {error && (
          <div className="error glass">
            <MapPin size={20} />
            {error}
          </div>
        )}

        {data && !loading && <WeatherCard data={data} />}

        <footer>
          Weather data by Open-Meteo · AI model trained by Anirban <br />
          <span className="withLove">❤️ With Love @ Anirban Karmakar</span>
        </footer>
      </div>
    </div>
  );
}
