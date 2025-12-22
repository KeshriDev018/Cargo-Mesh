import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Leaf, Truck, MapPin, TrendingDown } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

interface CO2ReportData {
  bookingId: string;
  truck: {
    name: string;
    fuelType: string;
    mileage: number;
  };
  journey: {
    distanceKm: number;
  };
  emissions: {
    withoutOptimizationKg: number;
    withOptimizationKg: number;
    co2SavedKg: number;
    reductionPercent: number;
  };
  fuel: {
    withoutOptimization: number;
    withOptimization: number;
    fuelSaved: number;
    reductionPercent: number;
  };
  message: string;
}

export default function CO2Report() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [reportData, setReportData] = useState<CO2ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const response = await api.get(`/bookings/${id}/co2-report`);
        setReportData(response.data);
      } catch (err: any) {
        console.error("CO2 Report Error:", err);
        setError(err.response?.data?.message || "Failed to load CO2 report");
        toast.error("Failed to load CO2 report");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout userRole="warehouse">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">
              Generating CO₂ & Fuel Analytics Report...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !reportData) {
    return (
      <DashboardLayout userRole="warehouse">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="text-destructive mb-4">
              <TrendingDown className="h-12 w-12 mx-auto mb-2" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Report Unavailable</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="warehouse">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col sm:flex-row sm:items-center gap-4"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="shrink-0 self-start"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold font-display flex flex-col sm:flex-row sm:items-center gap-2">
              <Leaf className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 shrink-0" />
              <span className="text-center sm:text-left">
                CO₂, Fuel and Environment Impact Report of Your Trip
              </span>
              <Button
                className="mt-2 sm:mt-0 sm:ml-4 shrink-0"
                variant="outline"
                onClick={() =>
                  window.open(
                    `${
                      import.meta.env.VITE_API_BASE_URL
                    }/bookings/${id}/co2-report/pdf`,
                    "_blank"
                  )
                }
              >
                Download PDF
              </Button>
            </h1>
            <p className="text-muted-foreground mt-1 text-center sm:text-left">
              Environmental impact analysis for Booking #{reportData.bookingId}
            </p>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Distance Traveled
              </CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reportData.journey.distanceKm.toFixed(1)} km
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">CO₂ Saved</CardTitle>
              <Leaf className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {reportData.emissions.co2SavedKg.toFixed(1)} kg
              </div>
              <p className="text-xs text-muted-foreground">
                {reportData.emissions.reductionPercent.toFixed(1)}% reduction
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Optimized CO₂ Emissions
              </CardTitle>
              <TrendingDown className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reportData.emissions.withOptimizationKg.toFixed(1)} kg
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Baseline CO₂ Emissions
              </CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reportData.emissions.withoutOptimizationKg.toFixed(1)} kg
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fuel Saved</CardTitle>
              <Leaf className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {reportData.fuel.fuelSaved.toFixed(1)} L
              </div>
              <p className="text-xs text-muted-foreground">
                {reportData.fuel.reductionPercent.toFixed(1)}% reduction
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Optimized Fuel
              </CardTitle>
              <TrendingDown className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reportData.fuel.withOptimization.toFixed(1)} L
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Baseline Fuel
              </CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reportData.fuel.withoutOptimization.toFixed(1)} L
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Detailed Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Truck Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Vehicle Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Truck Name
                </span>
                <Badge variant="outline">{reportData.truck.name}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Fuel Type</span>
                <Badge variant="secondary">{reportData.truck.fuelType}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Mileage</span>
                <Badge variant="outline">{reportData.truck.mileage} km/L</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Environmental Impact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Leaf className="h-5 w-5 text-green-600" />
                Environmental Impact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Without Optimization</span>
                  <span className="font-medium">
                    {reportData.emissions.withoutOptimizationKg.toFixed(1)} kg
                    CO₂
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>With Optimization</span>
                  <span className="font-medium text-green-600">
                    {reportData.emissions.withOptimizationKg.toFixed(1)} kg CO₂
                  </span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between text-sm font-semibold">
                    <span>CO₂ Saved</span>
                    <span className="text-green-600">
                      {reportData.emissions.co2SavedKg.toFixed(1)} kg
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Reduction Percentage</span>
                    <span>
                      {reportData.emissions.reductionPercent.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Impact Visualization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Carbon Footprint Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800 gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-red-500 rounded-full shrink-0"></div>
                    <div>
                      <p className="font-medium">Without Route Optimization</p>
                      <p className="text-sm text-muted-foreground">
                        Traditional routing approach
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xl sm:text-2xl font-bold text-red-600">
                      {reportData.emissions.withoutOptimizationKg.toFixed(1)} kg
                    </p>
                    <p className="text-sm text-muted-foreground">
                      CO₂ emissions
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800 gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-green-500 rounded-full shrink-0"></div>
                    <div>
                      <p className="font-medium">With CargoMesh Optimization</p>
                      <p className="text-sm text-muted-foreground">
                        Optimization based efficient routing
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xl sm:text-2xl font-bold text-green-600">
                      {reportData.emissions.withOptimizationKg.toFixed(1)} kg
                    </p>
                    <p className="text-sm text-muted-foreground">
                      CO₂ emissions
                    </p>
                  </div>
                </div>

                <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-base sm:text-lg font-semibold text-blue-600 mb-1">
                    🎉 {reportData.emissions.co2SavedKg.toFixed(1)} kg CO₂
                    Saved!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    That's equivalent to planting{" "}
                    {Math.round(reportData.emissions.co2SavedKg / 20)} trees or
                    removing {Math.round(reportData.emissions.co2SavedKg / 2.3)}{" "}
                    cars from the road for a day.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
