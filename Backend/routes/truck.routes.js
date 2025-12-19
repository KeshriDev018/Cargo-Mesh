import express from "express";
import {
  addTruck,
  getMyTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
  getTruckStatus,
  getTruckLocation,
  addDriverToTruck
} from "../controllers/truck.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";

const router = express.Router();


router.post("/add", authMiddleware, roleMiddleware("dealer"), addTruck);


router.get("/my", authMiddleware, roleMiddleware("dealer"), getMyTrucks);


router.get("/:id", authMiddleware, roleMiddleware("dealer"), getTruckById);


router.put("/:id", authMiddleware, roleMiddleware("dealer"), updateTruck);

router.post("/:id/driver", authMiddleware, roleMiddleware("dealer"), addDriverToTruck);


router.delete("/:id", authMiddleware, roleMiddleware("dealer"), deleteTruck);

router.get(
  "/:id/status",
  authMiddleware,
  roleMiddleware("dealer"),
  getTruckStatus
);

router.get("/:id/location", authMiddleware, getTruckLocation);




export default router;
