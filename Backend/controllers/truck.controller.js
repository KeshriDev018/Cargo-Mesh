import Truck from "../models/truck.model.js";
import {getCoordinatesForCity} from "../utils/locationUtils.js"

import { getCityFromCoordinates } from "../utils/reverseGeoCode.js";
import Booking from "../models/booking.model.js"
import Shipment from "../models/shipment.model.js";
import { buildRouteCheckpointsWithETA } from "../utils/etaUtils.js";

export const addTruck = async (req, res) => {
  try {
    const dealerId = req.user.id;

    const {
      truckName,
      truckType,
      length,
      width,
      height,
      maxWeight,
      costPerKm,
      availableRoutes, // ["Mumbai", "Pune"]
      baseCity, // "Mumbai"
      currentLocationCity, // "Thane"
      fuelType,
      mileageKmPerLitre,
      driver,
    } = req.body;

    // 1️⃣ Convert base city to coordinates
    let baseCityCoordinates = null;
    if (baseCity) {
      baseCityCoordinates = await getCoordinatesForCity(baseCity);
    }

    // 2️⃣ Convert current location city to coordinates
    let currentLocation = { lat: 0, lng: 0 };
    if (currentLocationCity) {
      currentLocation = await getCoordinatesForCity(currentLocationCity);
    }

    // 3️⃣ Create the truck
    const truck = await Truck.create({
      dealerId,
      truckName,
      truckType,
      length,
      width,
      height,
      maxWeight,
      costPerKm,
      availableRoutes, // stored as city names (correct)
      baseCity,
      baseCityCoordinates,
      currentLocationCity,
      currentLocation,
      mileageKmPerLitre,
      fuelType,
      driver
    });

    return res.status(201).json({
      message: "Truck added successfully",
      truck,
    });
  } catch (err) {
    console.error("ADD TRUCK ERROR:", err);
    return res.status(500).json({ message: "Failed to add truck" });
  }
};



export const getTruckById = async (req, res) => {
  try {
    const truckId = req.params.id;

    const truck = await Truck.findById(truckId);

    if (!truck) {
      return res.status(404).json({ message: "Truck not found" });
    }

    return res.status(200).json({ truck });
  } catch (err) {
    console.error("GET TRUCK ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch truck" });
  }
};


export const getMyTrucks = async (req, res) => {
  try {
    const dealerId = req.user.id;

    const trucks = await Truck.find({ dealerId }).sort({ createdAt: -1 });

    return res.status(200).json({ trucks });
  } catch (err) {
    console.error("GET TRUCKS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch trucks" });
  }
};



export const updateTruck = async (req, res) => {
  try {
    const truckId = req.params.id;
    const dealerId = req.user.id;

 
    const truck = await Truck.findOne({ _id: truckId, dealerId });
    if (!truck) {
      return res
        .status(404)
        .json({ message: "Truck not found or unauthorized" });
    }

    const {
      truckName,
      truckType,
      length,
      width,
      height,
      maxWeight,
      costPerKm,
      availableRoutes,
      baseCity,
      currentLocationCity,
      currentStatus,
      fuelType,
      mileageKmPerLitre,
  
    } = req.body;

    // 🟦 Update basic fields if provided
    if (truckName) truck.truckName = truckName;
    if (truckType) truck.truckType = truckType;

    if (length) truck.length = length;
    if (width) truck.width = width;
    if (height) truck.height = height;

    if (maxWeight) truck.maxWeight = maxWeight;
    if (costPerKm) truck.costPerKm = costPerKm;

    if (availableRoutes) truck.availableRoutes = availableRoutes;

    if (currentStatus) truck.currentStatus = currentStatus;

    if (fuelType) truck.fuelType = fuelType;
    if (mileageKmPerLitre) truck.mileageKmPerLitre = mileageKmPerLitre;
    



    // 🟩 Auto-generate volume (only if dimensions change)
    if (length || width || height) {
      truck.volume = truck.length * truck.width * truck.height;
    }

    // 🟧 Update base city → geocode it
    if (baseCity) {
      truck.baseCity = baseCity;
      truck.baseCityCoordinates = await getCoordinatesForCity(baseCity);
    }

    // 🟨 Update currentLocationCity → geocode it
    if (currentLocationCity) {
      truck.currentLocationCity = currentLocationCity;
      truck.currentLocation = await getCoordinatesForCity(currentLocationCity);
    }

    // 📝 Save truck
    await truck.save();

    return res.status(200).json({
      message: "Truck updated successfully",
      truck,
    });
  } catch (err) {
    console.error("UPDATE TRUCK ERROR:", err);
    return res.status(500).json({ message: "Failed to update truck" });
  }
};

export const addDriverToTruck = async (req, res) => {
  try {
    const  truckId  = req.params.id;
   
    const { name, phone, licenseNumber, experienceYears } = req.body;

    const truck = await Truck.findById(truckId);
    if (!truck) {
      return res.status(404).json({ message: "Truck not found" });
    }

    // Add / update driver (ALL OPTIONAL)
    truck.driver = {
      name: name || "",
      phone: phone || "",
      licenseNumber: licenseNumber || "",
      experienceYears: experienceYears || null,
    };

    await truck.save();

    return res.status(200).json({
      message: "Driver added successfully",
      driver: truck.driver,
    });
  } catch (error) {
    console.error("ADD DRIVER ERROR:", error);
    return res.status(500).json({ message: "Failed to add driver" });
  }
};


export const deleteTruck = async (req, res) => {
  try {
    const truckId = req.params.id;
    const dealerId = req.user.id;

    const truck = await Truck.findOneAndDelete({ _id: truckId, dealerId });

    if (!truck) {
      return res
        .status(404)
        .json({ message: "Truck not found or unauthorized" });
    }

    return res.status(200).json({ message: "Truck removed successfully" });
  } catch (err) {
    console.error("DELETE TRUCK ERROR:", err);
    return res.status(500).json({ message: "Failed to delete truck" });
  }
};

export const getTruckStatus = async (req, res) => {
  try {
    const truckId = req.params.id;
    const dealerId = req.user.id;

    const truck = await Truck.findOne({ _id: truckId, dealerId }).populate(
      "currentShipmentId"
    );

    if (!truck) {
      return res
        .status(404)
        .json({ message: "Truck not found or unauthorized" });
    }

    return res.status(200).json({
      truckId: truck._id,
      currentStatus: truck.currentStatus,
      shipment: truck.currentShipmentId,
    });
  } catch (err) {
    console.error("STATUS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch truck status" });
  }
};

export const getTruckLocation = async (req, res) => {
  try {
    const truck = await Truck.findById(req.params.id).select(
      "currentLocation currentLocationCity"
    );

    if (!truck) {
      return res.status(404).json({ message: "Truck not found" });
    }

    return res.status(200).json({
      city: truck.currentLocationCity || "Unknown",
      coordinates: truck.currentLocation,
      message: `Truck currently near ${truck.currentLocationCity || "Unknown"}`,
    });
  } catch (err) {
    console.error("FETCH TRUCK LOCATION ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch location" });
  }
};







