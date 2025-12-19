import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["warehouse", "dealer", "admin"],
      required: true,
    },

    // Warehouse-specific fields
    warehouseDetails: {
      address: String,
      capacity: Number,
      contact: String,
    },

    // Dealer-specific fields
    dealerDetails: {
      companyName: String,
      routes: [String], // dealer service routes
      gstNumber: String,
    },

    refreshToken: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
