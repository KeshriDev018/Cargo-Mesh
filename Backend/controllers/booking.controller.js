import Booking from "../models/booking.model.js";
import Truck from "../models/truck.model.js";
import { buildRouteCheckpointsWithETA } from "../utils/etaUtils.js";
import Shipment from "../models/shipment.model.js";
import { EMISSION_FACTORS, BASELINE_MILEAGE } from "../constants.js";
import { sendEmail } from "../utils/sendEmail.js";
import { generateCO2Pdf } from "../utils/generateCO2Pdf.js";
import User from "../models/user.model.js"


import haversine from "haversine-distance";
import {
  calculateFuelConsumed,
  calculateCO2Emitted,
  calculateCO2Saved,
} from "../utils/CO2Utils.js";

export const createBooking = async (req, res) => {
  try {
    const warehouseId = req.user.id;
    const { shipmentId, truckId } = req.body;

    // Validate truck
    const truck = await Truck.findById(truckId);
    if (!truck) {
      return res.status(404).json({ message: "Truck not found" });
    }

    // Dealer ID from truck
    const dealerId = truck.dealerId;


    const activeBooking = await Booking.findOne({
      shipmentId,
      status: { $in: ["requested","approved", "assigned", "in_transit"] },
    });

    if (activeBooking) {
      return res.status(409).json({
        message: "Shipment already has an active booking",
      });
    }


    // 1️⃣ Create booking
    const booking = await Booking.create({
      shipmentId,
      truckId,
      warehouseId,
      dealerId,
      status: "requested",
      tracking: [{ status: "requested" }],
    });

    // 2️⃣ Update shipment status to "booked"
    await Shipment.findByIdAndUpdate(shipmentId, {
      status: "booked",
    });

    User.findById(dealerId)
      .then((dealer) => {
        if (dealer?.email) {
          sendEmail({
            to: dealer.email,
            subject: "New Booking Request Received",
            html: `
              <h3>🚛 New Booking Request</h3>
              <p>You have received a new shipment booking request.</p>
              <p><b>Booking ID:</b> ${booking._id}</p>
              <p>Please log in to CargoMesh to approve or reject this request.</p>
            `,
          });
        }
      })
      .catch((err) => console.error("EMAIL ERROR:", err));
    
     res.status(201).json({
      message: "Booking request created",
      booking,
    });


    

      return;

    
  } catch (err) {
    console.error("CREATE BOOKING ERROR:", err);
    return res.status(500).json({ message: "Failed to create booking" });
  }
};

