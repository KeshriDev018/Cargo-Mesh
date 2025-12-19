import express from "express";
import {
  createShipment,
  getMyShipments,
  getShipmentById,
  deleteShipment,
  updateShipment
} from "../controllers/shipment.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";

const router = express.Router();


router.post(
  "/create",
  authMiddleware,
  roleMiddleware("warehouse"),
  createShipment
);



router.get("/my", authMiddleware, roleMiddleware("warehouse"), getMyShipments);


router.get("/:id", authMiddleware, getShipmentById);

router.put(
  "/:shipmentId",
  authMiddleware,
  roleMiddleware("warehouse"),
  updateShipment
);


router.delete(
  "/:shipmentId",
  authMiddleware,
  roleMiddleware("warehouse"),
  deleteShipment
);


export default router;
