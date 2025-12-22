import { motion } from "framer-motion";
import {
  Truck,
  Leaf,
  BarChart3,
  Star,
  Check,
  Loader2,
  IndianRupee,
  Zap,
  Flame,
  Droplet,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import api from "../../lib/api.ts";
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { fetchBookingsWarehouse } from "@/redux/bookingsSlice";

export default function OptimizeResults() {
  const { shipmentId } = useParams<{ shipmentId: string }>();

  const [optimizedTrucks, setOptimizedTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const [bookingLoadingId, setBookingLoadingId] = useState<string | null>(null);
  const [distanceKm, setDistancKm] = useState(0);

  const dispatch = useDispatch();

  const getCostEfficiencyLabel = (score: number) => {
    if (score >= 90) return "Best Value";
    if (score >= 70) return "Cost Smart";
    if (score >= 50) return "Balanced Choice";
    if (score >= 30) return "Premium Cost";
    return "Cost Potential";
  };

  const getEnvironmentalImpactLabel = (score: number) => {
    if (score >= 90) return "Eco Optimal";
    if (score >= 70) return "Low Impact";
    if (score >= 50) return "Eco Balanced";
    if (score >= 30) return "Eco Improving";
    return "Eco Potential";
  };

  const getMetricColor = (label: string) => {
    if (
      label === "Best Value" ||
      label === "Cost Smart" ||
      label === "Eco Optimal" ||
      label === "Low Impact"
    ) {
      return "success";
    }

    if (label === "Balanced" || label === "Moderate Impact") {
      return "accent";
    }

    return "primary";
  };

  const trucks = optimizedTrucks;

  const recommendedTruck =
    optimizedTrucks && optimizedTrucks.length > 0
      ? optimizedTrucks.find((t: any) => t.recommended) || optimizedTrucks[0]
      : null;

  useEffect(() => {
    const fetchOptimized = async () => {
      try {
        const res = await api.get(`/optimize/${shipmentId}`);
        setMessage(res.data.message || "");
        setCount(res.data.count ?? null);
        setDistancKm(Math.round(res.data.distanceKm));
        const mapped = (res.data.trucks || []).map((item: any, idx: number) => {
          const truck = item.truck || item;
          const scores = item.scores || {};

          return {
            id: truck._id,
            name: truck.truckName || truck.name || "",
            dealer:
              truck.baseCity ||
              truck.currentLocationCity ||
              truck.dealerId ||
              "",
            rating: Number(((scores.finalScore || 0) / 20).toFixed(1)),
            score: Math.round(scores.finalScore || 0),
            utilization: Math.round(scores.utilScore || 0),
            fuelType: truck.fuelType,
            co2Saved: Math.round(item.co2Saved || 0),
            co2Score: Math.round(scores.co2Score || 0),
            costSaved: Math.round(item.costSaved || 0),
            price: Math.round(item.price || 0),
            costScore: Math.round(scores.costScore || 0),
            recommended: idx === 0,
          };
        });

        setOptimizedTrucks(mapped);
      } catch (err) {
        console.error(err);
        setError("Failed to load optimized trucks");
      } finally {
        setLoading(false);
      }
    };

    if (shipmentId) fetchOptimized();
  }, [shipmentId]);

  const navigate = useNavigate();
  const selected = (() => {
    try {
      return JSON.parse(localStorage.getItem("selectedShipment") || "null");
    } catch {
      return null;
    }
  })();

  const handleBook = async (truckId: string) => {
    if (!shipmentId) {
      toast({
        title: "Missing shipment",
        description: "Shipment id is not available.",
      });
      return;
    }

    try {
      setBookingLoadingId(truckId);
      const res = await api.post(`/bookings/create`, { shipmentId, truckId });
      toast({
        title: res.data.message || "Booking Request Sent!",
        description: "The dealer will confirm your booking shortly.",
      });

      setBookingLoadingId(null);
      navigate("/warehouse/shipments");
      // refresh bookings list in warehouse store
      try {
        (dispatch as AppDispatch)(fetchBookingsWarehouse());
      } catch {}
      // optionally navigate to warehouse bookings or refresh data
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Booking failed",
        description: err.response?.data?.message || "Failed to create booking",
      });
      setBookingLoadingId(null);
    }
  };

  return (
    <DashboardLayout userRole="warehouse">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-2xl sm:text-3xl font-bold font-display">
            Optimization Results
          </h1>
          <p className="text-muted-foreground mt-1">
            Best matching trucks for your shipment
          </p>
          {selected && (
            <div className="mt-3 p-3 rounded-md bg-muted text-sm">
              <strong>Optimizing:</strong> {selected.shipmentDetails.origin} →{" "}
              {selected.shipmentDetails.destination} • {selected.boxes.length}{" "}
              boxes
            </div>
          )}

          {message && (
            <div className="mt-2 text-sm text-muted-foreground">
              {message} {count !== null && `• ${count} trucks found`}
            </div>
          )}

          {/* Loading state: show spinner & friendly message while trucks are being optimized */}
          {loading && (
            <div className="mt-6 p-6 rounded-lg bg-muted/60 flex items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <div className="text-sm">
                <div className="font-medium">
                  Please wait — optimizing trucks for you
                </div>
                <div className="text-muted-foreground">
                  This may take a few seconds while we search nearby dealers.
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 rounded bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}
        </motion.div>

        {!loading && (
          <>
            {/* Summary Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid sm:grid-cols-3 gap-4"
            >
              <div className="bg-card rounded-xl p-4 shadow-card border text-center">
                <p className="text-sm text-muted-foreground">Trucks Found</p>
                <p className="text-2xl font-bold font-display text-primary">
                  {optimizedTrucks.length}
                </p>
              </div>
              <div className="bg-card rounded-xl p-4 shadow-card border text-center">
                <p className="text-sm text-muted-foreground">
                  Best Optimization Score
                </p>
                <p className="text-2xl font-bold font-display text-success">
                  {recommendedTruck ? `${recommendedTruck.score}%` : "—"}
                </p>
              </div>
              <div className="bg-card rounded-xl p-4 shadow-card border text-center">
                <p className="text-sm text-muted-foreground">Total Distance</p>
                <p className="text-2xl font-bold font-display text-accent">
                  {distanceKm}km
                </p>
              </div>
            </motion.div>

            {/* Truck Cards */}
            <div className="space-y-4">
              {optimizedTrucks.map((truck, index) => (
                <motion.div
                  key={truck.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.01 }}
                  className={cn(
                    "bg-card rounded-xl p-6 shadow-card border transition-all",
                    truck.recommended && "ring-2 ring-primary"
                  )}
                >
                  {truck.recommended && (
                    <div className="flex items-center gap-2 text-primary text-sm font-medium mb-4">
                      <Star className="h-4 w-4 fill-current" />
                      Recommended
                    </div>
                  )}

                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div
                        className={cn(
                          "rounded-xl p-4",
                          truck.recommended ? "gradient-primary" : "bg-muted"
                        )}
                      >
                        <Truck
                          className={cn(
                            "h-8 w-8",
                            truck.recommended
                              ? "text-primary-foreground"
                              : "text-muted-foreground"
                          )}
                        />
                      </div>
                      <div className="w-full">
                        <h3 className="text-lg font-semibold font-display">
                          {truck.name}
                        </h3>
                        <p className="text-muted-foreground">{truck.dealer}</p>
                        <div className="grid grid-cols-2 gap-1 items-center mt-1 w-full">
                          {/* Rating */}
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-warning fill-current" />
                            <span className="text-sm font-medium">
                              {truck.rating}
                            </span>
                          </div>

                          {/* Spacer */}
                          <div />

                          {/* Fuel type */}
                          <div className="flex items-center gap-1 text-sm">
                            {truck.fuelType === "diesel" && (
                              <>
                                <Droplet className="h-4 w-4 text-muted-foreground" />
                                <span>Diesel</span>
                              </>
                            )}
                            {truck.fuelType === "cng" && (
                              <>
                                <Flame className="h-4 w-4 text-orange-500" />
                                <span>CNG</span>
                              </>
                            )}
                            {truck.fuelType === "electric" && (
                              <>
                                <Zap className="h-4 w-4 text-green-500" />
                                <span>Electric</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                      <MetricBadge
                        icon={BarChart3}
                        label="Optimization Score"
                        value={`${truck.score}%`}
                        color="primary"
                      />
                      <MetricBadge
                        icon={Truck}
                        label="Utilization"
                        value={`${truck.utilization}%`}
                        color="accent"
                      />
                      <MetricBadge
                        icon={IndianRupee}
                        label="Cost Efficiency"
                        value={getCostEfficiencyLabel(truck.costScore)}
                        color={getMetricColor(
                          getCostEfficiencyLabel(truck.costScore)
                        )}
                      />

                      <MetricBadge
                        icon={Leaf}
                        label="Environmental Impact"
                        value={getEnvironmentalImpactLabel(truck.co2Score)}
                        color={getMetricColor(
                          getEnvironmentalImpactLabel(truck.co2Score)
                        )}
                      />
                    </div>

                    <div className="flex items-center gap-4 ">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Price</p>
                        <p className="text-xl font-bold font-display">
                          ₹{truck.price.toLocaleString()}
                        </p>
                      </div>
                      <Button
                        variant={truck.recommended ? "hero" : "outline"}
                        onClick={() => handleBook(truck.id)}
                        disabled={bookingLoadingId === truck.id}
                        className="self-end sm:self-auto"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        {bookingLoadingId === truck.id ? "Booking..." : "Book"}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function MetricBadge({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: "primary" | "accent" | "success";
}) {
  const colorClasses = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/10 text-accent",
    success: "bg-success/10 text-success",
  };

  return (
    <div className="text-center">
      <div
        className={cn(
          "inline-flex items-center justify-center rounded-lg p-2 mb-1",
          colorClasses[color]
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
