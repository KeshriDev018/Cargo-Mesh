import { useState } from "react";
import { motion } from "framer-motion";
import { Truck, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {toast} from "sonner"
import api from "@/lib/api";
import CitySelect from "@/hooks/CitySelect";

export default function AddTruck() {
  
  const [availableRoutes, setAvailableRoutes] = useState<string[]>([]);
  const [baseCity, setBaseCity] = useState<string | null>(null);
  const [currentLocationCity, setCurrentLocationCity] = useState<string | null>(
    null
  );



  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    truckName: "",
    truckType: "closed_container",
    length: "",
    width: "",
    height: "",
    maxWeight: "",
    costPerKm: "",
    availableRoutesText: "", // comma-separated
    baseCity: "",
    currentLocationCity: "",
    fuelType: "diesel",
    mileageKmPerLitre: "",
    // optional driver fields
    driverName: "",
    driverPhone: "",
    driverLicenseNumber: "",
    driverExperienceYears: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // basic validation
    if (!formData.truckName || !formData.maxWeight || !formData.costPerKm) {
      setError(
        "Please fill required fields: Truck Name, Max Weight and Cost per Km"
      );
      return;
    }
    console.log(formData.truckType);
    const payload = {
      truckName: formData.truckName,
      truckType: formData.truckType,
      length: Number(formData.length) || 0,
      width: Number(formData.width) || 0,
      height: Number(formData.height) || 0,
      maxWeight: Number(formData.maxWeight),
      costPerKm: Number(formData.costPerKm),
      availableRoutes,
      baseCity,
      currentLocationCity,
      fuelType: formData.fuelType,
      mileageKmPerLitre: Number(formData.mileageKmPerLitre) || 0,
    };

    // include driver only if any driver field is provided
    const hasDriver = [
      formData.driverName,
      formData.driverPhone,
      formData.driverLicenseNumber,
      formData.driverExperienceYears,
    ].some((v) => !!v && String(v).trim() !== "");

    if (hasDriver) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (payload as any).driver = {
        name: formData.driverName,
        phone: formData.driverPhone,
        licenseNumber: formData.driverLicenseNumber,
        experienceYears: Number(formData.driverExperienceYears) || 0,
      };
    }

    try {
      setSubmitting(true);
      const res = await api.post("/trucks/add", payload);
      toast.success(res.data?.message || "Truck added");

      navigate("/dealer/manage-trucks");
    } catch (err: any) {
      toast.error(err?.response?.data?.message);
       setError(err?.response?.data?.message || "Failed to add truck");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout userRole="dealer">
      <div className="max-w-5xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold font-display">Add New Truck</h1>
          <p className="text-muted-foreground mt-1">
            Register a new truck to your fleet
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-card rounded-xl p-6 shadow-card border space-y-6"
        >
          <div className="flex items-center gap-4 pb-4 border-b">
            <div className="rounded-xl gradient-primary p-4">
              <Truck className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-semibold font-display">
                Truck Details
              </h2>
              <p className="text-sm text-muted-foreground">
                Fill in the truck information
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="truckName">Truck Name</Label>
              <Input
                id="truckName"
                placeholder="e.g., Tata 407"
                value={formData.truckName}
                onChange={(e) =>
                  setFormData({ ...formData, truckName: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="truckType">Truck Type</Label>
              <select
                id="truckType"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.truckType}
                onChange={(e) =>
                  setFormData({ ...formData, truckType: e.target.value })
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
              <Label htmlFor="length">Length (m)</Label>
              <Input
                id="length"
                type="number"
                value={formData.length}
                onChange={(e) =>
                  setFormData({ ...formData, length: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="width">Width (m)</Label>
              <Input
                id="width"
                type="number"
                value={formData.width}
                onChange={(e) =>
                  setFormData({ ...formData, width: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="height">Height (m)</Label>
              <Input
                id="height"
                type="number"
                value={formData.height}
                onChange={(e) =>
                  setFormData({ ...formData, height: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxWeight">Max Weight (kg)</Label>
              <Input
                id="maxWeight"
                type="number"
                value={formData.maxWeight}
                onChange={(e) =>
                  setFormData({ ...formData, maxWeight: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="costPerKm">Cost per Km (₹)</Label>
              <Input
                id="costPerKm"
                type="number"
                value={formData.costPerKm}
                onChange={(e) =>
                  setFormData({ ...formData, costPerKm: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="availableRoutes">
              Available Routes (Select City one by one)
            </Label>
            <CitySelect
              onSelect={(city) => {
                if (availableRoutes.includes(city)) {
                  toast.error("City already added");
                  return;
                }
                setAvailableRoutes((prev) => [...prev, city]);
              }}
            />

            {/* Show selected route cities */}
            <div className="flex flex-wrap gap-2 mt-2">
              {availableRoutes.map((city, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-sm"
                >
                  {city}
                  <button
                    type="button"
                    className="text-destructive font-bold"
                    onClick={() =>
                      setAvailableRoutes((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="baseCity">Base City</Label>
              <CitySelect onSelect={(city) => setBaseCity(city)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currentLocationCity">Current Location City</Label>
              <CitySelect onSelect={(city) => setCurrentLocationCity(city)} />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fuelType">Fuel Type</Label>
              <select
                id="fuelType"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.fuelType}
                onChange={(e) =>
                  setFormData({ ...formData, fuelType: e.target.value })
                }
              >
                <option value="diesel">Diesel</option>
                <option value="petrol">Petrol</option>
                <option value="cng">CNG</option>
                <option value="electric">Electric</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mileageKmPerLitre">Mileage (km/l)</Label>
              <Input
                id="mileageKmPerLitre"
                type="number"
                value={formData.mileageKmPerLitre}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    mileageKmPerLitre: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="font-medium mb-2">Driver (optional)</h3>
            <p className="text-sm text-muted-foreground mb-4">
              You can add a driver now or later
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="driverName">Driver Name</Label>
                <Input
                  id="driverName"
                  placeholder="e.g., Rajesh Kumar"
                  value={formData.driverName}
                  onChange={(e) =>
                    setFormData({ ...formData, driverName: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="driverPhone">Contact Number</Label>
                <Input
                  id="driverPhone"
                  type="tel"
                  placeholder="e.g., +91 98765 43210"
                  value={formData.driverPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, driverPhone: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="driverLicenseNumber">License Number</Label>
                <Input
                  id="driverLicenseNumber"
                  placeholder="e.g., MH04-123456"
                  value={formData.driverLicenseNumber}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      driverLicenseNumber: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="driverExperienceYears">
                  Experience (years)
                </Label>
                <Input
                  id="driverExperienceYears"
                  type="number"
                  placeholder="e.g., 5"
                  value={formData.driverExperienceYears}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      driverExperienceYears: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </div>

          {error && <div className="text-sm text-destructive">{error}</div>}

          <div className="flex justify-end pt-4">
            <Button
              type="submit"
              variant="hero"
              size="lg"
              disabled={submitting}
            >
              {submitting ? "Adding…" : "Add Truck"}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </motion.form>
      </div>
    </DashboardLayout>
  );
}
