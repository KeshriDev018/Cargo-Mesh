import express from "express";
import {
  register,
  login,
  refreshAccessToken,
  logoutUser,
} from "../controllers/auth.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();


router.post("/register",register);


router.post("/login", login);


router.get("/refresh",refreshAccessToken);


router.post("/logout",logoutUser);




export default router;
