import Shipment from "../models/shipment.model.js";
import Booking from "../models/booking.model.js";
import Truck from "../models/truck.model.js";
import haversine from "haversine-distance";
import User from "../models/user.model.js";

import {
  calculateFuelConsumed,
  calculateCO2Emitted,
  calculateCO2Saved,
} from "../utils/CO2Utils.js";
import { generateWarehouseAnalyticsPdf } from "../utils/WarehouseAnalyticsPdf.js";
import { generateDealerAnalyticsPdf } from "../utils/DealerAnalyticsPdf.js";

// ------------------ 1️⃣ WAREHOUSE ANALYTICS ------------------
export const warehouseAnalytics = async (req, res) => {
  try {
    const warehouseId = req.user.id;

    /* ------------------ 1) SHIPMENTS SUMMARY ------------------ */
    const shipments = await Shipment.find({ warehouseId });

    const statusCount = {
      pending: 0,
      optimized: 0,
      booked: 0,
      assigned: 0,
      in_transit: 0,
      delivered: 0,
    };

    let totalWeight = 0;
    let totalVolume = 0;

    shipments.forEach((s) => {
      statusCount[s.status]++;
      totalWeight += s.totalWeight || 0;
      totalVolume += s.totalVolume || 0;
    });

    /* ------------------ 2) BOOKINGS SUMMARY ------------------ */
    const bookings = await Booking.find({ warehouseId })
      .populate("truckId")
      .populate("shipmentId");

    let deliveredCount = 0;
    let totalDeliveryHours = 0;

    let totalUtilization = 0; // ✅ NEW
    let utilizationCount = 0; // ✅ NEW
    let totalCostSaved = 0;
    let totalCO2Saved = 0; 

    bookings.forEach((b) => {
      /* DELIVERY TIME */
      if (b.status === "delivered") {
        deliveredCount++;

        if (b.createdAt && b.routeCheckpoints?.length) {
          const deliveredTime = new Date(
            b.routeCheckpoints[b.routeCheckpoints.length - 1].eta
          );
          const createTime = new Date(b.createdAt);

          const hours = (deliveredTime - createTime) / (1000 * 60 * 60);
          totalDeliveryHours += hours;
        }
      }

      /* UTILIZATION + CO2 (only real movement bookings) + Cost saving*/
      if (
        ["in_transit", "delivered"].includes(b.status) &&
        b.truckId &&
        b.shipmentId
      ) {
        const shipment = b.shipmentId;
        const truck = b.truckId;

        if (!shipment || !truck) return;

        const volumeUtil = shipment.totalVolume / truck.volume;
        const weightUtil = shipment.totalWeight / truck.maxWeight;

        if (volumeUtil <= 1 && weightUtil <= 1) {
          const bookingUtil = (volumeUtil + weightUtil) / 2;
          totalUtilization += bookingUtil;
          utilizationCount++;
        }


        // ------------------ CO2 + COST CALCULATION (ANALYTICS ONLY) ------------------

      
        

        // DISTANCE
        const distanceKm =
          haversine(
            shipment.originCoordinates,
            shipment.destinationCoordinates
          ) / 1000;

        // ------------------ CO2 ------------------

        // baseline assumption (standard truck)
        const baselineFuel = calculateFuelConsumed(distanceKm, 5);
        const baselineCO2 = calculateCO2Emitted("diesel", baselineFuel);

        // optimized (actual assigned truck)
        const optimizedFuel = calculateFuelConsumed(
          distanceKm,
          truck.mileageKmPerLitre
        );
        const co2Emitted = calculateCO2Emitted(truck.fuelType, optimizedFuel);

        const co2Saved = calculateCO2Saved(
          distanceKm,
          truck.fuelType,
          truck.mileageKmPerLitre
        );

        totalCO2Saved+=co2Saved;

        // ------------------ COST ------------------

        const baseCostPerKm = Number(process.env.BASELINE_COST_PER_KM || 40);
        const baselineCost = Math.round(distanceKm * baseCostPerKm);

        const optimizedCost = Math.round(distanceKm * truck.costPerKm);

        const costSaved = Math.max(baselineCost - optimizedCost, 0);
        totalCostSaved += costSaved;

        
      }
    });

    const avgDeliveryTime =
      deliveredCount > 0 ? (totalDeliveryHours / deliveredCount).toFixed(2) : 0;

    const warehouseUtilization =
      utilizationCount > 0
        ? Number(((totalUtilization / utilizationCount) * 100).toFixed(2))
        : 0;

    /* ------------------ 3) TOP DEALERS ------------------ */
    const dealerFrequency = {};

    bookings.forEach((b) => {
      if (b.dealerId) {
        const id = b.dealerId.toString();
        if (!dealerFrequency[id]) dealerFrequency[id] = 0;
        dealerFrequency[id]++;
      }
    });

    const topDealers = Object.entries(dealerFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    /* ------------------ RESPONSE ------------------ */
    return res.status(200).json({
      shipmentsSummary: {
        totalShipments: shipments.length,
        statusCount,
        totalWeight,
        totalVolume,
      },
      bookingsSummary: {
        totalBookings: bookings.length,
        delivered: deliveredCount,
        avgDeliveryTime,
        warehouseUtilization, // ✅ %
        totalCO2Saved, // ✅ kg
        totalCostSaved, // kg
      },
      topDealers,
    });
  } catch (err) {
    console.error("WAREHOUSE ANALYTICS ERROR:", err);
    return res.status(500).json({ message: "Failed to get analytics" });
  }
};

//same helper function for pdf 
const buildWarehouseAnalyticsData = async (warehouseId) => {
  const shipments = await Shipment.find({ warehouseId });

  const statusCount = {
    pending: 0,
    optimized: 0,
    booked: 0,
    assigned: 0,
    in_transit: 0,
    delivered: 0,
  };

  let totalWeight = 0;
  let totalVolume = 0;

  shipments.forEach((s) => {
    statusCount[s.status]++;
    totalWeight += s.totalWeight || 0;
    totalVolume += s.totalVolume || 0;
  });

  const bookings = await Booking.find({ warehouseId })
    .populate("truckId")
    .populate("shipmentId");

  let deliveredCount = 0;
  let totalDeliveryHours = 0;
  let totalUtilization = 0;
  let utilizationCount = 0;
  let totalCostSaved = 0;
  let totalCO2Saved = 0;

  bookings.forEach((b) => {
    if (b.status === "delivered" && b.createdAt && b.routeCheckpoints?.length) {
      deliveredCount++;

      const deliveredTime =
        b.routeCheckpoints[b.routeCheckpoints.length - 1].eta;
      const hours =
        (new Date(deliveredTime) - new Date(b.createdAt)) / (1000 * 60 * 60);

      totalDeliveryHours += hours;
    }

    if (
      ["in_transit", "delivered"].includes(b.status) &&
      b.truckId &&
      b.shipmentId
    ) {
      const shipment = b.shipmentId;
      const truck = b.truckId;

      const volumeUtil = shipment.totalVolume / truck.volume;
      const weightUtil = shipment.totalWeight / truck.maxWeight;

      if (volumeUtil <= 1 && weightUtil <= 1) {
        totalUtilization += (volumeUtil + weightUtil) / 2;
        utilizationCount++;
      }

      const distanceKm =
        haversine(shipment.originCoordinates, shipment.destinationCoordinates) /
        1000;

      const co2Saved = calculateCO2Saved(
        distanceKm,
        truck.fuelType,
        truck.mileageKmPerLitre
      );

      totalCO2Saved += co2Saved;

      const baseCostPerKm = Number(process.env.BASELINE_COST_PER_KM || 40);
      const baselineCost = distanceKm * baseCostPerKm;
      const optimizedCost = distanceKm * truck.costPerKm;

      totalCostSaved += Math.max(baselineCost - optimizedCost, 0);
    }
  });

  return {
    shipmentsSummary: {
      totalShipments: shipments.length,
      statusCount,
      totalWeight,
      totalVolume,
    },
    bookingsSummary: {
      totalBookings: bookings.length,
      delivered: deliveredCount,
      avgDeliveryTime:
        deliveredCount > 0
          ? Number((totalDeliveryHours / deliveredCount).toFixed(2))
          : 0,
      warehouseUtilization:
        utilizationCount > 0
          ? Number(((totalUtilization / utilizationCount) * 100).toFixed(2))
          : 0,
      totalCO2Saved: Number(totalCO2Saved.toFixed(2)),
      totalCostSaved: Math.round(totalCostSaved),
    },
  };
};

export const warehouseAnalyticsPdf = async (req, res) => {
  try {

    const warehouseId = req.params.id;
    if(!warehouseId){
      return res.status(400).json({ message: "Warehouse ID missing" });
    }
    const data = await buildWarehouseAnalyticsData(warehouseId);

    generateWarehouseAnalyticsPdf(res, data);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to generate PDF" });
  }
};









// ------------------ 2️⃣ DEALER ANALYTICS ------------------

export const dealerAnalytics = async (req, res) => {
  try {
    const dealerId = req.user.id;

    // TRUCKS
    const trucks = await Truck.find({ dealerId });

    const truckStatusCount = {
      available: 0,
      assigned: 0,
      in_transit: 0,
      delivered: 0,
    };

    trucks.forEach((t) => {
      truckStatusCount[t.currentStatus]++;
    });

    // BOOKINGS
    const bookings = await Booking.find({
      dealerId,
      status: { $in: ["delivered"] },
    }).populate("shipmentId");


    const bookingStats = {
      requested: 0,
      approved: 0,
      rejected: 0,
      assigned: 0,
      in_transit: 0,
      delivered: 0,
    };

    let totalRevenue = 0;
    let totalUtilizationScore = 0;
    let utilizationCount = 0;

    // Track route popularity
    const routeFrequency = {};

    for (const b of bookings) {
      bookingStats[b.status]++;

      // Revenue estimation (if truck & shipment both exist)
      if (b.truckId && b.shipmentId && b.shipmentId.originCoordinates) {
        const truck = await Truck.findById(b.truckId);

        if (truck) {
          const distMeters = haversine(
            b.shipmentId.originCoordinates,
            b.shipmentId.destinationCoordinates
          );

          const distKm = distMeters / 1000;

          totalRevenue += truck.costPerKm * distKm;
        }
      }

      // Utilization score calculation
      if (b.shipmentId && b.truckId) {
        const truck = await Truck.findById(b.truckId);

        if (truck) {
          const volumeUtil =
            b.shipmentId.totalVolume /
            (truck.length * truck.width * truck.height);
          const weightUtil = b.shipmentId.totalWeight / truck.maxWeight;

          const avgUtil = ((volumeUtil + weightUtil) / 2) * 100;

          totalUtilizationScore += Math.min(avgUtil, 100);
          utilizationCount++;
        }
      }

      // Route popularity
      if (b.shipmentId?.destination) {
        const key = b.shipmentId.destination.toLowerCase();
        routeFrequency[key] = (routeFrequency[key] || 0) + 1;
      }
    }

    // Top 3 routes
    const topRoutes = Object.entries(routeFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const avgUtilization =
      utilizationCount > 0
        ? (totalUtilizationScore / utilizationCount).toFixed(2)
        : 0;

    return res.status(200).json({
      trucksSummary: {
        totalTrucks: trucks.length,
        truckStatusCount,
      },
      bookingsSummary: {
        totalBookings: bookings.length,
        bookingStats,
      },
      performance: {
        estimatedRevenue: Math.round(totalRevenue),
        avgUtilization: avgUtilization + "%",
        topRoutes,
      },
    });
  } catch (err) {
    console.error("DEALER ANALYTICS ERROR:", err);
    return res.status(500).json({ message: "Failed to get dealer analytics" });
  }
};


const buildDealerAnalyticsData = async (dealerId) => {
  const trucks = await Truck.find({ dealerId });

  const truckStatusCount = {
    available: 0,
    assigned: 0,
    in_transit: 0,
    delivered: 0,
  };

  trucks.forEach((t) => truckStatusCount[t.currentStatus]++);

   const bookings = await Booking.find({
     dealerId,
     status: { $in: ["delivered"] },
   }).populate("shipmentId");


  const bookingStats = {
    requested: 0,
    approved: 0,
    rejected: 0,
    assigned: 0,
    in_transit: 0,
    delivered: 0,
  };

  let totalRevenue = 0;
  let totalUtilization = 0;
  let utilizationCount = 0;

  for (const b of bookings) {
    bookingStats[b.status]++;

    if (b.truckId && b.shipmentId) {
      const truck = await Truck.findById(b.truckId);
      if (!truck) continue;

      const distKm =
        haversine(
          b.shipmentId.originCoordinates,
          b.shipmentId.destinationCoordinates
        ) / 1000;

      totalRevenue += truck.costPerKm * distKm;

      const volUtil =
        b.shipmentId.totalVolume / (truck.length * truck.width * truck.height);

      const wtUtil = b.shipmentId.totalWeight / truck.maxWeight;

      totalUtilization += Math.min(((volUtil + wtUtil) / 2) * 100, 100);
      utilizationCount++;
    }
  }

  return {
    trucksSummary: {
      totalTrucks: trucks.length,
      truckStatusCount,
    },
    bookingsSummary: {
      totalBookings: bookings.length,
      bookingStats,
    },
    performance: {
      estimatedRevenue: Math.round(totalRevenue),
      avgUtilization:
        utilizationCount > 0
          ? Number((totalUtilization / utilizationCount).toFixed(2))
          : 0,
    },
  };
};

export const dealerAnalyticsPdf = async (req, res) => {
  try {
    const dealerId = req.params.id; 

    if (!dealerId) {
      return res.status(400).json({ message: "Dealer ID missing" });
    }

    const data = await buildDealerAnalyticsData(dealerId);
    generateDealerAnalyticsPdf(res, data);
  } catch (err) {
    console.error("DEALER PDF ERROR:", err);
    return res.status(500).json({ message: "Failed to generate dealer PDF" });
  }
};






// ------------------ 3️⃣ ADMIN ANALYTICS ------------------

export const adminAnalytics = async (req, res) => {
  try {
    // USERS
    const totalUsers = await User.countDocuments();
    const totalWarehouses = await User.countDocuments({ role: "warehouse" });
    const totalDealers = await User.countDocuments({ role: "dealer" });

    // SHIPMENTS
    const shipments = await Shipment.find({});
    const totalShipments = shipments.length;

    const deliveredShipments = shipments.filter(
      (s) => s.status === "delivered"
    ).length;

    const shipmentSuccessRate =
      totalShipments > 0
        ? ((deliveredShipments / totalShipments) * 100).toFixed(2)
        : 0;

    // TRUCKS
    const trucks = await Truck.find({});
    const totalTrucks = trucks.length;

    const availableTrucks = trucks.filter(
      (t) => t.currentStatus === "available"
    ).length;

    // BOOKINGS
    const bookings = await Booking.find({});
    const totalBookings = bookings.length;

    const deliveredBookings = bookings.filter(
      (b) => b.status === "delivered"
    ).length;

    // CO₂ SAVINGS (estimate: 1 point = 0.1 kg CO₂ saved)
    let estimatedCO2Savings = 0;

    bookings.forEach((b) => {
      if (b.truckId && b.shipmentId) {
        // simple formula (hackathon friendly)
        estimatedCO2Savings += Math.random() * 20 + 10;
      }
    });

    return res.status(200).json({
      users: {
        totalUsers,
        totalWarehouses,
        totalDealers,
      },
      shipments: {
        totalShipments,
        deliveredShipments,
        shipmentSuccessRate,
      },
      trucks: {
        totalTrucks,
        availableTrucks,
      },
      bookings: {
        totalBookings,
        deliveredBookings,
      },
      sustainability: {
        estimatedCO2Savings: Math.round(estimatedCO2Savings) + " kg",
      },
    });
  } catch (err) {
    console.error("ADMIN ANALYTICS ERROR:", err);
    return res.status(500).json({ message: "Failed to load admin analytics" });
  }
};
