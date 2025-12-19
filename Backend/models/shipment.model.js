import mongoose from "mongoose";

const boxSchema = new mongoose.Schema({
  length: Number,
  width: Number,
  height: Number,
  weight: Number,
  fragile: Boolean,
  description: String,
});

const shipmentSchema = new mongoose.Schema(
  {
    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // User enters city name: "Indore"
    origin: {
      type: String,
      required: true,
    },

    // Backend stores geocoded coordinates for origin
    originCoordinates: {
      lat: Number,
      lng: Number,
    },

    // User enters city name: "Nagpur"
    destination: {
      type: String,
      required: true,
    },

    // Backend stores geocoded coordinates for destination
    destinationCoordinates: {
      lat: Number,
      lng: Number,
    },

    deadline: {
      type: Date,
      required: true,
    },

    boxes: [boxSchema],

    totalVolume: Number,
    totalWeight: Number,

    status: {
      type: String,
      enum: [
        "pending",
        "optimized",
        "booked",
        "assigned",
        "in_transit",
        "delivered",
      ],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Shipment", shipmentSchema);
