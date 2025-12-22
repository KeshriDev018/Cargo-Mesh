import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Package, Scale, Ruler, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import CitySelect from "@/hooks/CitySelect.tsx";

import { toast } from "sonner";
import api from "../../lib/api.ts";

export default function CreateShipment() {
  const navigate = useNavigate();
  const [boxes, setBoxes] = useState([
    {
      id: "1",
      length: 0,
      width: 0,
      height: 0,
      weight: 0,
      description: "",
      fragile: false,
    },
  ]);

  // const [shipmentDetails, setShipmentDetails] = useState({
  //   origin: "",
  //   destination: "",
  //   deadline: "",
  // });

  const [originCity, setOriginCity] = useState(null);
  const [destinationCity, setDestinationCity] = useState(null);
  const [deadline, setDeadline] = useState("");


  const addBox = () => {
    setBoxes([
      ...boxes,
      {
        id: Date.now().toString(),
        length: 0,
        width: 0,
        height: 0,
        weight: 0,
        description: "",
        fragile: false,
      },
    ]);
  };

  const removeBox = (id: string) => {
    if (boxes.length > 1) {
      setBoxes(boxes.filter((box) => box.id !== id));
    }
  };

  const updateBox = (
    id: string,
    field: string,
    value: number | string | boolean
  ) => {
    setBoxes(
      boxes.map((box) => (box.id === id ? { ...box, [field]: value } : box))
    );
  };

  const totalVolume = boxes
    .reduce(
      (sum, box) =>
        sum + Number(box.length) * Number(box.width) * Number(box.height),
      0
    )
    .toFixed(2);

  const totalWeight = boxes.reduce((sum, box) => sum + Number(box.weight), 0);

  const isBoxValid = (box: any) => {
    return (
      Number(box.length) > 0 &&
      Number(box.width) > 0 &&
      Number(box.height) > 0 &&
      Number(box.weight) > 0
    );
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log(originCity);
    console.log(destinationCity);

     if (!originCity || !destinationCity || !deadline) {
       toast.error("Please select origin, destination and deadline");
       return;
     }
     if (originCity === destinationCity) {
       toast.error("Origin and destination cannot be the same");
       return;
     }


     if (boxes.length < 1) {
       toast.error("At least one box is required");
       return;
     }

     const invalidBox = boxes.find((box) => !isBoxValid(box));
     if (invalidBox) {
       toast.error("Each box must have length, width, height and weight");
       return;
     }


    try {
      const payload = {
        origin: originCity,
        destination: destinationCity,
        deadline,
        boxes: boxes.map((b) => ({
          length: Number(b.length) || 0,
          width: Number(b.width) || 0,
          height: Number(b.height) || 0,
          weight: Number(b.weight) || 0,
          description: b.description,
          fragile: b.fragile,
        })),
      };

      const res = await api.post("/shipments/create", payload);

      toast.success("Shipment Created!", {
        description: "Your shipment has been saved.",
      });
      navigate("/warehouse/shipments");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create shipment");
    }
  };

  return (
    <DashboardLayout userRole="warehouse">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold font-display">Create Shipment</h1>
          <p className="text-muted-foreground mt-1">
            Add your cargo details for optimization
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Shipment Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-xl p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-4">
              Shipment Details
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="origin">Origin</Label>
                <CitySelect onSelect={(city) => setOriginCity(city)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <CitySelect onSelect={(city) => setDestinationCity(city)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickupDate">Deadline</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>
            </div>
          </motion.div>

          {/* Boxes */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold font-display">
                Cargo Boxes
              </h2>
              <Button type="button" variant="outline" onClick={addBox}>
                <Plus className="h-4 w-4 mr-2" />
                Add Box
              </Button>
            </div>

            <AnimatePresence>
              {boxes.map((box, index) => (
                <motion.div
                  key={box.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-card rounded-xl p-6 shadow-card border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg gradient-accent p-2">
                        <Package className="h-4 w-4 text-accent-foreground" />
                      </div>
                      <span className="font-medium">Box {index + 1}</span>
                    </div>
                    {boxes.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeBox(box.id)}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1 text-sm">
                        <Ruler className="h-3 w-3" /> Length (m)
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        step="any"
                        value={box.length || ""}
                        onChange={(e) =>
                          updateBox(box.id, "length", e.target.value)
                        }
                        required
                        className="text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1 text-sm">
                        <Ruler className="h-3 w-3" /> Width (m)
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        step="any"
                        value={box.width || ""}
                        onChange={(e) =>
                          updateBox(box.id, "width", e.target.value)
                        }
                        required
                        className="text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1 text-sm">
                        <Ruler className="h-3 w-3" /> Height (m)
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        step="any"
                        value={box.height || ""}
                        onChange={(e) =>
                          updateBox(box.id, "height", e.target.value)
                        }
                        required
                        className="text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1 text-sm">
                        <Scale className="h-3 w-3" /> Weight (kg)
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        step="any"
                        value={box.weight || ""}
                        onChange={(e) =>
                          updateBox(box.id, "weight", e.target.value)
                        }
                        required
                        className="text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor={`description-${box.id}`}>
                        Description
                      </Label>
                      <textarea
                        id={`description-${box.id}`}
                        placeholder="Describe contents of this box"
                        className="w-full rounded-md border p-3 bg-background text-foreground text-sm resize-none"
                        rows={2}
                        value={box.description || ""}
                        onChange={(e) =>
                          updateBox(box.id, "description", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!box.fragile}
                          onChange={(e) =>
                            updateBox(box.id, "fragile", e.target.checked)
                          }
                          className="rounded border-border w-4 h-4"
                        />
                        <span className="text-sm font-medium">
                          Fragile Item
                        </span>
                      </label>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-xl p-6 shadow-card border"
          >
            <h2 className="text-lg font-semibold font-display mb-4">Summary</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="text-center p-4 rounded-lg bg-muted">
                <p className="text-sm text-muted-foreground">Total Boxes</p>
                <p className="text-2xl font-bold font-display text-primary">
                  {boxes.length}
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted">
                <p className="text-sm text-muted-foreground">Total Volume</p>
                <p className="text-2xl font-bold font-display text-primary">
                  {totalVolume} m³
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted">
                <p className="text-sm text-muted-foreground">Total Weight</p>
                <p className="text-2xl font-bold font-display text-primary">
                  {totalWeight} kg
                </p>
              </div>
            </div>
          </motion.div>

          {/* Submit */}
          <div className="flex items-center justify-end">
            <div>
              <Button
                type="submit"
                variant="hero"
                size="lg"
                disabled={
                  !originCity ||
                  !destinationCity ||
                  !deadline ||
                  boxes.length < 1
                }
              >
                Create Shipment
              </Button>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
