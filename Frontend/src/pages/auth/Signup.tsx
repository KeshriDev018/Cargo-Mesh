import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";

import {
  Mail,
  Lock,
  User,
  Building2,
  Truck,
  ArrowRight,
  Eye,
  EyeOff,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TruckAnimation } from "@/components/animations/TruckAnimation";
import axios from "axios";
import { cn } from "@/lib/utils";

type UserRole = "warehouse" | "dealer" | "admin";

export default function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [role, setRole] = useState<UserRole>("warehouse");

  const [formData, setFormData] = useState<any>({
    name: "",
    email: "",
    password: "",
    address: "",
    capacity: "",
    contact: "",
    companyName: "",
    gstNumber: "",
    routes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Build payload based on role
    const payload: any = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: role,
    };

    if (role === "warehouse") {
      payload.warehouseDetails = {
        address: formData.address,
        capacity: Number(formData.capacity),
        contact: formData.contact,
      };
    }

    if (role === "dealer") {
      payload.dealerDetails = {
        companyName: formData.companyName,
        gstNumber: formData.gstNumber,
        routes: formData.routes
          ? formData.routes.split(",").map((x: string) => x.trim())
          : [],
      };
    }

    try {
      const res = await axios.post("/api/v1/auth/register", payload);

      console.log("REGISTER SUCCESS:", res.data);

      toast.success("Account created successfully!");
      navigate("/login");
    } catch (err: any) {
      console.error("Error in registering user", err);
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="relative flex-1 flex items-center justify-center px-4 pt-16 pb-8 md:p-8 bg-background">
        {/* Back to Home */}
        <Link
          to="/"
          className="absolute top-4 left-4 flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition"
        >
          ← Back to Home
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-8"
        >
          <div className="text-center">
            <Link to="/" className="inline-flex items-center gap-2 mb-8">
              <div className="rounded-lg gradient-primary p-2">
                <svg
                  viewBox="0 0 640 512"
                  className="h-6 w-6 text-primary-foreground"
                  fill="currentColor"
                >
                  <path d="M48 0C21.5 0 0 21.5 0 48V368c0 26.5 21.5 48 48 48H64c0 53 43 96 96 96s96-43 96-96H384c0 53 43 96 96 96s96-43 96-96h32c17.7 0 32-14.3 32-32s-14.3-32-32-32V288 256 237.3c0-17-6.7-33.3-18.7-45.3L512 114.7c-12-12-28.3-18.7-45.3-18.7H416V48c0-26.5-21.5-48-48-48H48zM416 160h50.7L544 237.3V256H416V160zM112 416a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm368-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" />
                </svg>
              </div>
              <span className="text-xl font-bold font-display">CargoMesh</span>
            </Link>
            <h1 className="text-2xl font-bold font-display">
              Create your account
            </h1>
            <p className="text-muted-foreground mt-2">
              Join CargoMesh and optimize your logistics
            </p>
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <RoleCard
              role="warehouse"
              icon={Building2}
              title="Warehouse"
              description="Ship cargo"
              selected={role === "warehouse"}
              onClick={() => setRole("warehouse")}
            />
            <RoleCard
              role="dealer"
              icon={Truck}
              title="Truck Dealer"
              description="Provide trucks"
              selected={role === "dealer"}
              onClick={() => setRole("dealer")}
            />
            <RoleCard
              role="admin"
              icon={Settings}
              title="Admin"
              description="Monitor platform"
              selected={role === "admin"}
              onClick={() => setRole("admin")}
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  className="pl-10"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className="pl-10"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            {/* Warehouse Fields */}
            {role === "warehouse" && (
              <div className="space-y-4">
                <div>
                  <Label>Address</Label>
                  <Input
                    type="text"
                    placeholder="Warehouse Address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label>Capacity</Label>
                  <Input
                    type="number"
                    placeholder="Enter capacity in CF (Cubic Feet)"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label>Contact Number</Label>
                  <Input
                    type="text"
                    placeholder="Contact person number"
                    value={formData.contact}
                    onChange={(e) =>
                      setFormData({ ...formData, contact: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            {/* Dealer Fields */}
            {role === "dealer" && (
              <div className="space-y-4">
                <div>
                  <Label>Company Name</Label>
                  <Input
                    type="text"
                    placeholder="Dealer Company Name"
                    value={formData.companyName}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        companyName: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <Label>GST Number</Label>
                  <Input
                    type="text"
                    placeholder="GST Number"
                    value={formData.gstNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, gstNumber: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label>Service Routes</Label>
                  <Input
                    type="text"
                    placeholder="Enter routes separated by commas"
                    value={formData.routes}
                    onChange={(e) =>
                      setFormData({ ...formData, routes: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-10 pr-10"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button type="submit" variant="hero" className="w-full" size="lg">
              Create Account
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Right Side Illustration */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 gradient-dark relative overflow-hidden"
      >
        <div className="absolute inset-0 gradient-mesh opacity-30" />
        <div className="relative z-10 flex flex-col items-center justify-center p-12 text-center">
          <TruckAnimation className="w-96 h-64" />
          <h2 className="text-3xl font-bold font-display text-primary-foreground mt-8">
            Join CargoMesh Today
          </h2>
          <p className="text-primary-foreground/70 mt-4 max-w-md">
            Whether you're shipping cargo or providing trucks, CargoMesh
            connects you with the right partners
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function RoleCard({
  role,
  icon: Icon,
  title,
  description,
  selected,
  onClick,
}: {
  role: UserRole;
  icon: React.ElementType;
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "relative rounded-xl border-2 p-4 text-left transition-all",
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/50"
      )}
    >
      <div
        className={cn(
          "rounded-lg p-2 w-fit mb-2",
          selected ? "gradient-primary" : "bg-muted"
        )}
      >
        <Icon
          className={cn(
            "h-5 w-5",
            selected ? "text-primary-foreground" : "text-muted-foreground"
          )}
        />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
      {selected && (
        <motion.div
          layoutId="role-indicator"
          className="absolute top-2 right-2 w-3 h-3 rounded-full bg-primary"
        />
      )}
    </motion.button>
  );
}
