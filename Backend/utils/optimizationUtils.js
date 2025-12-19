import haversine from "haversine-distance";

// 1️⃣ UTILIZATION SCORE (Truck capacity fit)
export const calculateUtilizationScore = (shipment, truck) => {
  const volumeUtil = shipment.totalVolume / truck.volume;
  const weightUtil = shipment.totalWeight / truck.maxWeight;

  if (volumeUtil > 1 || weightUtil > 1) return 0; // doesn't fit

  const avgUtil = (volumeUtil + weightUtil) / 2;
  return avgUtil * 100; // convert to 0–100
};





// 2️⃣ DISTANCE SCORE: Truck's current location → shipment origin
export const calculateDistanceScore = (originCoords, truckCoords) => {
  if (!originCoords || !truckCoords) return 0;

  const distanceKm = haversine(originCoords, truckCoords) / 1000;

  const maxDistance = 1000; // anything beyond gives 0
  const score = Math.max(0, (maxDistance - distanceKm) / maxDistance) * 100;

  return score;
};

// 3️⃣ COST SCORE using min–max normalization
export const normalizeCostScores = (trucks) => {
  const costs = trucks.map((t) => t.costPerKm);
  const min = Math.min(...costs);
  const max = Math.max(...costs);

  return trucks.map((truck) => {
    if (min === max) return 100;

    const rawScore = ((max - truck.costPerKm) / (max - min)) * 100;

    // 👇 clamp so it never looks "bad"
    return Math.max(20, Math.round(rawScore));
  });
};


// 4️⃣ ROUTE MATCH SCORE (Advanced)
// Matches shipment.destination to nearest city in truck.availableRoutes
export const calculateRouteMatchScore = (shipment, truck, cityToCoords) => {
  if (!truck.availableRoutes || truck.availableRoutes.length === 0) return 0;

  const destCoords = shipment.destinationCoordinates;
  if (!destCoords) return 0;

  let bestDistance = Infinity;

  // find nearest route city
  for (const city of truck.availableRoutes) {
    const coords = cityToCoords[city.toLowerCase()];
    if (!coords) continue;

    const d = haversine(destCoords, coords) / 1000;
    bestDistance = Math.min(bestDistance, d);
  }

  // Convert distance → score
  const maxDist = 500; // if route city is >500km, score = 0
  const score = Math.max(0, (maxDist - bestDistance) / maxDist) * 100;

  return score;
};

// 5️⃣ CO₂ SCORE
export const calculateCO2Score = ({
  maxWeight, // kg
  utilization, // 0–1
  distanceKm, // km
  fuelType, // "diesel" | "cng" | "electric"
}) => {
  // Emission factor (kg CO₂ per km)
  const fuelFactor = {
    diesel: 1.0,
    cng: 0.75,
    electric: 0.2,
  };

  const MAX_WEIGHT = 20000; // kg reference
  const MAX_DISTANCE = 1000; // km reference

  const weightFactor = maxWeight / MAX_WEIGHT;
  const distanceFactor = distanceKm / MAX_DISTANCE;
  const utilizationPenalty = 1 / Math.max(utilization, 0.3);

  const rawEmissionScore =
    weightFactor * distanceFactor * utilizationPenalty * fuelFactor[fuelType];

  // Convert to 0–100 eco score (lower emission → higher score)
  const score = 100 * Math.exp(-rawEmissionScore);

  return Math.round(Math.max(0, Math.min(score, 100)));
};

