import Truck from "../models/truck.model.js";
import Shipment from "../models/shipment.model.js";
import {
  calculateUtilizationScore,
  calculateRouteMatchScore,
  calculateDistanceScore,
  normalizeCostScores,
  calculateCO2Score,
} from "../utils/optimizationUtils.js";
import { getCoordinatesForCity } from "../utils/locationUtils.js";

import haversine from "haversine-distance";

import {
  calculateFuelConsumed,
  calculateCO2Emitted,
  calculateCO2Saved,
} from "../utils/CO2Utils.js";


export const findBestTrucks = async (shipmentId) => {
  const shipment = await Shipment.findById(shipmentId);
  if (!shipment) throw new Error("Shipment not found");

  const trucks = await Truck.find({ isAvailable: true });

   const distanceKm =
     haversine(shipment.originCoordinates, shipment.destinationCoordinates) /
     1000;

  if (trucks.length === 0) return [];

  // Prepare cost scores
  const costScoresArr = normalizeCostScores(trucks);

  // Cache for city → coords (for route matching)
  const routeCoordCache = {};

  const candidates = [];

  for (let i = 0; i < trucks.length; i++) {
    const truck = trucks[i];

    // EXCLUDE if truck cannot carry physically
    if (truck.volume < shipment.totalVolume) continue;
    if (truck.maxWeight < shipment.totalWeight) continue;

    // PRE-FETCH coords for route cities
    for (const city of truck.availableRoutes || []) {
      const key = city.toLowerCase();
      if (!routeCoordCache[key]) {
        routeCoordCache[key] = await getCoordinatesForCity(city);
      }
    }

    const utilScore = calculateUtilizationScore(shipment, truck);
    const routeScore = calculateRouteMatchScore(
      shipment,
      truck,
      routeCoordCache
    );
    const distScore = calculateDistanceScore(
      shipment.originCoordinates,
      truck.currentLocation
    );
    const costScore = costScoresArr[i];

  const volumeUtil = shipment.totalVolume / truck.volume;
  const weightUtil = shipment.totalWeight / truck.maxWeight;
  const utilizationRatio = Math.min(volumeUtil, weightUtil); // 0–1


  const co2Score = calculateCO2Score({
    maxWeight: truck.maxWeight,
    utilization: utilizationRatio, // 0–1
    distanceKm,
    fuelType: truck.fuelType,
  });


    // FINAL WEIGHTING (Industry standard)
    const finalScore =
      utilScore * 0.4 +
      routeScore * 0.25 +
      distScore * 0.15 +
      costScore * 0.1 +
      co2Score * 0.1;


      // calculation of co2 saved

    

      const fuelConsumed = calculateFuelConsumed(
        distanceKm,
        truck.mileageKmPerLitre
      );

      const co2Emitted = calculateCO2Emitted(truck.fuelType, fuelConsumed);

      const co2Saved = calculateCO2Saved(
        distanceKm,
        truck.fuelType,
        truck.mileageKmPerLitre
      );

      //calculation of cost saving 

      const optimizedCost = Math.round(distanceKm * truck.costPerKm);

      const baseCost = process.env.BASELINE_COST_PER_KM;

      const baselineCost = Math.round(distanceKm * baseCost);

      const costSaved = baselineCost - optimizedCost;




    candidates.push({
      truck,
      scores: {
        utilScore,
        routeScore,
        distScore,
        costScore,
        co2Score,
        finalScore,
      },
      fuelConsumed,
      co2Emitted,
      co2Saved,
      costSaved
    });
  }

  // Sort descending by final score
  candidates.sort((a, b) => b.scores.finalScore - a.scores.finalScore);

  return candidates.slice(0, 10);
};
