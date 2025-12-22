import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  Package,
  MapPin,
  Calendar,
  DollarSign,
  MoreVertical,
  Loader2,
} from "lucide-react";
import api from "../../lib/api.ts";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { toast } from "@/hooks/use-toast";
import { log } from "console";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/* -------------------------------- TYPES -------------------------------- */

/* ------------------------------- COMPONENT ------------------------------ */

export default function BookingRequests() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState<{
    id: string | null;
    action: "approve" | "reject" | null;
  }>({
    id: null,
    action: null,
  });

  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "pending" | "active" | "completed"
  >("pending");

  const [viewBooking, setViewBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [viewDetails, setViewDetails] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  /* --------------------------- FETCH BOOKINGS --------------------------- */
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get("/bookings/dealer");
        setBookings(res.data.bookings || []);
      } catch (err) {
        toast({
          title: "Failed to load bookings",
          variant: "destructive",
        });
      } finally {
        setPageLoading(false);
      }
    };

    fetchBookings();
  }, []);

  /* ---------------------------- APPROVE ---------------------------- */
  const handleApprove = async (id: string) => {
    try {
      setLoading({ id, action: "approve" });

      await api.put(`/bookings/approve/${id}`);

      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: "approved" } : b))
      );

      toast({ title: "Booking approved" });
    } catch (err: any) {
      toast({
        title: "Approval failed",
        description: err?.response?.data?.message || "Error",
        variant: "destructive",
      });
    } finally {
      setLoading({ id: null, action: null });
    }
  };

  const handleView = (id: string) => {
    const booking = bookings?.find((b) => b._id === id);

    if (!booking) {
      toast({
        title: "Booking not found",
        variant: "destructive",
      });
      return;
    }

    setViewBooking(booking);
    setIsModalOpen(true);
  };

  const handleViewBooking = (id: string) => {
    const booking = bookings?.find((b) => b._id === id);

    if (!booking) {
      toast({
        title: "Booking not found",
        variant: "destructive",
      });
      return;
    }

    setViewDetails(booking);
    setIsDetailsOpen(true);
  };

  /* ---------------------------- REJECT ---------------------------- */
  const handleReject = async (id: string) => {
    try {
      setLoading({ id, action: "reject" });

      await api.put(`/bookings/reject/${id}`);

      setBookings((prev) => prev.filter((b) => b._id !== id));

      toast({ title: "Booking rejected" });
    } catch (err: any) {
      toast({
        title: "Reject failed",
        variant: "destructive",
      });
    } finally {
      setLoading({ id: null, action: null });
    }
  };

  /* ---------------------------- ASSIGN TRUCK ---------------------------- */
  const handleAssignTruck = async (booking) => {
    try {
      console.log("Booking id", booking._id);
      console.log("Truck id", booking.truckId._id);
      console.log("Dealer id", booking.truckId.dealerId);

      if (!booking?._id) return;

      setAssigningId(booking._id);

      await api.put(`/bookings/assign/${booking._id}`, {
        truckId: booking.truckId._id, // replace with selected truck id
        dealerId: booking.truckId.dealerId,
      });

      setBookings((prev) =>
        prev.map((b) =>
          b._id === booking._id ? { ...b, status: "assigned" } : b
        )
      );

      toast({ title: "Truck assigned successfully" });
    } catch (err: any) {
      toast({
        title: "Assignment failed",
        description: err?.response?.data?.message || "Error",
        variant: "destructive",
      });
    } finally {
      setAssigningId(null);
    }
  };

  const pending = bookings.filter((b) => b.status === "requested");
  const active = bookings.filter(
    (b) =>
      b.status === "approved" ||
      b.status === "assigned" ||
      b.status === "in_transit"
  );
  const completed = bookings.filter((b) => b.status === "delivered");

  /* ---------------------------- UI ---------------------------- */

  return (
    <DashboardLayout userRole="dealer">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold font-display">Booking Requests</h1>
          <p className="text-muted-foreground mt-1">
            Manage your booking requests
          </p>
        </motion.div>

        {pageLoading && (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )}

        {!pageLoading && (
          <Tabs
            value={activeTab}
            onValueChange={(value) =>
              setActiveTab(value as "pending" | "active" | "completed")
            }
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pending">
                Pending ({pending.length})
              </TabsTrigger>
              <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({completed.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-6">
              {pending.length > 0 ? (
                <AnimatePresence>
                  {pending.map((b) => (
                    <motion.div
                      key={b._id}
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="bg-card p-4 sm:p-6 rounded-xl border"
                    >
                      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                          <div>
                            <p className="font-semibold text-sm sm:text-base">
                              {b._id}
                            </p>
                            <StatusBadge status="pending" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-8">
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Origin
                            </p>
                            <p className="font-medium text-sm">
                              {b.shipmentId.origin ?? "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Destination
                            </p>
                            <p className="font-medium text-sm">
                              {b.shipmentId.destination ?? "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Total Weight
                            </p>
                            <p className="font-medium text-sm">
                              {b.shipmentId.totalWeight ?? "—"} kg
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Total Volume
                            </p>
                            <p className="font-medium text-sm">
                              {b.shipmentId.totalVolume.toFixed(2) ?? "—"} m³
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Deadline
                            </p>
                            <p className="font-medium text-sm">
                              {b.shipmentId.deadline.split("T")[0] ?? "—"}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleView(b._id)}
                              >
                                View Requested Truck
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => handleViewBooking(b._id)}
                              >
                                View Booking Details
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <div className="flex gap-2">
                            <Button
                              variant="success"
                              disabled={loading.id === b._id}
                              onClick={() => handleApprove(b._id)}
                              className="flex-1 sm:flex-none"
                            >
                              {loading.id === b._id &&
                              loading.action === "approve" ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  <Check className="h-4 w-4 mr-1" /> Approve
                                </>
                              )}
                            </Button>

                            <Button
                              variant="destructive"
                              disabled={loading.id === b._id}
                              onClick={() => handleReject(b._id)}
                              className="flex-1 sm:flex-none"
                            >
                              {loading.id === b._id &&
                              loading.action === "reject" ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  <X className="h-4 w-4 mr-1" /> Reject
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No pending requests found
                </div>
              )}
            </TabsContent>

            <TabsContent value="active" className="space-y-6">
              {active.length > 0 ? (
                active.map((b) => (
                  <motion.div
                    key={b._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card p-4 sm:p-6 rounded-xl border"
                  >
                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                        <div>
                          <p className="font-semibold text-sm sm:text-base">
                            {b._id}
                          </p>
                          <StatusBadge status="active" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-8">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Origin
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.origin ?? "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Destination
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.destination ?? "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Total Weight
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.totalWeight ?? "—"} kg
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Total Volume
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.totalVolume.toFixed(2) ?? "—"} m³
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Deadline
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.deadline.split("T")[0] ?? "—"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleView(b._id)}>
                              View Requested Truck
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => handleViewBooking(b._id)}
                            >
                              View Booking Details
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                          type="button"
                          variant="success"
                          disabled={
                            assigningId === b._id || b.status !== "approved"
                          }
                          onClick={() => handleAssignTruck(b)}
                          className="flex-1 sm:flex-none"
                        >
                          {assigningId === b._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : b.status === "assigned" ? (
                            "Assigned"
                          ) : b.status === "in_transit" ? (
                            "In Transit"
                          ) : b.status === "delivered" ? (
                            "Completed"
                          ) : (
                            "Assign Truck"
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No active bookings found
                </div>
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-6">
              {completed.length > 0 ? (
                completed.map((b) => (
                  <motion.div
                    key={b._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card p-4 sm:p-6 rounded-xl border"
                  >
                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                        <div>
                          <p className="font-semibold text-sm sm:text-base">
                            {b._id}
                          </p>
                          <StatusBadge status="completed" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-8">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Origin
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.origin ?? "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Destination
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.destination ?? "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Total Weight
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.totalWeight ?? "—"} kg
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Total Volume
                          </p>
                          <p className="font-medium text-sm">
                            {b.shipmentId.totalVolume.toFixed(2) ?? "—"} m³
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Completed
                          </p>
                          <p className="font-medium text-sm">
                            {b.updatedAt
                              ? new Date(b.updatedAt).toLocaleDateString()
                              : "—"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleView(b._id)}>
                              View Requested Truck
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => handleViewBooking(b._id)}
                            >
                              View Booking Details
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No completed bookings found
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* /*Requested Truck Detail Modal*/}
      <AnimatePresence>
        {isModalOpen && viewBooking && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              className="bg-background rounded-xl p-6 w-full max-w-md"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">
                  Requested Truck Details
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsModalOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Content */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Truck Name</span>
                  <span>
                    {viewBooking.truckId.truckName || "Not specified"}
                  </span>
                </div>

                {/* 🔴 CHANGE THESE KEYS BASED ON BACKEND */}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Truck Type</span>
                  <span>
                    {viewBooking.truckId.truckType || "Not specified"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Max Weight</span>
                  <span>
                    {viewBooking.truckId.maxWeight || "Not specified"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cost Per Km</span>
                  <span>{viewBooking.truckId.costPerKm || "—"}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Base City</span>
                  <span>{viewBooking.truckId.baseCity || "—"}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Current Location
                  </span>
                  <span>{viewBooking.truckId.currentLocationCity || "—"}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Available Routes
                  </span>
                  <span>{viewBooking.truckId.availableRoutes?.join(", ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current status</span>
                  <span>{viewBooking.truckId.currentStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fuel Type</span>
                  <span>{viewBooking.truckId.fuelType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mileage (km/L)</span>
                  <span>{viewBooking.truckId.mileageKmPerLitre}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* /*Booking Detail Modal */}
      <AnimatePresence>
        {isDetailsOpen && viewDetails && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              className="bg-background rounded-xl p-6 w-full max-w-md"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Booking Details</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsDetailsOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Content */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Booking Id</span>
                  <span>{viewDetails._id || "Not specified"}</span>
                </div>

                {/* 🔴 CHANGE THESE KEYS BASED ON BACKEND */}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Origin</span>
                  <span>
                    {viewDetails.shipmentId.origin || "Not specified"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Destination</span>
                  <span>
                    {viewDetails.shipmentId.destination || "Not specified"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Deadline</span>
                  <span>
                    {viewDetails.shipmentId.deadline.split("T")[0] || "—"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Boxes</span>
                  <span>{viewDetails.shipmentId.boxes.length || "—"}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Volume</span>
                  <span>{viewDetails.shipmentId.totalVolume || "—"}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Weight</span>
                  <span>{viewDetails.shipmentId.totalWeight}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current status</span>
                  <span>{viewDetails.status}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