export const approveBooking = async (req, res) => {
  try {
    const dealerId = req.user.id;
    const bookingId = req.params.id;

    const booking = await Booking.findOne({ _id: bookingId, dealerId });

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = "approved";
    booking.tracking.push({ status: "approved" });

    await booking.save();

    await Shipment.findByIdAndUpdate(booking.shipmentId, {
      status: "booked",
    });

    const warehouse = await User.findById(booking.warehouseId);

    if (warehouse?.email) {
       sendEmail({
        to: warehouse.email,
        subject: "Booking Approved",
        html: `
          <h3>✅ Booking Approved</h3>
          <p>Your booking has been approved by the dealer.</p>
          <p><b>Booking ID:</b> ${booking._id}</p>
          <p>You will be notified once a truck is assigned.</p>
        `,
      });
    }




    return res.status(200).json({
      message: "Booking approved",
      booking,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to approve booking" });
  }
};

export const rejectBooking = async (req, res) => {
  try {
    const dealerId = req.user.id;
    const bookingId = req.params.id;

    const booking = await Booking.findOne({ _id: bookingId, dealerId });

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = "rejected";
    booking.tracking.push({ status: "rejected" });

    await Shipment.findByIdAndUpdate(booking.shipmentId, {
      status: "pending",
    });



    await booking.save();

    const warehouse = await User.findById(booking.warehouseId);

    if (warehouse?.email) {
       sendEmail({
        to: warehouse.email,
        subject: "Booking Rejected",
        html: `
          <h3>❌ Booking Rejected</h3>
          <p>Your booking request was rejected by the dealer.</p>
          <p><b>Booking ID:</b> ${booking._id}</p>
          <p>You can try booking another available truck.</p>
        `,
      });
    }

    return res.status(200).json({
      message: "Booking rejected",
      booking,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to reject booking" });
  }
};

export const assignTruck = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const dealerId = req.user.id;
    const truckId = req.body.truckId;

    const booking = await Booking.findById(bookingId).populate("shipmentId");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (!truckId) return res.status(400).json({ message: "truckId required" });
    const truck = await Truck.findOne({ _id: truckId, dealerId });
    if (!truck)
      return res
        .status(404)
        .json({ message: "Truck not found or unauthorized" });

    const routeCities =
      truck.availableRoutes && truck.availableRoutes.length
        ? truck.availableRoutes
        : [];

    const originCoords = booking.shipmentId.originCoordinates;
    const originCityName = booking.shipmentId.origin;

    const destinationCoords = booking.shipmentId.destinationCoordinates;
    const destinationCityName = booking.shipmentId.destination;

    const { routeCheckpoints, overallEta } = await buildRouteCheckpointsWithETA(
      {
        routeCities,
        originCoords,
        originCityName,
        destinationCoords,
        destinationCityName,
        avgSpeedKmph: Number(process.env.AVG_TRUCK_SPEED_KMPH || 40),
        startTime: new Date(),
        demoSpeedMultiplier: Number(process.env.DEMO_SPEED_MULTIPLIER || 60),
      }
    );

    booking.routeCheckpoints = routeCheckpoints;
    booking.currentCheckpointIndex = 0;
    booking.progressPercent = 0;
    booking.eta = overallEta;
    booking.truckId = truck._id;
    booking.status = "assigned";
    booking.tracking.push({ status: "assigned" });

    await booking.save();

    // Simulate status change to in_transit after assignment
    booking.status = "in_transit";
    booking.tracking.push({ status: "in_transit" });

    await booking.save();

    await Shipment.findByIdAndUpdate(booking.shipmentId._id, {
      status: "in_transit",
    });

    truck.currentStatus = "in_transit";
    truck.currentShipmentId = booking.shipmentId._id;

    if (routeCheckpoints.length) {
      await Truck.findByIdAndUpdate(truck._id, {
        currentLocation: routeCheckpoints[0].coords,
        currentLocationCity: routeCheckpoints[0].city,
      });
    } else {
      await Truck.findByIdAndUpdate(truck._id, {
        currentLocation: originCoords,
        currentLocationCity: booking.shipmentId.origin,
      });
    }

    const warehouse = await User.findById(booking.warehouseId);

    if (warehouse?.email) {
       sendEmail({
        to: warehouse.email,
        subject: "Truck Assigned to Your Booking",
        html: `
      <h3>🚚 Truck Assigned</h3>
      <p>A truck has been successfully assigned to your shipment.</p>
      <p><b>Booking ID:</b> ${booking._id}</p>
      <p><b>Truck:</b> ${truck.truckName}</p>
      <p>Your shipment will start shortly.</p>
    `,
      });
    }

    return res
      .status(200)
      .json({ message: "Truck assigned and route scheduled", booking });
  } catch (err) {
    console.error("ASSIGN TRUCK ERROR:", err);
    return res.status(500).json({ message: "Failed to assign truck" });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = status;
    booking.tracking.push({ status });

    await booking.save();

    return res.status(200).json({
      message: `Booking status updated to ${status}`,
      booking,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update status" });
  }
};

export const getDealerBookings = async (req, res) => {
  try {
    const dealerId = req.user.id;
    const limit = parseInt(req.query.limit) || 0;

    const bookings = await Booking.find({ dealerId })
      .populate("shipmentId")
      .populate("truckId")
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.status(200).json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch bookings" });
  }
};

export const getWarehouseBookings = async (req, res) => {
  try {
    const warehouseId = req.user.id;

    const bookings = await Booking.find({ warehouseId })
      .populate("shipmentId")
      .populate("truckId")
      .populate("dealerId", "name email");

    return res.status(200).json({ bookings });
  } catch (err) {
    console.error("GET WAREHOUSE BOOKINGS ERROR:", err);
    return res
      .status(500)
      .json({ message: "Failed to fetch warehouse bookings" });
  }
};




export const getCO2ReportForBooking = async (req, res) => {
  try {
    
  
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId)
      .populate("truckId")
      .populate("shipmentId");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "delivered") {
      return res.status(400).json({
        message: "CO₂ report available only after delivery",
      });
    }

    const truck = booking.truckId;
    const checkpoints = booking.routeCheckpoints;

    if (!truck || !checkpoints || checkpoints.length < 2) {
      return res.status(400).json({
        message: "Insufficient data to calculate CO₂",
      });
    }

    // 1️⃣ Calculate total distance travelled
    let totalDistanceKm = 0;

    for (let i = 1; i < checkpoints.length; i++) {
      const prev = checkpoints[i - 1].coords;
      const curr = checkpoints[i].coords;
      totalDistanceKm += haversine(prev, curr) / 1000;
    }

    totalDistanceKm = Number(totalDistanceKm.toFixed(2));

    // 2️⃣ Fuel & CO₂ calculations
    const baselineFuel = totalDistanceKm / BASELINE_MILEAGE;

     const fuelConsumed = calculateFuelConsumed(
       totalDistanceKm,
       truck.mileageKmPerLitre
     );
    
    const baselineCO2 = baselineFuel * EMISSION_FACTORS.diesel;

    const co2Emitted = calculateCO2Emitted(truck.fuelType, fuelConsumed);

    const co2Saved = calculateCO2Saved(
      totalDistanceKm,
      truck.fuelType,
      truck.mileageKmPerLitre
    );
    
   
    
    
    

   

    const fuelSaved = Number(
      Math.max(0, baselineFuel - fuelConsumed).toFixed(2)
    );


    

    return res.status(200).json({
      bookingId,
      truck: {
        name: truck.truckName,
        fuelType: truck.fuelType,
        mileage: truck.mileageKmPerLitre,
      },
      journey: {
        distanceKm: totalDistanceKm,
      },
      emissions: {
        withoutOptimizationKg: Number(baselineCO2.toFixed(2)),
        withOptimizationKg: co2Emitted,
        co2SavedKg: co2Saved,
        reductionPercent: baselineCO2
          ? Number(((co2Saved / baselineCO2) * 100).toFixed(2))
          : 0,
      },
      fuel: {
        withoutOptimization: Number(baselineFuel.toFixed(2)),
        withOptimization: fuelConsumed,
        fuelSaved: fuelSaved,
        reductionPercent: baselineFuel
          ? Number(((fuelSaved/ baselineFuel) * 100).toFixed(2))
          : 0,
      },
      message: "CO₂ impact report generated successfully",
    });

  } catch (err) {
    console.error("CO2 REPORT ERROR:", err);
    return res.status(500).json({ message: "Failed to generate CO₂ report" });
  }
};




//helper function for getC02ReportPdf

const buildCO2ReportData = async (bookingId) => {
  const booking = await Booking.findById(bookingId)
    .populate("truckId")
    .populate("shipmentId");

  if (!booking) throw new Error("Booking not found");
  if (booking.status !== "delivered")
    throw new Error("CO₂ report available only after delivery");

  const truck = booking.truckId;
  const checkpoints = booking.routeCheckpoints;

  if (!truck || !checkpoints || checkpoints.length < 2)
    throw new Error("Insufficient data");

  let totalDistanceKm = 0;
  for (let i = 1; i < checkpoints.length; i++) {
    totalDistanceKm +=
      haversine(checkpoints[i - 1].coords, checkpoints[i].coords) / 1000;
  }

  totalDistanceKm = Number(totalDistanceKm.toFixed(2));

  const baselineFuel = totalDistanceKm / BASELINE_MILEAGE;
  const fuelConsumed = calculateFuelConsumed(
    totalDistanceKm,
    truck.mileageKmPerLitre
  );

  const baselineCO2 = baselineFuel * EMISSION_FACTORS.diesel;
  const co2Emitted = calculateCO2Emitted(truck.fuelType, fuelConsumed);
  const co2Saved = calculateCO2Saved(
    totalDistanceKm,
    truck.fuelType,
    truck.mileageKmPerLitre
  );

  const fuelSaved = Number(Math.max(0, baselineFuel - fuelConsumed).toFixed(2));

  return {
    bookingId,
    truck: {
      name: truck.truckName,
      fuelType: truck.fuelType,
      mileage: truck.mileageKmPerLitre,
    },
    journey: {
      distanceKm: totalDistanceKm,
    },
    emissions: {
      withoutOptimizationKg: Number(baselineCO2.toFixed(2)),
      withOptimizationKg: co2Emitted,
      co2SavedKg: co2Saved,
      reductionPercent: baselineCO2
        ? Number(((co2Saved / baselineCO2) * 100).toFixed(2))
        : 0,
    },
    fuel: {
      withoutOptimization: Number(baselineFuel.toFixed(2)),
      withOptimization: fuelConsumed,
      fuelSaved,
      reductionPercent: baselineFuel
        ? Number(((fuelSaved / baselineFuel) * 100).toFixed(2))
        : 0,
    },
  };
};



export const getCO2ReportPdf = async (req, res) => {
  const report = await buildCO2ReportData(req.params.id);
  // reuse your existing logic

  generateCO2Pdf(res, report);
};

