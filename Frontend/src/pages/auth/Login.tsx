import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TruckAnimation } from "@/components/animations/TruckAnimation";
import axios from "axios";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import api from "../../lib/api.ts";

import { setUser, setAccessToken } from "@/redux/authSlice";

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      const user = res.data.user;
      const token = res.data.accessToken;

      dispatch(setUser(user));
      dispatch(setAccessToken(token));

      toast.success("Login successful!");

      if (user.role === "admin") navigate("/admin/dashboard");
      else if (user.role === "dealer") navigate("/dealer/dashboard");
      else navigate("/warehouse/dashboard");
    } catch (err: any) {
      console.error("LOGIN ERROR:", err.response?.data);
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex relative">
      {/* Left side - Illustration */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 gradient-dark relative overflow-hidden"
      >
        <div className="absolute inset-0 gradient-mesh opacity-30" />
        <div className="relative z-10 flex flex-col items-center justify-center p-12 text-center">
          <TruckAnimation className="w-96 h-64" />
          <h2 className="text-3xl font-bold font-display text-primary-foreground mt-8">
            Welcome Back to CargoMesh
          </h2>
          <p className="text-primary-foreground/70 mt-4 max-w-md">
            Streamline your logistics operations with intelligent truck matching
            and real-time tracking
          </p>
        </div>
      </motion.div>

      {/* Right side - Form */}
      <div className="relative flex-1 flex items-center justify-center px-4 py-8 md:p-8 bg-background">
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
          <Link to="/" className="mx-auto mb-8 flex w-fit items-center gap-2">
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
          <div className="text-center">
            <h1 className="text-2xl font-bold font-display">
              Sign in to your account
            </h1>
            <p className="text-muted-foreground mt-2">
              Enter your credentials to access your dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <Label>Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="you@example.com"
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label>Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-10 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <Button type="submit" variant="hero" className="w-full" size="lg">
              Sign In
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-primary font-medium hover:underline"
            >
              Sign up
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
