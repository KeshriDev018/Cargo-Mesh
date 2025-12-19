import express from "express";
import { optimizeShipment } from "../controllers/optimization.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";

const router = express.Router();

// Warehouse triggers optimization
router.get(
  "/:shipmentId",
  authMiddleware,
  roleMiddleware("warehouse"),
  optimizeShipment
);

export default router;
