import mongoose from "mongoose";

const trackingSchema = new mongoose.Schema({
  status: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const bookingSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
    },

    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    truckId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Truck",
    },

    status: {
      type: String,
      enum: [
        "requested",
        "approved",
        "rejected",
        "assigned",
        "in_transit",
        "delivered",
      ],
      default: "requested",
    },

    tracking: [trackingSchema],

    routeCheckpoints: [
      {
        city: String,
        coords: { lat: Number, lng: Number },
        eta: Date,
      },
    ],
    currentCheckpointIndex: { type: Number, default: 0 },

    progressPercent: { type: Number, default: 0 },

   

    eta: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
