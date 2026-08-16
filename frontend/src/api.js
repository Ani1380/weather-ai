const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

async function request(url) {
  const response = await fetch(url);

  let body = null;
  try {
    body = await response.json();
  } catch {
    // Ignore invalid JSON; the status below is still useful.
  }

  if (!response.ok) {
    throw new Error(body?.detail || `Request failed (${response.status})`);
  }

  return body;
}

export async function searchLocations(query) {
  const params = new URLSearchParams({ q: query });
  const data = await request(`${API_BASE}/search?${params}`);
  return data.results;
}

export async function getWeather(latitude, longitude, name, country) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });

  if (name) params.set("name", name);
  if (country) params.set("country", country);

  return request(`${API_BASE}/weather?${params}`);
}

export async function health() {
  return request(`${API_BASE}/health`);
}
