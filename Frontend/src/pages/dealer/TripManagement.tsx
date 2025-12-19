import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Truck, MapPin, Clock, Eye, History } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

type Booking = {
  _id: string;
  status: string;
  progressPercent: number;
  eta: string;
  truckId: {
    truckName: string;
    driver: {
      name: string;
      phone: string;
    };
  };
  shipmentId: {
    origin: string;
    destination: string;
  };
  warehouseId: {
    name: string;
  };
  createdAt: string;
};

export default function TripManagement() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"active" | "past">("active");
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings/dealer");
      setBookings(response.data.bookings);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const activeTrips = bookings.filter((booking) =>
    ["assigned", "in_transit"].includes(booking.status)
  );

  const pastTrips = bookings.filter(
    (booking) => booking.status === "delivered"
  );

  return (
    <DashboardLayout userRole="dealer">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold font-display">Trip Management({bookings.length})</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your trips
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveTab("active")}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-colors",
              activeTab === "active"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Active Trips ({activeTrips.length})
          </button>
          <button
            onClick={() => setActiveTab("past")}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-colors",
              activeTab === "past"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Past Trips ({pastTrips.length})
          </button>
        </div>

        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-8">Loading trips...</div>
          ) : activeTab === "active" ? (
            activeTrips.length > 0 ? (
              activeTrips.map((booking, index) => (
                <motion.div
                  key={booking._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-xl p-6 shadow-card border"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                    <div className="flex items-start gap-4">
                      <div className="rounded-xl gradient-primary p-3">
                        <Truck className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold font-display text-lg">
                          {booking._id.slice(-8)}
                        </h3>
                        <p className="text-muted-foreground">
                          {booking.truckId?.truckName || "Unknown Truck"}
                        </p>
                        <div className="flex items-center gap-2 mt-2 text-sm">
                          <MapPin className="h-4 w-4 text-primary" />
                          <span>
                            {booking.shipmentId?.origin} →{" "}
                            {booking.shipmentId?.destination}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {booking.warehouseId?.name || "Unknown Warehouse"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Driver: {booking.truckId?.driver?.name || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex-1 max-w-md">
                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">
                            Progress
                          </span>
                          <span className="font-medium">
                            {booking.progressPercent || 0}%
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            className="h-full gradient-primary rounded-full"
                            initial={{ width: 0 }}
                            animate={{
                              width: `${booking.progressPercent || 0}%`,
                            }}
                            transition={{
                              duration: 0.5,
                              delay: 0.3 + index * 0.1,
                            }}
                          />
                        </div>
                      </div>

                      {/* Status */}
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "px-3 py-1 rounded-full text-xs font-medium",
                            booking.status === "assigned" &&
                              "bg-blue-100 text-blue-800",
                            booking.status === "in_transit" &&
                              "bg-green-100 text-green-800"
                          )}
                        >
                          {booking.status.replace("_", " ").toUpperCase()}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button
                        variant="hero"
                        onClick={() =>
                          navigate(`/dealer/tracking/${booking._id}`)
                        }
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        Track Trip
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No active trips found
              </div>
            )
          ) : pastTrips.length > 0 ? (
            pastTrips.map((booking, index) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-xl p-6 shadow-card border"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-green-100 p-3">
                      <History className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold font-display text-lg">
                        {booking._id.slice(-8)}
                      </h3>
                      <p className="text-muted-foreground">
                        {booking.truckId?.truckName || "Unknown Truck"}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-sm">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span>
                          {booking.shipmentId?.origin} →{" "}
                          {booking.shipmentId?.destination}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {booking.warehouseId?.name || "Unknown Warehouse"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Driver: {booking.truckId?.driver?.name || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 max-w-md">
                    {/* Completion Info */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Status</span>
                        <span className="font-medium text-green-600">
                          DELIVERED
                        </span>
                      </div>
                      <div className="h-2 bg-green-100 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full w-full" />
                      </div>
                    </div>

                    {/* Delivery Date */}
                    <div className="text-sm text-muted-foreground">
                      Delivered on{" "}
                      {booking.eta
                        ? new Date(booking.eta).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      onClick={() =>
                        navigate(`/dealer/tracking/${booking._id}`)
                      }
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No past trips found
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
