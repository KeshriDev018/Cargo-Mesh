import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X, LogOut ,Sun,Moon} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/ThemeContext";
import { TruckIcon } from "@/components/animations/TruckAnimation";
import api from "../../lib/api";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import { logout as logoutAction } from "@/redux/authSlice";

interface NavbarProps {
  variant?: "landing" | "dashboard";
}
export function Navbar({ variant = "landing" }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((store: any) => store.auth.user);

  const getDashboardPath = () => {
    if (!user) return "/";
    switch (user.role) {
      case "warehouse":
        return "/warehouse/dashboard";
      case "dealer":
        return "/dealer/dashboard";
      case "admin":
        return "/admin/dashboard";
      default:
        return "/";
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      dispatch(logoutAction());
      localStorage.removeItem("accessToken");
      toast.success("Logged out successfully");
      setMobileMenuOpen(false);
      navigate("/login");
    } catch {
      toast.error("Failed to logout");
    }
  };

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 glass"
    >
      {/* ================= NAV BAR ================= */}
      <nav className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <motion.div
            whileHover={{ rotate: 10 }}
            className="rounded-lg gradient-primary p-2"
          >
            <TruckIcon className="h-6 w-6 text-primary-foreground" />
          </motion.div>
          <span className="text-xl font-bold font-display">CargoMesh</span>
        </Link>

        {variant === "landing" && (
          <>
            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-8">
              <NavLink href="#features">Features</NavLink>
              <NavLink href="#how-it-works">How It Works</NavLink>
              <NavLink href="#why-cargomesh">Why CargoMesh</NavLink>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Theme Toggle (ALWAYS visible) */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="rounded-full"
              >
                {theme === "dark" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </Button>

              {/* Desktop Auth */}
              <div className="hidden md:flex items-center gap-4">
                {!user ? (
                  <>
                    <Link to="/login">
                      <Button variant="outline">Log In</Button>
                    </Link>
                    <Link to="/signup">
                      <Button variant="hero">Get Started</Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to={getDashboardPath()}>
                      <Button variant="hero">Dashboard</Button>
                    </Link>
                    <Button
                      variant="destructive"
                      onClick={handleLogout}
                      className="flex items-center gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </Button>
                  </>
                )}
              </div>

              {/* Mobile Toggle */}
              <button
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </>
        )}
      </nav>

      {/* ================= MOBILE MENU ================= */}
      {mobileMenuOpen && variant === "landing" && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-card border-t"
        >
          <div className="container mx-auto px-4 py-6 space-y-4">
            <NavLinkMobile href="#features">Features</NavLinkMobile>
            <NavLinkMobile href="#how-it-works">How It Works</NavLinkMobile>
            <NavLinkMobile href="#why-cargomesh">Why CargoMesh</NavLinkMobile>

            {!user ? (
              <div className="flex flex-col gap-3 pt-4">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Log In
                  </Button>
                </Link>
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="hero" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3 pt-4">
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="hero" className="w-full">
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}

/* Desktop Nav Link */
function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="text-muted-foreground hover:text-foreground transition-colors font-medium"
    >
      {children}
    </a>
  );
}

/* Mobile Nav Link */
function NavLinkMobile({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} className="block py-2 text-foreground font-medium">
      {children}
    </a>
  );
}
