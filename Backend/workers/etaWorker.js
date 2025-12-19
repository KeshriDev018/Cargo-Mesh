// workers/etaWorker.js
import Booking from "../models/booking.model.js";
import Truck from "../models/truck.model.js";
import Shipment from "../models/shipment.model.js";
import { sendEmail } from "../utils/sendEmail.js";
import User from "../models/user.model.js";

const INTERVAL_MS = Number(process.env.ETA_WORKER_INTERVAL_MS || 30000);

export const startEtaWorker = () => {
  setInterval(async () => {
    try {
      const bookings = await Booking.find({
        status: "in_transit",
        "routeCheckpoints.0": { $exists: true },
      });

      const now = new Date();

      for (const booking of bookings) {
        const idx = booking.currentCheckpointIndex ?? 0;
        const nextCp = booking.routeCheckpoints[idx];

        if (!nextCp) continue;

        // If ETA is passed → reached checkpoint
        if (new Date(nextCp.eta) <= now) {
          booking.currentCheckpointIndex = idx + 1;
          const total = booking.routeCheckpoints.length;

          booking.progressPercent = Math.round(((idx + 1) / total) * 100);

          // If delivered (last checkpoint)
          if (idx + 1 >= total) {
            booking.status = "delivered";
            booking.tracking.push({ status: "delivered" });
            booking.progressPercent = 100;
            booking.eta = booking.routeCheckpoints[total - 1].eta;

            // Update shipment status
            await Shipment.findByIdAndUpdate(booking.shipmentId, {
              status: "delivered",
            });

            
            const warehouse = await User.findById(booking.warehouseId);

            if (warehouse?.email) {
              await sendEmail({
                to: warehouse.email,
                subject: "Shipment Delivered Successfully",
                html: `
        <h3>📦 Shipment Delivered</h3>
        <p>Your shipment has been delivered successfully.</p>
        <p><b>Booking ID:</b> ${booking._id}</p>
        <p>You can now view the CO₂ & fuel savings report in CargoMesh.</p>
      `,
              });
            }

            // Update truck after delivery
            if (booking.truckId) {
              const lastCp = booking.routeCheckpoints[total - 1];

              await Truck.findByIdAndUpdate(booking.truckId, {
                currentStatus: "available",
                currentShipmentId: null,
                currentLocation: lastCp.coords,
                currentLocationCity: lastCp.city,
              });
            }
          } else {
            // Truck reached a checkpoint (not final)
            const reachedCp = booking.routeCheckpoints[idx];

            if (booking.truckId) {
              await Truck.findByIdAndUpdate(booking.truckId, {
                currentLocation: reachedCp.coords,
                currentLocationCity: reachedCp.city,
                currentStatus: "in_transit",
              });
            }
          }

          await booking.save();
        }
      }
    } catch (err) {
      console.error("ETA worker error:", err);
    }
  }, INTERVAL_MS);
};
