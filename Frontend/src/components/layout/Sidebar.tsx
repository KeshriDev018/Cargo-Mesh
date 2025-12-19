import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Truck,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Users,
  PlusCircle,
  ClipboardList,
  MapPin,
  Moon,
  Sun,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { TruckIcon } from "@/components/animations/TruckAnimation";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";

import { useDispatch } from "react-redux";
import { logout as logoutAction } from "@/redux/authSlice";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

import api from "../../lib/api";

interface SidebarProps {
  userRole: "warehouse" | "dealer" | "admin";
}

const warehouseLinks = [
  { to: "/warehouse/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  {
    to: "/warehouse/create-shipment",
    icon: PlusCircle,
    label: "Create Shipment",
  },
  { to: "/warehouse/shipments", icon: Package, label: "Optimize Shipment" },
  { to: "/warehouse/bookings", icon: ClipboardList, label: "Bookings" },
  { to: "/warehouse/analytics", icon: BarChart3, label: "Analytics" },
];

const dealerLinks = [
  { to: "/dealer/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/dealer/add-truck", icon: PlusCircle, label: "Add Truck" },
  { to: "/dealer/manage-trucks", icon: Truck, label: "Manage Trucks" },
  { to: "/dealer/booking-requests", icon: ClipboardList, label: "Bookings" },
  { to: "/dealer/trips", icon: MapPin, label: "Trips" },
  { to: "/dealer/analytics", icon: BarChart3, label: "Analytics" },
];

const adminLinks = [
  { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/users", icon: Users, label: "Users" },
];

export function Sidebar({ userRole }: SidebarProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("sidebarCollapsed") === "true";
    } catch {
      return false;
    }
  });
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout"); // backend clears refresh cookie

      // Clear redux
      dispatch(logoutAction());

      // Clear accessToken from localStorage
      localStorage.removeItem("accessToken");

      toast.success("Logged out successfully");

      navigate("/login");
    } catch (err) {
      console.error("LOGOUT ERROR:", err);
      toast.error("Failed to logout");
    }
  };

  const links =
    userRole === "warehouse"
      ? warehouseLinks
      : userRole === "dealer"
      ? dealerLinks
      : adminLinks;

  return (
    <motion.aside
      // avoid running entrance animation on every route change / remount
      initial={false}
      animate={{ x: 0, opacity: 1 }}
      className={cn(
        "fixed left-0 top-0 h-screen bg-card border-r transition-all duration-300 z-40 shadow-card",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b">
          <Link to="/" className="flex items-center gap-2">
            <motion.div
              whileHover={{ rotate: 10 }}
              className="rounded-lg gradient-primary p-2"
            >
              <TruckIcon className="h-5 w-5 text-primary-foreground" />
            </motion.div>
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="text-lg font-bold font-display whitespace-nowrap"
                >
                  CargoMesh
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <button
            onClick={() => {
              const next = !collapsed;
              setCollapsed(next);
              try {
                localStorage.setItem(
                  "sidebarCollapsed",
                  next ? "true" : "false"
                );
              } catch {}
            }}
            className="rounded-lg p-1.5 hover:bg-muted transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link key={link.to} to={link.to}>
                <motion.div
                  whileHover={{ x: 4 }}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <link.icon className="h-5 w-5 shrink-0" />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        className="font-medium whitespace-nowrap"
                      >
                        {link.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t p-3 space-y-1">
          <Button
            variant="ghost"
            size={collapsed ? "icon" : "default"}
            onClick={toggleTheme}
            className={cn("w-full", !collapsed && "justify-start gap-3")}
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
            {!collapsed && (
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            )}
          </Button>
          <button
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all",
              collapsed && "justify-center"
            )}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
