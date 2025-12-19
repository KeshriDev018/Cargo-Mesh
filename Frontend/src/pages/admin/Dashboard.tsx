import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Truck,
  Package,
  BarChart3,
  TrendingUp,
  Leaf,
} from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

interface AdminAnalytics {
  users: {
    totalUsers: number;
    totalWarehouses: number;
    totalDealers: number;
  };
  shipments: {
    totalShipments: number;
    deliveredShipments: number;
    shipmentSuccessRate: string;
  };
  trucks: {
    totalTrucks: number;
    availableTrucks: number;
  };
  bookings: {
    totalBookings: number;
    deliveredBookings: number;
  };
  sustainability: {
    estimatedCO2Savings: string;
  };
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get("/analytics/admin");
        setAnalytics(response.data);
      } catch (error) {
        console.error("Failed to fetch admin analytics:", error);
        toast.error("Failed to load analytics data");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <DashboardLayout userRole="admin">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!analytics) {
    return (
      <DashboardLayout userRole="admin">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-destructive">Failed to load analytics data</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="admin">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold font-display">Admin Dashboard</h1>
          <Link to="/admin/users">
            <Button>
              <Users className="h-4 w-4 mr-2" />
              Manage Users
            </Button>
          </Link>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.users.totalUsers}
              </div>
              <p className="text-xs text-muted-foreground">
                {analytics.users.totalWarehouses} warehouses,{" "}
                {analytics.users.totalDealers} dealers
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Shipments
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.shipments.totalShipments}
              </div>
              <p className="text-xs text-muted-foreground">
                {analytics.shipments.shipmentSuccessRate}% success rate
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Trucks
              </CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.trucks.totalTrucks}
              </div>
              <p className="text-xs text-muted-foreground">
                {analytics.trucks.availableTrucks} available
              </p>
            </CardContent>
          </Card>

        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Shipments Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Shipments Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total Shipments
                </span>
                <span className="font-medium">
                  {analytics.shipments.totalShipments}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Delivered</span>
                <span className="font-medium text-green-600">
                  {analytics.shipments.deliveredShipments}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Success Rate
                </span>
                <span className="font-medium">
                  {analytics.shipments.shipmentSuccessRate}%
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Bookings Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Bookings Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total Bookings
                </span>
                <span className="font-medium">
                  {analytics.bookings.totalBookings}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Completed</span>
                <span className="font-medium text-green-600">
                  {analytics.bookings.deliveredBookings}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Completion Rate
                </span>
                <span className="font-medium">
                  {analytics.bookings.totalBookings > 0
                    ? (
                        (analytics.bookings.deliveredBookings /
                          analytics.bookings.totalBookings) *
                        100
                      ).toFixed(1)
                    : 0}
                  %
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {analytics.trucks.availableTrucks}
                </div>
                <div className="text-sm text-muted-foreground">
                  Available Trucks
                </div>
              </div>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {analytics.shipments.shipmentSuccessRate}%
                </div>
                <div className="text-sm text-muted-foreground">
                  Shipment Success
                </div>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {analytics.users.totalUsers}
                </div>
                <div className="text-sm text-muted-foreground">
                  Active Users
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
