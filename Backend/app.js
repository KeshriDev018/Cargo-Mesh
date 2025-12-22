import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"


const app = express();



const allowedOrigins =
  process.env.NODE_ENV === "production"
    ? [process.env.FRONTEND_URL]
    : [process.env.CORS_ORIGIN];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));

app.use(express.urlencoded({ extended: true, limit: "16kb" }));

app.use(express.static("public"));

app.use(cookieParser());


app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    time: new Date().toISOString(),
  });
});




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

