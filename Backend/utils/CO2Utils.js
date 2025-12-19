import { EMISSION_FACTORS, BASELINE_MILEAGE } from "../constants.js";

export const calculateFuelConsumed = (distanceKm, mileage) => {
  if (!mileage || mileage <= 0) return 0;
  return Number((distanceKm / mileage).toFixed(2));
};

export const calculateCO2Emitted = (fuelType, fuelConsumed) => {
  const factor = EMISSION_FACTORS[fuelType] || 0;
  return Number((fuelConsumed * factor).toFixed(2));
};

export const calculateCO2Saved = (distanceKm, fuelType, mileage) => {
  const baselineFuel = distanceKm / BASELINE_MILEAGE;
  const baselineCO2 = baselineFuel * EMISSION_FACTORS.diesel;

  const fuelConsumed = calculateFuelConsumed(distanceKm, mileage);
  const actualCO2 = calculateCO2Emitted(fuelType, fuelConsumed);

  return Number(Math.max(0, baselineCO2 - actualCO2).toFixed(2));
};



