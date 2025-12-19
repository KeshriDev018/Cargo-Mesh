import express from "express";

import {
  createBooking,
  getDealerBookings,
  approveBooking,
  rejectBooking,
  assignTruck,
  updateBookingStatus,
  getWarehouseBookings,
  getCO2ReportForBooking,
  getCO2ReportPdf,
} from "../controllers/booking.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";

const router = express.Router();


router.post(
  "/create",
  authMiddleware,
  roleMiddleware("warehouse"),
  createBooking
);


router.get(
  "/dealer",
  authMiddleware,
  roleMiddleware("dealer"),
  getDealerBookings
);


router.put(
  "/approve/:id",
  authMiddleware,
  roleMiddleware("dealer"),
  approveBooking
);


router.put(
  "/reject/:id",
  authMiddleware,
  roleMiddleware("dealer"),
  rejectBooking
);


router.put(
  "/assign/:id",
  authMiddleware,
  roleMiddleware("dealer"),
  assignTruck
);


router.put(
  "/status/:id",
  authMiddleware,
  roleMiddleware("dealer"),
  updateBookingStatus
);

router.get(
  "/warehouse",
  authMiddleware,
  roleMiddleware("warehouse"),
  getWarehouseBookings
);

router.get(
  "/:id/co2-report",
  authMiddleware,
  getCO2ReportForBooking
);

router.get("/:id/co2-report/pdf", getCO2ReportPdf);







export default router;
