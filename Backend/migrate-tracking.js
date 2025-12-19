// Migration script to add missing status entries to existing bookings
import mongoose from "mongoose";
import Booking from "./models/booking.model.js";
import dotenv from "dotenv";

dotenv.config();

const migrateTracking = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/cargo-mesh"
    );

    const bookings = await Booking.find({
      $or: [
        { status: { $in: ["assigned", "in_transit", "delivered"] } },
        { "tracking.status": { $in: ["assigned", "in_transit", "delivered"] } },
      ],
    });

    console.log(`Found ${bookings.length} bookings to check`);

    for (const booking of bookings) {
      const trackingStatuses = booking.tracking.map((t) => t.status);
      let needsUpdate = false;

      // Check if assigned status is missing but booking has truckId
      if (booking.truckId && !trackingStatuses.includes("assigned")) {
        booking.tracking.push({ status: "assigned" });
        needsUpdate = true;
      }

      // Check if in_transit status is missing but status is in_transit or delivered
      if (
        ["in_transit", "delivered"].includes(booking.status) &&
        !trackingStatuses.includes("in_transit")
      ) {
        booking.tracking.push({ status: "in_transit" });
        needsUpdate = true;
      }

      // Check if delivered status is missing but status is delivered
      if (
        booking.status === "delivered" &&
        !trackingStatuses.includes("delivered")
      ) {
        booking.tracking.push({ status: "delivered" });
        needsUpdate = true;
      }

      if (needsUpdate) {
        await booking.save();
        console.log(`Updated booking ${booking._id}`);
      }
    }

    console.log("Migration completed");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
};

migrateTracking();
