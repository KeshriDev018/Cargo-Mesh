import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Truck, Edit, MoreVertical, Trash2, MapPin } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TruckType {
  _id: string;
  truckName?: string;
  truckType?: string;
  length?: number;
  width?: number;
  height?: number;
  volume?: number;
  maxWeight?: number;
  costPerKm?: number;
  availableRoutes?: string[];
  baseCity?: string;
  currentLocationCity?: string;
  fuelType?: string;
  mileageKmPerLitre?: number;
  driver?: {
    name?: string;
    phone?: string;
    licenseNumber?: string;
    experienceYears?: number;
  } | null;
  isAvailable?: boolean;
  currentStatus?: string;
}

export default function ManageTrucks() {
  const [trucks, setTrucks] = useState<TruckType[]>([]);
  const [loading, setLoading] = useState(false);

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editTruck, setEditTruck] = useState<TruckType | null>(null);
  const [detailTruck, setDetailTruck] = useState<TruckType | null>(null);

  // Driver modal
  const [driverOpen, setDriverOpen] = useState(false);
  const [driverTruck, setDriverTruck] = useState(null);
  const [driverForm, setDriverForm] = useState({
    name: "",
    phone: "",
    licenseNumber: "",
    experienceYears: "",
  });

  useEffect(() => {
    fetchTrucks();
  }, []);

  const fetchTrucks = async () => {
    try {
      setLoading(true);
      const res = await api.get("/trucks/my");
      setTrucks(res.data.trucks || []);
    } catch (err: any) {
      console.error("FETCH TRUCKS ERR", err);
      toast({
        title: "Failed to load trucks",
        description: err?.response?.data?.message || "",
      });
    } finally {
      setLoading(false);
    }
  };

  const openEdit = (truck: TruckType) => {
    setEditTruck(truck);
    setEditOpen(true);
  };


  const openDriverModal = (truck: TruckType) => {
    setDriverTruck(truck);
    console.log(driverTruck._id);
    setDriverForm({
      
      name: truck.driver?.name || "",
      phone: truck.driver?.phone || "",
      licenseNumber: truck.driver?.licenseNumber || "",
      experienceYears: truck.driver?.experienceYears
        ? String(truck.driver.experienceYears)
        : "",
    });
    setDriverOpen(true);
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    const ok = window.confirm(
      "Are you sure you want to delete this truck? This action cannot be undone."
    );
    if (!ok) return;

    try {
      await api.delete(`/trucks/${id}`);
      toast({ title: "Truck deleted" });
      fetchTrucks();
    } catch (err: any) {
      console.error("DELETE TRUCK ERR", err);
      toast({
        title: "Failed to delete",
        description: err?.response?.data?.message || "",
      });
    }
  };

  const saveEdit = async () => {
    if (!editTruck) return;
    const payload: any = {
      truckName: editTruck.truckName,
      truckType: editTruck.truckType,
      length: editTruck.length,
      width: editTruck.width,
      height: editTruck.height,
      maxWeight: editTruck.maxWeight,
      costPerKm: editTruck.costPerKm,
      availableRoutes: editTruck.availableRoutes,
      baseCity: editTruck.baseCity,
      currentLocationCity: editTruck.currentLocationCity,
      fuelType: editTruck.fuelType,
      mileageKmPerLitre: editTruck.mileageKmPerLitre,
    };

    try {
      await api.put(`/trucks/${editTruck._id}`, payload);
      toast({ title: "Truck updated" });
      setEditOpen(false);
      fetchTrucks();
    } catch (err: any) {
      console.error("UPDATE TRUCK ERR", err);
      toast({
        title: "Failed to update",
        description: err?.response?.data?.message || "",
      });
    }
  };

  const saveDriver = async () => {
    if (!driverTruck) return;
    try {
      const payload = {
        name: driverForm.name,
        phone: driverForm.phone,
        licenseNumber: driverForm.licenseNumber,
        experienceYears: driverForm.experienceYears
          ? Number(driverForm.experienceYears)
          : null,
      };

      const res = await api.post(`/trucks/${driverTruck._id}/driver`, payload);
      toast({ title: res.data?.message || "Driver added" });
      setDriverOpen(false);
      fetchTrucks();
    } catch (err: any) {
      console.error("ADD DRIVER ERR", err);
      toast({
        title: "Failed to add driver",
        description: err?.response?.data?.message || "",
      });
    }
  };

  const fetchStatus = async (id?: string) => {
    if (!id) return;
    try {
      const res = await api.get(`/trucks/${id}/status`);
      const { currentStatus, shipment } = res.data;
      toast({
        title: `Status: ${currentStatus}`,
        description: shipment
          ? `Assigned to shipment ${shipment._id}`
          : "No current shipment",
      });
    } catch (err: any) {
      console.error("FETCH STATUS ERR", err);
      toast({
        title: "Failed to fetch status",
        description: err?.response?.data?.message || "",
      });
    }
  };

  const fetchLocation = async (id?: string) => {
    if (!id) return;
    try {
      const res = await api.get(`/trucks/${id}/location`);
      const { city, coordinates } = res.data;
      toast({
        title: city,
        description: `${coordinates?.lat || 0}, ${coordinates?.lng || 0}`,
      });
    } catch (err: any) {
      console.error("FETCH LOCATION ERR", err);
      toast({
        title: "Failed to fetch location",
        description: err?.response?.data?.message || "",
      });
    }
  };

  return (
    <DashboardLayout userRole="dealer">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold font-display">Manage Trucks({trucks.length})</h1>
          <p className="text-muted-foreground mt-1">
            Control your fleet availability and details
          </p>
        </motion.div>

        <div className="grid gap-4">
          {loading && (
            <div className="text-sm text-muted-foreground">Loading trucks…</div>
          )}
          {trucks.length > 0 ? (
            trucks.map((truck, index) => (
              <motion.div
                key={truck._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "bg-card rounded-xl p-6 shadow-card border transition-all",
                  truck.isAvailable === false && "opacity-60"
                )}
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "rounded-xl p-4",
                        truck.isAvailable ? "gradient-primary" : "bg-muted"
                      )}
                    >
                      <Truck
                        className={cn(
                          "h-6 w-6",
                          truck.isAvailable
                            ? "text-primary-foreground"
                            : "text-muted-foreground"
                        )}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold font-display text-lg">
                        {truck.truckName || "Unnamed truck"}
                      </h3>
                      <p className="text-muted-foreground">
                        {truck.truckType || "Type unknown"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-8 w-full">
                    <div>
                      <p className="text-xs text-muted-foreground ">
                        Max Weight
                      </p>
                      <p className="font-medium">{truck.maxWeight ?? "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Volume</p>
                      <p className="font-medium">{(truck.volume).toFixed(1) ?? "—"} m3</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Driver</p>
                      <p className="font-medium">
                        {truck.driver?.name ?? "No driver"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Status</p>
                      <p className="font-medium">
                        {truck.currentStatus ?? "unknown"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(truck)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openDriverModal(truck)}
                    >
                      <MoreVertical className="h-4 w-4 mr-1" />
                      Driver
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => fetchLocation(truck._id)}
                    >
                      <MapPin className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(truck._id)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-muted-foreground gap-2">
              <p className="text-lg font-medium">No trucks registered yet</p>
              <p className="text-sm">Add a truck to start receiving bookings</p>
            </div>
          )}

          {/* Edit Modal */}
          <Modal
            isOpen={editOpen}
            onClose={() => setEditOpen(false)}
            title={
              editTruck ? `Edit ${editTruck.truckName || ""}` : "Edit Truck"
            }
          >
            {editTruck && (
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="etName">Name</Label>
                    <Input
                      id="etName"
                      value={editTruck.truckName}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          truckName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="etType">Type</Label>
                    <select
                      id="etType"
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={editTruck.truckType}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          truckType: e.target.value,
                        })
                      }
                    >
                      <option value="closed_container">Closed Container</option>
                      <option value="open_container">Open Container</option>
                      <option value="refrigerated">Refrigerated</option>
                      <option value="tanker">Tanker</option>
                      <option value="flatbed">Flat Bed</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="etLength">Length (m)</Label>
                    <Input
                      id="etLength"
                      type="number"
                      value={editTruck.length ?? ""}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          length: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="etWidth">Width (m)</Label>
                    <Input
                      id="etWidth"
                      type="number"
                      value={editTruck.width ?? ""}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          width: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="etHeight">Height (m)</Label>
                    <Input
                      id="etHeight"
                      type="number"
                      value={editTruck.height ?? ""}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          height: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="etName">Max Weight (kg)</Label>
                    <Input
                      id="etmaxWeight"
                      type="number"
                      value={editTruck.maxWeight}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          maxWeight: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="etType">Cost per Km (₹)</Label>
                    <Input
                      id="etcostPerKm"
                      type="number"
                      value={editTruck.costPerKm}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          costPerKm: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="etName">Base City</Label>
                    <Input
                      id="etbaseCity"
                      value={editTruck.baseCity}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          baseCity: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="etType">Current Location City</Label>
                    <Input
                      id="etcurrentLocationCity"
                      value={editTruck.currentLocationCity}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          currentLocationCity: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="etFuelType">Fuel Type</Label>
                    <select
                      id="etFuelType"
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={editTruck.fuelType}
                      onChange={(e) =>
                        setEditTruck({ ...editTruck, fuelType: e.target.value })
                      }
                    >
                      <option value="diesel">Diesel</option>
                      <option value="petrol">Petrol</option>
                      <option value="cng">CNG</option>
                      <option value="electric">Electric</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="etmileageKmPerLitre">Mileage (km/l)</Label>
                    <Input
                      id="etmileageKmPerLitre"
                      type="number"
                      value={editTruck.mileageKmPerLitre}
                      onChange={(e) =>
                        setEditTruck({
                          ...editTruck,
                          mileageKmPerLitre: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="etavlRoutes">Available Routes</Label>
                  <Input
                    id="etavlRoutes"
                    value={editTruck.availableRoutes}
                    onChange={(e) =>
                      setEditTruck({
                        ...editTruck,
                        availableRoutes: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="flex justify-end">
                  <Button variant="hero" onClick={saveEdit}>
                    Save
                  </Button>
                </div>
              </div>
            )}
          </Modal>

          {/* Driver Modal */}
          <Modal
            isOpen={driverOpen}
            onClose={() => setDriverOpen(false)}
            title={
              driverTruck
                ? `Driver for ${driverTruck.truckName || ""}`
                : "Add Driver"
            }
          >
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dName">Name</Label>
                  <Input
                    id="dName"
                    value={driverForm.name}
                    onChange={(e) =>
                      setDriverForm({ ...driverForm, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dPhone">Phone</Label>
                  <Input
                    id="dPhone"
                    value={driverForm.phone}
                    onChange={(e) =>
                      setDriverForm({ ...driverForm, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dLicense">License</Label>
                  <Input
                    id="dLicense"
                    value={driverForm.licenseNumber}
                    onChange={(e) =>
                      setDriverForm({
                        ...driverForm,
                        licenseNumber: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dExp">Experience (years)</Label>
                  <Input
                    id="dExp"
                    type="number"
                    value={driverForm.experienceYears}
                    onChange={(e) =>
                      setDriverForm({
                        ...driverForm,
                        experienceYears: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button variant="hero" onClick={saveDriver}>
                  Save Driver
                </Button>
              </div>
            </div>
          </Modal>
        </div>
      </div>
    </DashboardLayout>
  );
}
