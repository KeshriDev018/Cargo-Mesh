import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, Truck, DollarSign, MapPin } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatsCard } from "@/components/ui/StatsCard";
import api from "../../lib/api.ts";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button.tsx";
import { useSelector } from "react-redux";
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
import { log } from "console";

const monthlyData = [
  { month: "Jan", trips: 28, revenue: 125000, utilization: 78 },
  { month: "Feb", trips: 32, revenue: 145000, utilization: 82 },
  { month: "Mar", trips: 35, revenue: 160000, utilization: 85 },
  { month: "Apr", trips: 42, revenue: 190000, utilization: 88 },
  { month: "May", trips: 38, revenue: 175000, utilization: 84 },
  { month: "Jun", trips: 48, revenue: 220000, utilization: 92 },
];

const truckPerformance = [
  { name: "Tata 407", value: 35, color: "hsl(var(--primary))" },
  { name: "Ashok Leyland", value: 28, color: "hsl(var(--accent))" },
  { name: "Mahindra Furio", value: 22, color: "hsl(var(--success))" },
  { name: "Eicher Pro", value: 15, color: "hsl(var(--warning))" },
];

const routePerformance = [
  { route: "Mumbai-Delhi", trips: 45, revenue: 562500, rating: 4.8 },
  { route: "Bangalore-Chennai", trips: 38, revenue: 418000, rating: 4.6 },
  { route: "Pune-Hyderabad", trips: 32, revenue: 336000, rating: 4.5 },
  { route: "Kolkata-Jaipur", trips: 28, revenue: 308000, rating: 4.3 },
];

export default function DealerAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = useSelector((store: any) => store.auth.user);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get("/analytics/dealer");
        setAnalytics(response.data);
      } catch (err) {
        toast({
          title: "Failed to load analytics data",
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
        <motion.div
          className="flex flex-row justify-between"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div>
            <h1 className="text-3xl font-bold font-display">Analytics</h1>
            <p className="text-muted-foreground mt-1">
              Track your fleet performance and revenue
            </p>
          </div>

          <div>
            <Button
              className=""
              variant="outline"
              onClick={() =>
                window.open(
                  `${import.meta.env.VITE_API_BASE_URI}/analytics/dealer/${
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
            title="Total Revenue"
            value={`₹${
              analytics?.performance?.estimatedRevenue?.toLocaleString() || 0
            }`}
            icon={DollarSign}
            trend={{ value: 18, isPositive: true }}
            delay={0}
          />
          <StatsCard
            title="Total Trips"
            value={analytics?.bookingsSummary?.totalBookings || 0}
            icon={Truck}
            trend={{ value: 12, isPositive: true }}
            delay={0.1}
          />
          <StatsCard
            title="Avg. Utilization"
            value={analytics?.performance?.avgUtilization || "0%"}
            icon={TrendingUp}
            trend={{ value: 8, isPositive: true }}
            delay={0.2}
          />
          <StatsCard
            title="Active Routes"
            value={analytics?.performance?.topRoutes?.length || 0}
            icon={MapPin}
            trend={{ value: 2, isPositive: true }}
            delay={0.3}
          />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Revenue Over Time */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card rounded-xl p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-4">
              Revenue Trend
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="hsl(var(--accent))"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(var(--accent))"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [
                    `₹${value.toLocaleString()}`,
                    "Revenue",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(var(--accent))"
                  fill="url(#revenueGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Utilization Trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card rounded-xl p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-4">
              Utilization Rate (%)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar
                  dataKey="utilization"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Truck Performance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-card rounded-xl p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-4">
              Trips by Truck
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={truckPerformance}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {truckPerformance.map((entry, index) => (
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
            className="bg-card rounded-xl p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-4">
              Top Performing Routes
            </h2>
            <div className="space-y-4">
              {routePerformance.map((route, index) => (
                <motion.div
                  key={route.route}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div>
                    <p className="font-medium">{route.route}</p>
                    <p className="text-sm text-muted-foreground">
                      {route.trips} trips • ₹{(route.revenue / 1000).toFixed(0)}
                      k
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-warning">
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
