import fetch from "node-fetch";

export const getCityFromCoordinates = async (lat, lng) => {
  try {
    const apiKey = process.env.OPENCAGE_API_KEY;

    const url = `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data.results || data.results.length === 0) return "Unknown Location";

    const components = data.results[0].components;

    return (
      components.city ||
      components.town ||
      components.village ||
      components.suburb ||
      components.state_district ||
      components.state ||
      "Unknown Location"
    );
  } catch (err) {
    console.error("Reverse Geocode Error:", err);
    return "Unknown Location";
  }
};
