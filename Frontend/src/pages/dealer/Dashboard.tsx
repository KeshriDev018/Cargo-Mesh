import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Truck,
  TrendingUp,
  ClipboardList,
  CheckCircle,
  Plus,
  DollarSign,
  Route,
  BarChart3,
} from "lucide-react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatsCard } from "@/components/ui/StatsCard";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import api from "../../lib/api.ts";
import { toast } from "@/hooks/use-toast";

const recentRequests = [
  {
    id: "REQ001",
    warehouse: "Acme Logistics",
    route: "Mumbai → Delhi",
    status: "pending",
    date: "2024-01-15",
    amount: "₹12,500",
  },
  {
    id: "REQ002",
    warehouse: "Swift Supply",
    route: "Bangalore → Chennai",
    status: "active",
    date: "2024-01-14",
    amount: "₹11,800",
  },
  {
    id: "REQ003",
    warehouse: "Metro Movers",
    route: "Pune → Hyderabad",
    status: "completed",
    date: "2024-01-13",
    amount: "₹10,500",
  },
  {
    id: "REQ004",
    warehouse: "City Cargo",
    route: "Kolkata → Jaipur",
    status: "pending",
    date: "2024-01-12",
    amount: "₹9,800",
  },
];

const columns = [
  {
    key: "_id",
    header: "Booking ID",
    render: (row) => row._id?.slice(-8) || "N/A",
  },
  {
    key: "route",
    header: "Route",
    render: (row) =>
      `${row.shipmentId?.origin || "—"} → ${
        row.shipmentId?.destination || "—"
      }`,
  },
  {
    key: "truck",
    header: "Truck",
    render: (row) => row.truckId?.truckName || "Not assigned",
  },
  {
    key: "status",
    header: "Status",
    render: (row) => <StatusBadge status={row.status as any} />,
  },
  {
    key: "createdAt",
    header: "Date",
    render: (row) =>
      row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—",
  },
  {
    key: "weight",
    header: "Weight",
    render: (row) => `${row.shipmentId?.totalWeight || 0} kg`,
  },
];

export default function DealerDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [analyticsRes, bookingsRes] = await Promise.all([
          api.get("/analytics/dealer"),
          api.get("/bookings/dealer?limit=5"),
        ]);

        setAnalytics(analyticsRes.data);
        setRecentBookings(bookingsRes.data.bookings || []);
      } catch (err) {
        toast({
          title: "Failed to load dashboard data",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <DashboardLayout userRole="dealer">
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="dealer">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl font-bold font-display">
              Dealer Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your fleet and bookings
            </p>
          </motion.div>
          <Link to="/dealer/add-truck">
            <Button variant="hero">
              <Plus className="h-4 w-4 mr-2" />
              Add Truck
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Utilization Rate"
            value={analytics?.performance?.avgUtilization || "0%"}
            icon={TrendingUp}
            trend={{ value: 5, isPositive: true }}
            delay={0}
          />
          <StatsCard
            title="Active Trucks"
            value={analytics?.trucksSummary?.truckStatusCount?.available || 0}
            icon={Truck}
            trend={{ value: 2, isPositive: true }}
            delay={0.1}
          />
          <StatsCard
            title="Total Trips"
            value={analytics?.bookingsSummary?.totalBookings || 0}
            icon={CheckCircle}
            trend={{ value: 12, isPositive: true }}
            delay={0.2}
          />
          <StatsCard
            title="Pending Requests"
            value={analytics?.bookingsSummary?.bookingStats?.requested || 0}
            icon={ClipboardList}
            trend={{ value: 3, isPositive: false }}
            delay={0.3}
          />
        </div>

        {/* Performance Metrics */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card p-4 rounded-xl border flex flex-col items-center justify-center text-center"
          >
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg mb-2">
              <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>

            <p className="text-xs text-muted-foreground">Estimated Revenue</p>
            <p className="text-lg font-bold">
              ₹{analytics?.performance?.estimatedRevenue?.toLocaleString() || 0}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card p-6 rounded-xl border"
          >
            {/* HEADER */}
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Route className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                Top Routes
              </p>
            </div>

            {/* CONTENT */}
            <div className="space-y-3">
              {analytics?.performance?.topRoutes?.length ? (
                analytics.performance.topRoutes
                  .slice(0, 3)
                  .map((route, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between"
                    >
                      <span className="capitalize font-medium">
                        {route?.[0] || "N/A"}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {route?.[1] || 0} trips
                      </span>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No routes yet
                </p>
              )}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-card p-6 rounded-xl border"
          >
            {/* HEADER */}
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                <Truck className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                Truck Status
              </p>
            </div>

            {/* CONTENT */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Available</span>
                <span className="font-medium">
                  {analytics?.trucksSummary?.truckStatusCount?.available || 0}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span>Assigned</span>
                <span className="font-medium">
                  {analytics?.trucksSummary?.truckStatusCount?.assigned || 0}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span>In Transit</span>
                <span className="font-medium">
                  {analytics?.trucksSummary?.truckStatusCount?.in_transit || 0}
                </span>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-card p-6 rounded-xl border"
          >
            {/* HEADER */}
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                Booking Status
              </p>
            </div>

            {/* CONTENT */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Total</span>
                <span className="font-medium">
                  {analytics?.bookingsSummary?.totalBookings || 0}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span>Requested</span>
                <span className="font-medium">
                  {analytics?.bookingsSummary?.bookingStats?.requested || 0}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span>Approved</span>
                <span className="font-medium">
                  {analytics?.bookingsSummary?.bookingStats?.approved || 0}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span>Delivered</span>
                <span className="font-medium">
                  {analytics?.bookingsSummary?.bookingStats?.delivered || 0}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Requests */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold font-display">
              Recent Booking Requests
            </h2>
            <Link
              to="/dealer/booking-requests"
              className="text-primary hover:underline text-sm font-medium"
            >
              View All
            </Link>
          </div>
          {recentBookings.length > 0 ? (
            <DataTable columns={columns} data={recentBookings} />
          ) : (
            <div className="bg-card p-8 rounded-xl border text-center">
              <p className="text-muted-foreground">
                No recent booking requests found.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
