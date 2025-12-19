import { Sidebar } from "./Sidebar";
import { motion } from "framer-motion";

interface DashboardLayoutProps {
  children: React.ReactNode;
  userRole: "warehouse" | "dealer" | "admin";
}

export function DashboardLayout({ children, userRole }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar userRole={userRole} />
      <motion.main
        initial={false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="ml-20 lg:ml-64 min-h-screen transition-all duration-300"
      >
        <div className="p-6 lg:p-8">{children}</div>
      </motion.main>
    </div>
  );
}
