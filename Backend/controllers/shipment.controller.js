import Shipment from "../models/shipment.model.js";
import { getCoordinatesForCity } from "../utils/locationUtils.js";

export const createShipment = async (req, res) => {
  try {
    const { origin, destination, deadline, boxes } = req.body;
    const warehouseId = req.user.id;

    if (!origin || !destination) {
      return res
        .status(400)
        .json({ message: "Origin and destination required" });
    }

    if (!boxes || boxes.length === 0) {
      return res.status(400).json({ message: "At least one box is required" });
    }

    // ---------------------------------------------------------
    // 1️⃣ Calculate total volume & weight
    // ---------------------------------------------------------
    let totalVolume = 0;
    let totalWeight = 0;

    boxes.forEach((box) => {
      const volume = (box.length || 0) * (box.width || 0) * (box.height || 0);
      totalVolume += volume;
      totalWeight += box.weight || 0;
    });

    // ---------------------------------------------------------
    // 2️⃣ Geocode origin & destination
    // ---------------------------------------------------------
    const originCoords = await getCoordinatesForCity(origin);
    const destinationCoords = await getCoordinatesForCity(destination);

    if (!originCoords) {
      return res.status(400).json({
        message: `Unable to locate origin city: ${origin}`,
      });
    }

    if (!destinationCoords) {
      return res.status(400).json({
        message: `Unable to locate destination city: ${destination}`,
      });
    }

    // ---------------------------------------------------------
    // 3️⃣ Create shipment in DB
    // ---------------------------------------------------------
    const shipment = await Shipment.create({
      warehouseId,
      origin,
      originCoordinates: originCoords,
      destination,
      destinationCoordinates: destinationCoords,
      deadline,
      boxes,
      totalVolume,
      totalWeight,
      status: "pending",
    });

    return res.status(201).json({
      message: "Shipment created successfully",
      shipment,
    });
  } catch (err) {
    console.error("CREATE SHIPMENT ERROR:", err);
    return res.status(500).json({ message: "Failed to create shipment" });
  }
};


export const getMyShipments = async (req, res) => {
  try {
    const warehouseId = req.user.id;

    const shipments = await Shipment.find({ warehouseId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({ shipments });
  } catch (err) {
    console.error("GET SHIPMENTS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch shipments" });
  }
};

export const getShipmentById = async (req, res) => {
  try {
    const shipmentId = req.params.id;

    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    return res.status(200).json({ shipment });
  } catch (err) {
    console.error("GET SHIPMENT ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch shipment" });
  }
};

export const updateShipment = async (req, res) => {
  try {
    const { shipmentId } = req.params;
    const warehouseId = req.user.id;

    // Allowed fields that can be updated
    const { origin, destination, deadline, boxes } = req.body;

    // Make sure the shipment belongs to this warehouse
    const shipment = await Shipment.findOne({
      _id: shipmentId,
      warehouseId,
    });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found or unauthorized to update",
      });
    }

    // -----------------------------------
    // 1️⃣ Recalculate volume & weight if boxes updated
    // -----------------------------------
    let totalVolume = shipment.totalVolume;
    let totalWeight = shipment.totalWeight;

    if (boxes && Array.isArray(boxes)) {
      totalVolume = 0;
      totalWeight = 0;

      boxes.forEach((box) => {
        const vol = (box.length || 0) * (box.width || 0) * (box.height || 0);
        totalVolume += vol;
        totalWeight += box.weight || 0;
      });

      shipment.boxes = boxes; // Replace full box list
    }

    // -----------------------------------
    // 2️⃣ Update simple fields
    // -----------------------------------
    if (origin) shipment.origin = origin;
    if (destination) shipment.destination = destination;
    if (deadline) shipment.deadline = deadline;

    // -----------------------------------
    // 3️⃣ If origin/destination changed → recalc geocode
    // -----------------------------------
    if (origin && origin !== shipment.origin) {
      const originCoords = await getCoordinatesForCity(origin);
      if (!originCoords)
        return res.status(400).json({ message: "Invalid origin city" });
      shipment.originCoordinates = originCoords;
    }

    if (destination && destination !== shipment.destination) {
      const destCoords = await getCoordinatesForCity(destination);
      if (!destCoords)
        return res.status(400).json({ message: "Invalid destination city" });
      shipment.destinationCoordinates = destCoords;
    }

    // Update final computed values
    shipment.totalVolume = totalVolume;
    shipment.totalWeight = totalWeight;

    // -----------------------------------
    // 4️⃣ Save updated shipment
    // -----------------------------------
    await shipment.save();

    return res.status(200).json({
      message: "Shipment updated successfully",
      shipment,
    });
  } catch (err) {
    console.error("UPDATE SHIPMENT ERROR:", err);
    return res.status(500).json({
      message: "Failed to update shipment",
    });
  }
};



export const deleteShipment = async (req, res) => {
  try {
    const { shipmentId } = req.params;
    const warehouseId = req.user.id; // from authMiddleware

   
    const shipment = await Shipment.findOne({ _id: shipmentId, warehouseId });

    if (!shipment) {
      return res.status(404).json({
        message:
          "Shipment not found or you do not have permission to delete it",
      });
    }

  
    await Shipment.findByIdAndDelete(shipmentId);

    return res.status(200).json({
      message: "Shipment deleted successfully",
      shipmentId,
    });
  } catch (err) {
    console.error("DELETE SHIPMENT ERROR:", err);
    return res.status(500).json({
      message: "Failed to delete shipment",
    });
  }
};


