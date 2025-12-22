import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { Eye, MoreHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import api from "@/lib/api";
import { useSelector, useDispatch } from "react-redux";
import { setShipments } from "@/redux/shipmentSlice";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Shipments() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"notBooked" | "booked">("notBooked");

  const [selected, setSelected] = useState<any | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [editData, setEditData] = useState<any | null>(null);

  // ---------------------------------------------
  // FETCH SHIPMENTS
  // ---------------------------------------------
  const fetchShipments = async () => {
    try {
      const res = await api.get("/shipments/my");
      dispatch(setShipments(res.data.shipments));
    } catch (err) {
      console.error(err);
      toast.error("Failed to load shipments");
    }
  };

  const viewDetails = (s: any) => {
    setSelected(s);
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  // Initialize edit data when editing target is set
  useEffect(() => {
    if (editing) {
      setEditData({
        origin: editing.origin || "",
        destination: editing.destination || "",
        deadline: editing.deadline || "",
        boxes: (editing.boxes || []).map((b: any, i: number) => ({
          id: b.id || i.toString(),
          length: b.length || 0,
          width: b.width || 0,
          height: b.height || 0,
          weight: b.weight || 0,
          description: b.description || "",
          fragile: !!b.fragile,
        })),
      });
    } else {
      setEditData(null);
    }
  }, [editing]);

  const shipments = useSelector((state: any) => state.shipment.shipments);

  //Update Shipment functions ----------------------------------//

  const getUID = (b: any) => b.id || b._id || b.uid;

  const addEditBox = () => {
    setEditData((prev: any) => ({
      ...prev,
      boxes: [
        ...prev.boxes,
        {
          uid: crypto.randomUUID(),
          length: 0,
          width: 0,
          height: 0,
          weight: 0,
          description: "",
          fragile: false,
        },
      ],
    }));
  };

  const removeEditBox = (uid: string) => {
    setEditData((prev: any) => {
      if (prev.boxes.length <= 1) {
        toast.error("At least one box is required.");
        return prev;
      }

      return {
        ...prev,
        boxes: prev.boxes.filter((b: any) => getUID(b) !== uid),
      };
    });
  };

  const updateEditBox = (uid: string, field: string, value: any) => {
    setEditData((prev: any) => ({
      ...prev,
      boxes: prev.boxes.map((b: any) =>
        getUID(b) === uid ? { ...b, [field]: value } : b
      ),
    }));
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editData) return;
    try {
      const payload = {
        origin: editData.origin,
        destination: editData.destination,
        deadline: editData.deadline,
        boxes: editData.boxes.map((b: any) => ({
          length: b.length,
          width: b.width,
          height: b.height,
          weight: b.weight,
          description: b.description,
          fragile: b.fragile,
        })),
      };

      toast.success("yha tk pahucha");
      await api.put(`/shipments/${editing._id}`, payload);
      toast.success("Shipment updated");
      setEditOpen(false);
      setEditing(null);
      setEditData(null);
      fetchShipments();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update shipment");
    }
  };

  //---------------------------------------------------//

  const removeShipment = async (id: string) => {
    try {
      await api.delete(`/shipments/${id}`);
      toast.success("Shipment deleted");
      fetchShipments();
    } catch (err) {
      toast.error("Failed to delete shipment");
    }
  };

  const handleOptimize = (shipmentId: string) => {
    navigate(`/warehouse/optimize-results/${shipmentId}`);
  };

  const notBookedShipments = shipments.filter((s: any) =>
    ["pending", "optimized"].includes(s.status)
  );

  const bookedShipments = shipments.filter((s: any) =>
    ["booked", "assigned", "in_transit", "delivered"].includes(s.status)
  );

  return (
    <DashboardLayout userRole="warehouse">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-display">
            Your Shipments({shipments.length})
          </h1>
          <p className="text-muted-foreground mt-1">
            Select a shipment to optimize or track
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b mb-4 overflow-x-auto">
          <button
            className={`px-3 sm:px-4 py-2 -mb-px font-medium whitespace-nowrap ${
              tab === "notBooked"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            }`}
            onClick={() => setTab("notBooked")}
          >
            Not Booked
          </button>

          <button
            className={`px-3 sm:px-4 py-2 -mb-px font-medium whitespace-nowrap ${
              tab === "booked"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            }`}
            onClick={() => setTab("booked")}
          >
            Booked
          </button>
        </div>

        {/* NOT BOOKED SHIPMENTS */}
        {tab === "notBooked" && (
          <div className="space-y-3 mt-3">
            {notBookedShipments.length === 0 && (
              <Card className="p-6">No pending shipments.</Card>
            )}

            {notBookedShipments.map((s) => (
              <Card
                key={s._id}
                className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* LEFT */}
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">
                    {s.origin} → {s.destination}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {s.boxes.length} boxes •{" "}
                    {new Date(s.deadline).toDateString()}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Created: {new Date(s.createdAt).toLocaleString()}
                  </p>
                </div>

                {/* RIGHT */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-40">
                      <div className="flex flex-col">
                        <Button
                          variant="ghost"
                          className="justify-start"
                          onClick={() => viewDetails(s)}
                        >
                          View Details
                        </Button>
                        <Button
                          variant="ghost"
                          className="justify-start"
                          onClick={() => {
                            setEditing(s);
                            setEditOpen(true);
                          }}
                        >
                          Update Details
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Button
                    variant="outline"
                    onClick={() => handleOptimize(s._id)}
                  >
                    Optimize & Book
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeShipment(s._id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* BOOKED SHIPMENTS */}
        {tab === "booked" && (
          <div className="space-y-3 mt-3">
            {bookedShipments.length === 0 && (
              <Card className="p-6">No booked shipments.</Card>
            )}

            {bookedShipments.map((s) => (
              <Card
                key={s._id}
                className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* LEFT SIDE — Shipment Info */}
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">
                    {s.origin} → {s.destination}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {s.boxes.length} boxes •{" "}
                    {new Date(s.deadline).toDateString()}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Status: {s.status}
                  </p>
                </div>

                {/* RIGHT SIDE — Action Buttons */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => viewDetails(s)}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* View details modal */}
        <AlertDialog
          open={!!selected}
          onOpenChange={(open) => !open && setSelected(null)}
        >
          <AlertDialogContent className="max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <AlertDialogHeader>
              <AlertDialogTitle>Shipment details</AlertDialogTitle>
              <AlertDialogDescription>
                {selected ? `${selected.origin} → ${selected.destination}` : ""}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="divide-y">
              <div className="py-4">
                <p className="text-sm text-muted-foreground">
                  Deadline:{" "}
                  {selected ? new Date(selected.deadline).toLocaleString() : ""}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Created:{" "}
                  {selected
                    ? new Date(selected.createdAt).toLocaleString()
                    : ""}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Status: {selected?.status}
                </p>
              </div>

              <div className="py-4">
                <h4 className="font-medium">Boxes</h4>
                <div className="mt-2 space-y-2">
                  {selected?.boxes.map((b, i) => (
                    <div key={i} className="p-3 border rounded-md">
                      <div className="text-sm">
                        {b.length} x {b.width} x {b.height} cm • {b.weight} kg
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Description: {b.description ? b.description : "—"}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Fragile: {b.fragile ? "Yes" : "No"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <AlertDialogFooter>
              <AlertDialogCancel>Close</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (selected) handleOptimize(selected._id);
                  setSelected(null);
                }}
              >
                Optimize & Book
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Edit shipment modal */}
        <AlertDialog
          open={editOpen}
          onOpenChange={(open) => {
            if (!open) {
              setEditOpen(false);
              setEditing(null);
              setEditData(null);
            }
          }}
        >
          <AlertDialogContent className="max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <AlertDialogHeader>
                <AlertDialogTitle>Edit Shipment</AlertDialogTitle>
                <AlertDialogDescription>
                  {editData
                    ? `${editData.origin} → ${editData.destination}`
                    : ""}
                </AlertDialogDescription>
              </AlertDialogHeader>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-origin">Origin</Label>
                  <Input
                    id="edit-origin"
                    value={editData?.origin || ""}
                    onChange={(e) =>
                      setEditData((p: any) => ({
                        ...p,
                        origin: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-destination">Destination</Label>
                  <Input
                    id="edit-destination"
                    value={editData?.destination || ""}
                    onChange={(e) =>
                      setEditData((p: any) => ({
                        ...p,
                        destination: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-deadline">Deadline</Label>
                  <Input
                    id="edit-deadline"
                    type="date"
                    value={editData?.deadline?.substring(0, 10) || ""}
                    onChange={(e) =>
                      setEditData((p: any) => ({
                        ...p,
                        deadline: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <h4 className="font-medium">Boxes</h4>
                <div className="mt-2 space-y-3">
                  {editData?.boxes?.map((b: any) => {
                    const uid = getUID(b);

                    return (
                      <div
                        key={uid}
                        className="p-4 rounded-xl border bg-gray-700 shadow-sm hover:shadow-md transition-all space-y-3"
                      >
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          <div className="space-y-1">
                            <Label>Length (cm)</Label>
                            <Input
                              type="number"
                              min={0}
                              value={b.length || 0}
                              onChange={(e) =>
                                updateEditBox(
                                  uid,
                                  "length",
                                  Number(e.target.value)
                                )
                              }
                            />
                          </div>

                          <div className="space-y-1">
                            <Label>Width (cm)</Label>
                            <Input
                              type="number"
                              min={0}
                              value={b.width || 0}
                              onChange={(e) =>
                                updateEditBox(
                                  uid,
                                  "width",
                                  Number(e.target.value)
                                )
                              }
                            />
                          </div>

                          <div className="space-y-1">
                            <Label>Height (cm)</Label>
                            <Input
                              type="number"
                              min={0}
                              value={b.height || 0}
                              onChange={(e) =>
                                updateEditBox(
                                  uid,
                                  "height",
                                  Number(e.target.value)
                                )
                              }
                            />
                          </div>

                          <div className="space-y-1">
                            <Label>Weight (kg)</Label>
                            <Input
                              type="number"
                              min={0}
                              value={b.weight || 0}
                              onChange={(e) =>
                                updateEditBox(
                                  uid,
                                  "weight",
                                  Number(e.target.value)
                                )
                              }
                            />
                          </div>
                        </div>

                        <div className="mt-2 grid grid-cols-3 gap-4 items-end">
                          <div className="col-span-2">
                            <Label>Description</Label>
                            <textarea
                              className="w-full rounded-md border bg-background text-foreground p-2 
             dark:bg-muted dark:text-foreground dark:border-muted-foreground/30"
                              value={b.description || ""}
                              onChange={(e) =>
                                updateEditBox(
                                  uid,
                                  "description",
                                  e.target.value
                                )
                              }
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={!!b.fragile}
                                onChange={(e) =>
                                  updateEditBox(
                                    uid,
                                    "fragile",
                                    e.target.checked
                                  )
                                }
                              />
                              <span className="text-sm">Fragile</span>
                            </label>
                          </div>
                        </div>

                        <div className="mt-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeEditBox(uid)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" /> Remove
                          </Button>
                        </div>
                      </div>
                    );
                  })}

                  <Button type="button" variant="outline" onClick={addEditBox}>
                    Add Box
                  </Button>
                </div>
              </div>

              <AlertDialogFooter>
                <AlertDialogCancel
                  onClick={() => {
                    setEditOpen(false);
                    setEditing(null);
                    setEditData(null);
                  }}
                >
                  Cancel
                </AlertDialogCancel>

                <Button type="submit">Save</Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
