// controllers/track.controller.js
import Booking from "../models/booking.model.js";
import Truck from "../models/truck.model.js";
import Shipment from "../models/shipment.model.js";

export const trackBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("truckId")
      .populate("shipmentId")
      .populate("warehouseId");
    if (!booking) return res.status(404).json({ message: "Not found" });

    const total = booking.routeCheckpoints?.length || 0;
    const idx = Math.min(booking.currentCheckpointIndex || 0, total - 1);
    const currentCityObj =
      booking.routeCheckpoints && booking.routeCheckpoints[Math.max(0, idx)];
    const truck = booking.truckId;

    // Get status timestamps from tracking history
    const statusTimestamps = {};
    booking.tracking.forEach((track) => {
      statusTimestamps[track.status] = track.timestamp;
    });

    res.json({
      bookingId: booking._id,
      status: booking.status,
      progressPercent: booking.progressPercent,
      eta: booking.eta,
      currentCheckpointIndex: booking.currentCheckpointIndex,
      currentCity:
        currentCityObj?.city ||
        (truck ? "Unknown" : booking.shipmentId.destination),
      currentLocation: truck
        ? truck.currentLocation
        : currentCityObj?.coords || null,
      routeCheckpoints: booking.routeCheckpoints, // send if you want to draw timeline
      statusTimestamps, // add status timestamps
      truckInfo: truck
        ? {
            truckName: truck.truckName,
            driver: truck.driver,
          }
        : null,
      warehouseInfo: booking.warehouseId
        ? {
            name: booking.warehouseId.name,
            location: booking.warehouseId.location,
          }
        : null,
      shipmentInfo: {
        origin: booking.shipmentId.origin,
        destination: booking.shipmentId.destination,
      },
    });
  } catch (err) {
    console.error("TRACK BOOKING ERR:", err);
    return res.status(500).json({ message: "Failed to get tracking" });
  }
};
