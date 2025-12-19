import express from "express";
import {
  warehouseAnalytics,
  dealerAnalytics,
  adminAnalytics,
  warehouseAnalyticsPdf,
  dealerAnalyticsPdf
} from "../controllers/analytics.controller.js";
import roleMiddleware from "../middleware/role.middleware.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/warehouse",authMiddleware, roleMiddleware("warehouse"), warehouseAnalytics);

router.get(
  "/warehouse/:id/pdf",
  warehouseAnalyticsPdf
);


router.get("/dealer",authMiddleware, roleMiddleware("dealer"), dealerAnalytics);

router.get(
  "/dealer/:id/pdf",
  dealerAnalyticsPdf
);



router.get("/admin",authMiddleware, roleMiddleware("admin"), adminAnalytics);

export default router;
