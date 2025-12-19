import fetch from "node-fetch";

const CITY_COORDS = {
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Delhi: { lat: 28.7041, lng: 77.1025 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
};

const DEFAULT_COORD = { lat: 20.5937, lng: 78.9629 }; // India center

// Cache to avoid repeated API calls
const coordCache = {};

export const getCoordinatesForCity = async (cityName) => {
  if (!cityName) return DEFAULT_COORD;

  const normalizedCity = cityName.trim().toLowerCase();

  // Dictionary lookup
  for (const key in CITY_COORDS) {
    if (key.toLowerCase() === normalizedCity) {
      return CITY_COORDS[key];
    }
  }

  // Cached?
  if (coordCache[normalizedCity]) {
    return coordCache[normalizedCity];
  }

  // Fetch from OpenCage API
  const apiKey = process.env.OPENCAGE_API_KEY;

  try {
    const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(
      cityName
    )}&key=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      return DEFAULT_COORD;
    }

    const { lat, lng } = data.results[0].geometry;

    // Store in cache
    coordCache[normalizedCity] = { lat, lng };

    return { lat, lng };
  } catch (err) {
    console.error("Geocoding error:", err.message);
    return DEFAULT_COORD;
  }
};
