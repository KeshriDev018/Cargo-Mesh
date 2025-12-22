import { motion } from "framer-motion";
import { Package, Clock, Leaf, TrendingUp, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { RootState } from "@/redux/store";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatsCard } from "@/components/ui/StatsCard";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { useFetchShipments } from "../../hooks/useFetchAllShipments.tsx";
import { fetchBookingsWarehouse } from "@/redux/bookingsSlice.ts";
import { AppDispatch } from "@/redux/store";


const columns = [
  { key: "id", header: "Shipment ID" },
  { key: "origin", header: "Origin" },
  { key: "destination", header: "Destination" },
  {
    key: "status",
    header: "Status",
    render: (row: any) => <StatusBadge status={row.status as any} />,
  },
  { key: "date", header: "Date" },
];

const bookingColumns = [
  { key: "id", header: "Booking ID" },
  { key: "shipmentId", header: "Shipment" },
  { key: "truck", header: "Truck" },
  { key: "dealer", header: "Dealer" },
  {
    key: "status",
    header: "Status",
    render: (row: any) => <StatusBadge status={row.status as any} />,
  },
  { key: "date", header: "Date" },
];

export default function WarehouseDashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const { fetchShipments } = useFetchShipments();

  useEffect(() => {
    fetchShipments();
  }, []);

  useEffect(() => {
    dispatch(fetchBookingsWarehouse());
  }, []);




  const shipmentsState = useSelector((s: RootState) => s.shipment);
  const bookingsState = useSelector((s: RootState) => s.bookings);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get("/analytics/warehouse");
        setAnalytics(res.data || null);
        console.debug("analytics response:", res.data);
      } catch (err: any) {
        console.error("Failed to load analytics", err);
        setAnalytics(null);
        const status = err?.response?.status ?? "?";
        const url =
          err?.config?.url ??
          err?.request?.responseURL ??
          "/analytics/warehouse";
        const body =
          err?.response?.data && typeof err.response.data === "object"
            ? JSON.stringify(err.response.data)
            : String(err?.response?.data ?? "");
        setAnalyticsError(
          `Failed (${status}) ${url} ${body ? ` — ${body}` : ""}`
        );
      }
    };

    fetchAnalytics();
  }, []);

  const recentShipments = (shipmentsState.shipments || [])
    .slice(0, 5)
    .map((s: any) => ({
      id: s._id || s.id || "-",
      origin: s.origin || "-",
      destination: s.destination || "-",
      status: s.status || "-",
      date: s.createdAt ? new Date(s.createdAt).toLocaleString() : "-",
    }));

  const recentBookings = (bookingsState.bookings || []).slice(0, 5);

  return (
    <DashboardLayout userRole="warehouse">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-2xl sm:text-3xl font-bold font-display">
              Warehouse Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Welcome back! Here's your logistics overview.
            </p>
          </motion.div>
          <Link to="/warehouse/create-shipment">
            <Button variant="hero" className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              New Shipment
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatsCard
            title="Total Shipments"
            value={(
              analytics?.shipmentsSummary?.totalShipments ??
              shipmentsState.shipments?.length ??
              "-"
            ).toString()}
            icon={Package}
            trend={{ value: 0, isPositive: true }}
            delay={0}
          />
          <StatsCard
            title="Pending"
            value={(
              analytics?.shipmentsSummary?.statusCount?.pending ??
              shipmentsState.shipments?.filter(
                (s: any) => s.status === "pending"
              ).length ??
              "-"
            ).toString()}
            icon={Clock}
            trend={{ value: 0, isPositive: false }}
            delay={0.1}
          />
          <StatsCard
            title="CO₂ Saved"
            value={(() => {
              const co2 = analytics?.bookingsSummary?.totalCO2Saved ?? 0;

              if (typeof co2 === "number") {
                return co2 >= 1000
                  ? `${(co2 / 1000).toFixed(1)} tons`
                  : `${co2.toFixed(1)} kg`;
              }

              return "-";
            })()}
            icon={Leaf}
            trend={{ value: 0, isPositive: true }}
            delay={0.2}
          />

          <StatsCard
            title="Utilization Rate"
            value={
              analytics?.bookingsSummary?.warehouseUtilization !== undefined
                ? `${analytics.bookingsSummary.warehouseUtilization}%`
                : "-"
            }
            icon={TrendingUp}
            trend={{ value: 0, isPositive: true }}
            delay={0.3}
          />
        </div>
        {analyticsError && (
          <div className="text-sm text-destructive mt-2">{analyticsError}</div>
        )}

        {/* Recent Shipments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold font-display">
              Recent Shipments
            </h2>
            <Link
              to="/warehouse/shipments"
              className="text-primary hover:underline text-sm font-medium"
            >
              View All
            </Link>
          </div>
          
            <DataTable columns={columns} data={recentShipments} />
          
        </motion.div>

        {/* Recent Bookings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold font-display">
              Recent Bookings
            </h2>
            <Link
              to="/warehouse/bookings"
              className="text-primary hover:underline text-sm font-medium"
            >
              View All
            </Link>
          </div>
          
            <DataTable columns={bookingColumns} data={recentBookings} />
          
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
