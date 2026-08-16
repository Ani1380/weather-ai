const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:8000";

export async function getWeather(latitude, longitude, name = "") {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });

  if (name) {
    params.set("name", name);
  }

  const url = `${API_BASE.replace(/\/$/, "")}/weather?${params.toString()}`;

  console.log("Weather API:", url);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Weather API failed: ${response.status}`);
  }

  return response.json();
}