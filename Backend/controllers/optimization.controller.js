import Shipment from "../models/shipment.model.js";
import { findBestTrucks } from "../services/optimization.services.js";
import haversine from "haversine-distance";

const calculateDistanceKm = (origin, destination) => {
  const meters = haversine(origin, destination);
  return meters / 1000;
};

export const optimizeShipment = async (req, res) => {
  try {
    const { shipmentId } = req.params;

    // 1️⃣ Fetch shipment
    const shipment = await Shipment.findById(shipmentId);
    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    // 2️⃣ Optimize trucks
    const results = await findBestTrucks(shipmentId);

    // 3️⃣ Calculate distance
    const distanceKm = calculateDistanceKm(
      shipment.originCoordinates,
      shipment.destinationCoordinates
    );

    // 4️⃣ Attach price to each truck
    const enrichedResults = results.map((r) => {
      const costPerKm = r.truck.costPerKm || 0;
      const price = Math.round(distanceKm * costPerKm);

      return {
        ...r,
        distanceKm: Number(distanceKm.toFixed(2)),
        price, // 💰 FINAL PRICE
      };
    });

    // 5️⃣ Update shipment status
    await Shipment.findByIdAndUpdate(shipmentId, {
      status: "optimized",
    });

    // 6️⃣ Send response
    res.status(200).json({
      message: "Optimization complete",
      shipmentId,
      count: enrichedResults.length,
      distanceKm: Number(distanceKm.toFixed(2)),
      trucks: enrichedResults,
    });
  } catch (err) {
    console.error("OPTIMIZE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
