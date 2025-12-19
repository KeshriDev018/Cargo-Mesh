import express from "express";


import authMiddleware from "../middleware/auth.middleware.js";
import {trackBooking} from "../controllers/track.controller.js"

const router = express.Router();


router.get("/bookings/:id", authMiddleware, trackBooking);

export default router;