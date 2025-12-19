import express from "express";
import {
  getAllUsers,
  getUserById,
} from "../controllers/user.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(roleMiddleware("admin"));

// Get all users
router.get("/", getAllUsers);

// Get user by ID
router.get("/:id", getUserById);



export default router;
