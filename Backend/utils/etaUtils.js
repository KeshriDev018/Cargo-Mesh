import haversine from "haversine-distance";
import { getCoordinatesForCity } from "./locationUtils.js";

export const buildRouteCheckpointsWithETA = async ({
  routeCities = [],
  originCoords,
  originCityName,
  destinationCoords,
  destinationCityName,
  avgSpeedKmph,
  startTime,
  demoSpeedMultiplier,
}) => {
  const checkpoints = [];

  // 1️⃣ Origin
  if (originCoords) {
    checkpoints.push({
      city: originCityName,
      coords: originCoords,
    });
  }

  // 2️⃣ Intermediate route cities (SKIP origin & destination)
  for (const city of routeCities) {
    if (
      city.toLowerCase() === originCityName.toLowerCase() ||
      city.toLowerCase() === destinationCityName.toLowerCase()
    ) {
      continue;
    }

    const coords = await getCoordinatesForCity(city);
    checkpoints.push({ city, coords });
  }

  // 3️⃣ Destination
  if (destinationCoords) {
    checkpoints.push({
      city: destinationCityName,
      coords: destinationCoords,
    });
  }

  // ---------------- ETA CALCULATION ----------------
  const results = [];
  let cursorTime = new Date(startTime).getTime();
  let prevPoint = checkpoints[0]?.coords;

  for (const cp of checkpoints) {
    const distMeters = haversine(prevPoint, cp.coords);
    const distKm = distMeters / 1000;

    const timeSecReal = (distKm / avgSpeedKmph) * 3600;
    const timeSecSim = Math.max(
      1,
      Math.round(timeSecReal / demoSpeedMultiplier)
    );

    cursorTime += timeSecSim * 1000;

    results.push({
      city: cp.city,
      coords: cp.coords,
      eta: new Date(cursorTime),
      travelSecReal: Math.round(timeSecReal),
      travelSecSim: timeSecSim,
    });

    prevPoint = cp.coords;
  }

  return {
    routeCheckpoints: results,
    overallEta: results[results.length - 1]?.eta || new Date(startTime),
  };
};
