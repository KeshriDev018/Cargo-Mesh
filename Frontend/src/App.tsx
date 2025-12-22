import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";

// Pages
import HomePage from "./pages/landing/HomePage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

// Warehouse Pages
import WarehouseDashboard from "./pages/warehouse/Dashboard";
import CreateShipment from "./pages/warehouse/CreateShipment";
import Shipments from "./pages/warehouse/Shipments";
import OptimizeResults from "./pages/warehouse/OptimizeResults";
import Bookings from "./pages/warehouse/Bookings";
import Tracking from "./pages/warehouse/Tracking";
import WarehouseAnalytics from "./pages/warehouse/Analytics";
import CO2Report from "./pages/warehouse/CO2Report";

// Dealer Pages
import DealerDashboard from "./pages/dealer/Dashboard";
import AddTruck from "./pages/dealer/AddTruck";
import ManageTrucks from "./pages/dealer/ManageTrucks";
import BookingRequests from "./pages/dealer/BookingRequests";
import TripManagement from "./pages/dealer/TripManagement";
import DealerTracking from "./pages/dealer/Tracking";
import DealerAnalytics from "./pages/dealer/Analytics";
import ProtectedRoute from "./routes/protectedRoutes";
import { useEffect } from "react";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {

  useEffect(() => {
    fetch("https://cargomesh-backend-jcqo.onrender.com/health").catch(() => {});
  }, []);

  
  return (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Landing */}
            <Route path="/" element={<HomePage />} />

            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Warehouse Routes */}
            <Route
              path="/warehouse/dashboard"
              element={
                <ProtectedRoute role="warehouse">
                  <WarehouseDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/warehouse/create-shipment"
              element={
                <ProtectedRoute role="warehouse">
                  <CreateShipment />
                </ProtectedRoute>
              }
            />
            <Route path="/warehouse/shipments" element={<Shipments />} />
            <Route
              path="/warehouse/optimize-results/:shipmentId"
              element={
                <ProtectedRoute role="warehouse">
                  <OptimizeResults />
                </ProtectedRoute>
              }
            />
            <Route
              path="/warehouse/bookings"
              element={
                <ProtectedRoute role="warehouse">
                  <Bookings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/warehouse/tracking/:id"
              element={
                <ProtectedRoute role="warehouse">
                  <Tracking />
                </ProtectedRoute>
              }
            />
            <Route
              path="/warehouse/analytics"
              element={<WarehouseAnalytics />}
            />
            <Route
              path="/warehouse/co2-report/:id"
              element={
                <ProtectedRoute role="warehouse">
                  <CO2Report />
                </ProtectedRoute>
              }
            />

            {/* Dealer Routes */}
            <Route
              path="/dealer/dashboard"
              element={
                <ProtectedRoute role="dealer">
                  <DealerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dealer/add-truck"
              element={
                <ProtectedRoute role="dealer">
                  <AddTruck />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dealer/manage-trucks"
              element={
                <ProtectedRoute role="dealer">
                  <ManageTrucks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dealer/booking-requests"
              element={
                <ProtectedRoute role="dealer">
                  <BookingRequests />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dealer/trips"
              element={
                <ProtectedRoute role="dealer">
                  <TripManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dealer/tracking/:id"
              element={
                <ProtectedRoute role="dealer">
                  <DealerTracking />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dealer/analytics"
              element={
                <ProtectedRoute role="dealer">
                  <DealerAnalytics />
                </ProtectedRoute>
              }
            />
            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute role="admin">
                  <Users />
                </ProtectedRoute>
              }
            />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);
};

export default App;
