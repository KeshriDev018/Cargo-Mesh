import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Leaf, Package } from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/ui/StatsCard";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from "recharts";
import { useSelector } from "react-redux";

const monthlyData = [
  { month: "Jan", shipments: 45, co2Saved: 120 },
  { month: "Feb", shipments: 52, co2Saved: 145 },
  { month: "Mar", shipments: 48, co2Saved: 130 },
  { month: "Apr", shipments: 70, co2Saved: 190 },
  { month: "May", shipments: 65, co2Saved: 175 },
  { month: "Jun", shipments: 85, co2Saved: 230 },
];

const utilizationData = [
  { name: "Fully Utilized", value: 65, color: "hsl(var(--primary))" },
  { name: "Partial", value: 25, color: "hsl(var(--accent))" },
  { name: "Under-utilized", value: 10, color: "hsl(var(--muted))" },
];

const routePerformance = [
  { route: "Mumbai-Delhi", trips: 45, rating: 4.8 },
  { route: "Bangalore-Chennai", trips: 38, rating: 4.6 },
  { route: "Pune-Hyderabad", trips: 32, rating: 4.5 },
  { route: "Kolkata-Jaipur", trips: 28, rating: 4.3 },
];

export default function WarehouseAnalytics() {
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = useSelector((store: any) => store.auth.user);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await api.get("/analytics/warehouse");
        setAnalytics(res.data || null);
      } catch (err: any) {
        console.error("Failed to fetch analytics", err);
        setError(
          err?.response?.data?.message ||
            `Failed (${err?.response?.status ?? "??"})`
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);
  return (
    <DashboardLayout userRole="warehouse">
      <div className="space-y-8">
        <motion.div
          className="flex flex-col sm:flex-row sm:justify-between gap-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display">
              Analytics
            </h1>
            <p className="text-muted-foreground mt-1">
              Track your logistics performance
            </p>
          </div>
          <div className="flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() =>
                window.open(
                  `${import.meta.env.VITE_API_BASE_URL}/analytics/warehouse/${
                    user.id
                  }/pdf`,
                  "_blank"
                )
              }
            >
              Download Analytics PDF
            </Button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Shipments"
            value={(
              analytics?.shipmentsSummary?.totalShipments ??
              (loading ? "..." : "-")
            ).toString()}
            icon={Package}
            trend={{ value: 0, isPositive: true }}
            delay={0}
          />
          <StatsCard
            title="Avg. Utilization"
            value={
              analytics?.bookingsSummary?.warehouseUtilization !== undefined
                ? `${analytics.bookingsSummary.warehouseUtilization}%`
                : loading
                ? "..."
                : "-"
            }
            icon={BarChart3}
            trend={{ value: 0, isPositive: true }}
            delay={0.1}
          />
          <StatsCard
            title="CO₂ Saved"
            value={(() => {
              const co2 = analytics?.bookingsSummary?.totalCO2Saved;

              if (typeof co2 === "number") {
                return co2 >= 1000
                  ? `${(co2 / 1000).toFixed(1)} tons`
                  : `${co2.toFixed(1)} kg`;
              }

              if (loading) return "...";
              return "-";
            })()}
            icon={Leaf}
            trend={{ value: 0, isPositive: true }}
            delay={0.2}
          />

          <StatsCard
            title="Cost Savings"
            value={
              analytics?.bookingsSummary?.totalCostSaved !== undefined
                ? `₹${analytics.bookingsSummary.totalCostSaved}`
                : loading
                ? "..."
                : "-"
            }
            icon={TrendingUp}
            trend={{ value: 0, isPositive: true }}
            delay={0.3}
          />
        </div>

        {error && <div className="text-sm text-destructive mt-2">{error}</div>}

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Shipments Over Time */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card rounded-xl p-4 sm:p-6 shadow-card border"
          >
            <h2 className="text-base sm:text-lg font-semibold font-display mb-4">
              Shipments Over Time
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient
                    id="shipmentGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="hsl(var(--primary))"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(var(--primary))"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="shipments"
                  stroke="hsl(var(--primary))"
                  fill="url(#shipmentGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* CO2 Savings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card rounded-xl p-4 sm:p-6 shadow-card border"
          >
            <h2 className="text-base sm:text-lg font-semibold font-display mb-4">
              CO₂ Savings (kg)
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar
                  dataKey="co2Saved"
                  fill="hsl(var(--success))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Utilization Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-card rounded-xl p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-4">
              Truck Utilization
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={utilizationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {utilizationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Route Performance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-card rounded-xl p-4 sm:p-6 shadow-card border"
          >
            <h2 className="text-base sm:text-lg font-semibold font-display mb-4">
              Top Routes
            </h2>
            <div className="space-y-3 sm:space-y-4">
              {routePerformance.map((route, index) => (
                <motion.div
                  key={route.route}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 rounded-lg bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{route.route}</p>
                    <p className="text-sm text-muted-foreground">
                      {route.trips} trips
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-warning flex-shrink-0">
                    <span className="font-semibold">{route.rating}</span>
                    <span className="text-sm">★</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
