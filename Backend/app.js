import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));

app.use(express.urlencoded({ extended: true, limit: "16kb" }));

app.use(express.static("public"));

app.use(cookieParser());




import authRoutes from "./routes/auth.routes.js";
import shipmentRoutes from "./routes/shipment.routes.js";
import truckRoutes from "./routes/truck.routes.js"
import bookingRoutes from "./routes/booking.routes.js"
import optimizationRoutes from "./routes/optimization.routes.js"
import analyticsRouter from "./routes/analytics.routes.js"
import trackRouter from "./routes/track.routes.js"
import userRouter from "./routes/user.routes.js"



app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/shipments", shipmentRoutes);
app.use("/api/v1/trucks", truckRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/optimize", optimizationRoutes);
app.use("/api/v1/analytics", analyticsRouter);
app.use("/api/v1/track", trackRouter);
app.use("/api/v1/user", userRouter);










export {app};

