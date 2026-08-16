const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:8000";

const API_URL = API_BASE.replace(/\/$/, "");

// Get weather using latitude/longitude
export async function getWeather(latitude, longitude, name = "") {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });

  if (name) {
    params.set("name", name);
  }

  const url = `${API_URL}/weather?${params.toString()}`;

  console.log("Weather API:", url);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Weather API failed: ${response.status}`);
  }

  return response.json();
}

// Search cities
export async function searchLocations(query) {
  if (!query || !query.trim()) {
    return [];
  }

  const params = new URLSearchParams({
    q: query.trim(),
  });

  const url = `${API_URL}/search?${params.toString()}`;

  console.log("Search API:", url);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Location search failed: ${response.status}`);
  }

  const data = await response.json();

  return data.results || data || [];
}