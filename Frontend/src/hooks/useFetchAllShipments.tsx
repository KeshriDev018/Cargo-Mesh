import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import api from "@/lib/api";
import { setShipments } from "@/redux/shipmentSlice";

export const useFetchShipments = () => {
  const dispatch = useDispatch();

  const fetchShipments = useCallback(async () => {
    try {
      const res = await api.get("/shipments/my");
      dispatch(setShipments(res.data.shipments));
    } catch (err) {
      console.error(err);
      toast.error("Failed to load shipments");
    }
  }, [dispatch]);

  return { fetchShipments };
};
