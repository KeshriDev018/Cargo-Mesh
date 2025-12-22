import { motion } from "framer-motion";
import { Check, Truck, Package, MapPin } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { cn } from "@/lib/utils";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { fetchBookingsWarehouse } from "@/redux/bookingsSlice";

type TrackResponse = {
  bookingId: string;
  status: string;
  progressPercent?: number;
  currentCheckpointIndex?: number;
  currentCity?: string;
  currentLocation?: { lat: number; lng: number } | null;
  routeCheckpoints?: Array<{
    city?: string;
    coords?: { lat: number; lng: number };
    eta?: string;
  }>;
  eta?: string;
  statusTimestamps?: { [key: string]: string };
};

export default function Tracking() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const bookingsState = useSelector((s: RootState) => s.bookings);
  const bookingRow = bookingsState.bookings.find((b) => b.id === id);

  const [tracking, setTracking] = useState<TrackResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayPercent, setDisplayPercent] = useState<number>(0);

  useEffect(() => {
    // ensure bookings are loaded so we can show shipment/truck details from store
    if (!bookingsState.bookings.length) dispatch(fetchBookingsWarehouse());

    const fetchTracking = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const res = await api.get(`/track/bookings/${id}`);
        setTracking(res.data);
      } catch (err: any) {
        console.error(err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load tracking"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTracking();
  }, [id]);

  // animate displayPercent toward backend progressPercent
  useEffect(() => {
    let t: any;
    const target = Math.max(
      0,
      Math.min(100, Math.floor(tracking?.progressPercent ?? 0))
    );
    if (displayPercent === target) return;
    t = setInterval(() => {
      setDisplayPercent((p) => {
        if (p === target) return p;
        const delta = Math.max(1, Math.ceil(Math.abs(target - p) / 8));
        if (p < target) return Math.min(target, p + delta);
        return Math.max(target, p - delta);
      });
    }, 40);
    return () => clearInterval(t);
  }, [tracking?.progressPercent]);

  const status = tracking?.status || bookingRow?.raw?.status || "requested";
  const showTracking = [
    "approved",
    "assigned",
    "in_transit",
    "delivered",
  ].includes(status);

  const shipmentInfo = (() => {
    const raw = bookingRow?.raw;
    const shipment = raw?.shipmentId || raw?.shipment || {};
    const truck = raw?.truckId || raw?.truck || {};

    return {
      id: bookingRow?.id || tracking?.bookingId || "-",
      origin: shipment.origin || shipment.from || "-",
      destination: shipment.destination || shipment.to || "-",
      truck: truck.truckName || truck.name || "-",
      driver: truck.driver.name || truck.driver || "-",
      phone: truck.driver.phone || truck.contact || "-",
      estimatedArrival: tracking?.eta
        ? new Date(tracking.eta).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-",
    } as const;
  })();

  // derive status steps always
  const statusSteps = [
    {
      id: 1,
      label: "Approved",
      completed: ["approved", "assigned", "in_transit", "delivered"].includes(
        status
      ),
      time: tracking?.statusTimestamps?.approved
        ? new Date(tracking.statusTimestamps.approved).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
    },
    {
      id: 2,
      label: "Assigned",
      completed: ["assigned", "in_transit", "delivered"].includes(status),
      time: tracking?.statusTimestamps?.assigned
        ? new Date(tracking.statusTimestamps.assigned).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
    },
    {
      id: 3,
      label: "In Transit",
      completed: ["in_transit", "delivered"].includes(status),
      current: status === "in_transit",
      time: tracking?.statusTimestamps?.in_transit
        ? new Date(tracking.statusTimestamps.in_transit).toLocaleString(
            "en-IN",
            {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }
          )
        : "",
    },
    {
      id: 4,
      label: "Delivered",
      completed: status === "delivered",
      time: tracking?.statusTimestamps?.delivered
        ? new Date(tracking.statusTimestamps.delivered).toLocaleString(
            "en-IN",
            {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }
          )
        : "",
    },
  ];

  // derive route steps if routeCheckpoints exist
  const routeSteps =
    tracking && tracking.routeCheckpoints && tracking.routeCheckpoints.length
      ? tracking.routeCheckpoints.map((cp, i) => ({
          id: i,
          label: cp.city || `Checkpoint ${i + 1}`,
          completed: (tracking.currentCheckpointIndex ?? 0) > i,
          current: (tracking.currentCheckpointIndex ?? 0) === i,
          time: cp.eta
            ? (() => {
                try {
                  return new Date(cp.eta).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                } catch {
                  return String(cp.eta);
                }
              })()
            : "",
        }))
      : null;

  return (
    <DashboardLayout userRole="warehouse">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold font-display">Shipment Tracking</h1>
          <p className="text-muted-foreground mt-1">
            Track your shipment in real-time
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Status Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-xl p-4 sm:p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-6 flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Status Timeline
            </h2>

            {loading ? (
              <div className="p-6 text-center">Loading...</div>
            ) : error ? (
              <div className="p-6 text-center text-destructive">{error}</div>
            ) : !showTracking ? (
              <div className="p-6">
                {status === "requested" && (
                  <p>Waiting for dealer's approval.</p>
                )}
                {status === "rejected" && <p>Dealer rejected your booking.</p>}
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border" />
                <div className="space-y-6">
                  {statusSteps.map((step, index) => (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.15 }}
                      className="relative flex items-center gap-4"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: index * 0.15 + 0.2 }}
                        className={cn(
                          "relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-4",
                          step.completed
                            ? "gradient-primary border-primary text-primary-foreground"
                            : "bg-muted border-border text-muted-foreground"
                        )}
                      >
                        {step.completed ? (
                          <Check className="h-5 w-5" />
                        ) : (
                          <Package className="h-5 w-5" />
                        )}
                        {step.current && (
                          <motion.div
                            className="absolute inset-0 rounded-full gradient-primary"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            style={{ opacity: 0.3 }}
                          />
                        )}
                      </motion.div>

                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                          <h3
                            className={cn(
                              "font-semibold text-base",
                              step.completed
                                ? "text-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {step.label}
                          </h3>
                          <span className="text-xs text-muted-foreground mt-1 sm:mt-0">
                            {step.time}
                          </span>
                        </div>
                        {step.current && (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-sm text-primary mt-1"
                          >
                            Currently active
                          </motion.p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Route Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-6 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Route Timeline
            </h2>

            {loading ? (
              <div className="p-6 text-center">Loading...</div>
            ) : error ? (
              <div className="p-6 text-center text-destructive">{error}</div>
            ) : !showTracking ? (
              <div className="p-6">
                {status === "requested" && (
                  <p>Waiting for dealer's approval.</p>
                )}
                {status === "rejected" && <p>Dealer rejected your booking.</p>}
              </div>
            ) : routeSteps ? (
              <div className="space-y-6">
                <div className="relative">
                  <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border" />
                  <motion.div
                    className="absolute left-8 top-0 w-0.5 gradient-primary"
                    initial={{ height: 0 }}
                    animate={{
                      height: `${Math.max(
                        10,
                        tracking?.progressPercent ?? 0
                      )}%`,
                    }}
                    transition={{ duration: 1 }}
                  />
                  <div className="space-y-6">
                    {routeSteps.map((step, index) => (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.15 }}
                        className="relative flex items-center gap-4"
                      >
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: index * 0.15 + 0.2 }}
                          className={cn(
                            "relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-4",
                            step.completed
                              ? "gradient-primary border-primary text-primary-foreground"
                              : "bg-muted border-border text-muted-foreground"
                          )}
                        >
                          {step.completed ? (
                            <Check className="h-5 w-5" />
                          ) : (
                            <Package className="h-5 w-5" />
                          )}
                          {step.current && (
                            <motion.div
                              className="absolute inset-0 rounded-full gradient-primary"
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                              style={{ opacity: 0.3 }}
                            />
                          )}
                        </motion.div>

                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <h3
                              className={cn(
                                "font-semibold text-base",
                                step.completed
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              )}
                            >
                              {step.label}
                            </h3>
                            <span className="text-xs text-muted-foreground mt-1 sm:mt-0">
                              {step.time}
                            </span>
                          </div>
                          {step.current && (
                            <motion.p
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-sm text-primary mt-1"
                            >
                              Currently here
                            </motion.p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="mt-8">
                  <div className="relative h-4 bg-muted/60 rounded-full overflow-hidden">
                    <div className="absolute left-0 top-0 h-full w-full bg-muted/30" />
                    <div
                      className="absolute left-0 top-0 h-full bg-gradient-to-r from-primary to-emerald-500"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, tracking?.progressPercent ?? 0)
                        )}%`,
                      }}
                    />
                    <motion.div
                      initial={false}
                      animate={{
                        left: `${Math.max(
                          0,
                          Math.min(100, tracking?.progressPercent ?? 0)
                        )}%`,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 120,
                        damping: 18,
                      }}
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
                      style={{
                        left: `${Math.max(
                          0,
                          Math.min(100, tracking?.progressPercent ?? 0)
                        )}%`,
                      }}
                    >
                      <div className="rounded-full bg-white p-1 shadow-md">
                        <Truck className="h-4 w-4 text-primary-foreground" />
                      </div>
                    </motion.div>
                  </div>

                  <div className="mt-3 text-center">
                    <div className="text-xl font-semibold">
                      🚚 {displayPercent}%
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Route Progress
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                No route information available
              </div>
            )}
          </motion.div>

          {/* Shipment Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-xl p-4 sm:p-6 shadow-card border h-fit"
          >
            <h2 className="text-lg font-semibold font-display mb-4">
              Shipment Details
            </h2>

            <div className="space-y-4">
              <InfoRow label="Booking Id" value={shipmentInfo.id} />
              <InfoRow label="Origin" value={shipmentInfo.origin} />
              <InfoRow label="Destination" value={shipmentInfo.destination} />
              <InfoRow label="Truck" value={shipmentInfo.truck} />
              <InfoRow label="Driver" value={shipmentInfo.driver} />
              <InfoRow label="Contact" value={shipmentInfo.phone} />

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Estimated Arrival
                </p>
                <p className="text-xl font-bold font-display text-primary">
                  {shipmentInfo.estimatedArrival}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
