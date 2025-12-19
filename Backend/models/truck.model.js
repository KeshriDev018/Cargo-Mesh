import mongoose from "mongoose";

const truckSchema = new mongoose.Schema(
  {
    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    truckName: {
      type: String,
      required: true,
    },

    truckType: {
      type: String,
      enum: [
        "closed_container",
        "open_container",
        "tanker",
        "refrigerated",
        "flatbed",
      ],
      required: true,
    },

    length: Number,
    width: Number,
    height: Number,

    volume: Number,

    maxWeight: {
      type: Number,
      required: true,
    },

    costPerKm: {
      type: Number,
      required: true,
    },

    availableRoutes: [String],

    baseCity: {
      type: String,
    },

    baseCityCoordinates: {
      lat: Number,
      lng: Number,
    },

    // Dealer enters a city name
    currentLocationCity: {
      type: String,
    },

    // Backend stores lat/lng
    currentLocation: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },

    currentStatus: {
      type: String,
      enum: ["available", "assigned", "in_transit", "delivered"],
      default: "available",
    },

    currentShipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shipment",
      default: null,
    },

    fuelType: {
      type: String,
      enum: ["diesel", "cng", "electric"],
      default: "diesel",
    },

    mileageKmPerLitre: {
      type: Number,
      default: 5, // average truck mileage
    },
    driver: {
      name: {
        type: String,
      },
      phone: {
        type: String,
      },
      licenseNumber: {
        type: String,
      },
      experienceYears: {
        type: Number,
      },
    },
  },
  { timestamps: true }
);

truckSchema.pre("save", function () {
  this.volume = this.length * this.width * this.height;
});

export default mongoose.model("Truck", truckSchema);
