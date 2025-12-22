import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eye, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchBookingsWarehouse, BookingRow } from "@/redux/bookingsSlice";
import { RootState, AppDispatch } from "@/redux/store";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { toast } from "sonner";

// using BookingRow from bookingsSlice

const columns = [
  { key: "id", header: "Booking ID" },
  { key: "shipmentId", header: "Shipment" },
  { key: "truck", header: "Truck" },
  { key: "dealer", header: "Dealer" },
  {
    key: "status",
    header: "Status",
    render: (row: BookingRow) => <StatusBadge status={row.status as any} />,
  },
  { key: "date", header: "Date" },

  {
    key: "actions",
    header: "Actions",
    render: (row: BookingRow) => (
      <div className="flex gap-2">
        <Link to={`/warehouse/tracking/${row.id}`}>
          <Button variant="ghost" size="sm">
            <Eye className="h-4 w-4 mr-1" />
            Track
          </Button>
        </Link>
        {row.status === "delivered" && (
          <Link to={`/warehouse/co2-report/${row.id}`}>
            <Button variant="ghost" size="sm">
              <FileText className="h-4 w-4 mr-1" />
              Trip Report
            </Button>
          </Link>
        )}
      </div>
    ),
  },
];

type TabType = "active" | "completed";

export default function Bookings() {
  const dispatch = useDispatch<AppDispatch>();
  const { bookings, loading, error } = useSelector(
    (s: RootState) => s.bookings
  );
  const [activeTab, setActiveTab] = useState<TabType>("active");

  useEffect(() => {
    dispatch(fetchBookingsWarehouse());
  }, []);

  const filteredBookings = bookings.filter((booking) => {
    switch (activeTab) {
      case "active":
        return booking.status !== "delivered";
      case "completed":
        return booking.status === "delivered";
      default:
        return true;
    }
  });

  const tabs = [
    {
      id: "active" as TabType,
      label: "Active",
      count: bookings.filter((b) => b.status !== "delivered").length,
    },
    {
      id: "completed" as TabType,
      label: "Completed",
      count: bookings.filter((b) => b.status === "delivered").length,
    },
  ];

  return (
    <DashboardLayout userRole="warehouse">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold font-display">
            Booking Requests({bookings.length})
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage all your truck bookings
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="border-b"
        >
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "pb-4 px-1 border-b-2 font-medium text-sm transition-colors",
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {error && <div className="text-destructive">{error}</div>}
          {loading ? (
            <div className="p-6 text-center">Loading...</div>
          ) : (
            <>
              {/* Desktop DataTable */}
              <div className="hidden sm:block">
                <DataTable columns={columns} data={filteredBookings} />
              </div>

              {/* Mobile Cards */}
              <div className="sm:hidden space-y-4">
                {filteredBookings.length === 0 ? (
                  <Card className="p-6 text-center">No bookings found.</Card>
                ) : (
                  filteredBookings.map((booking) => (
                    <Card key={booking.id} className="p-4">
                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <h3 className="font-semibold text-lg break-words min-w-0">
                            Booking #{booking.id}
                          </h3>
                          <StatusBadge status={booking.status as any} />
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Shipment</p>
                            <p className="font-medium">{booking.shipmentId}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Truck</p>
                            <p className="font-medium">{booking.truck}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Dealer</p>
                            <p className="font-medium">{booking.dealer}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Date</p>
                            <p className="font-medium">{booking.date}</p>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2 border-t">
                          <Link to={`/warehouse/tracking/${booking.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                              Track
                            </Button>
                          </Link>
                          {booking.status === "delivered" && (
                            <Link to={`/warehouse/co2-report/${booking.id}`}>
                              <Button variant="outline" size="sm">
                                <FileText className="h-4 w-4 mr-1" />
                                Trip Report
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
