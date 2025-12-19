import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import api from "@/lib/api";

export type BookingRow = {
  id: string;
  shipmentId: string;
  truck: string;
  dealer: string;
  status: string;
  date: string;
  amount: string;
  raw: any;
};

type BookingsState = {
  bookings: BookingRow[];
  loading: boolean;
  error?: string | null;
};

const initialState: BookingsState = {
  bookings: [],
  loading: false,
  error: null,
};

export const fetchBookingsWarehouse = createAsyncThunk<BookingRow[]>(
  "bookings/fetchWarehouse",
  async (_, thunkAPI) => {
    const res = await api.get("/bookings/warehouse");
    const rows: BookingRow[] = (res.data.bookings || []).map((b: any) => ({
      id: b._id,
      shipmentId: b.shipmentId
        ? b.shipmentId.origin && b.shipmentId.destination
          ? `${b.shipmentId.origin} → ${b.shipmentId.destination}`
          : b.shipmentId._id
        : "-",
      truck: b.truckId ? b.truckId.truckName || b.truckId.name || "-" : "-",
      dealer: b.dealerId ? b.dealerId.name || "-" : "-",
      status: b.status || "-",
      date: b.createdAt ? new Date(b.createdAt).toLocaleString() : "-",
      amount: b.amount || "-",
      raw: b,
    }));

    return rows;
  }
);

const bookingsSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {
    setBookings(state, action: PayloadAction<BookingRow[]>) {
      state.bookings = action.payload;
    },
    clearBookings(state) {
      state.bookings = [];
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBookingsWarehouse.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchBookingsWarehouse.fulfilled, (state, action) => {
      state.loading = false;
      state.bookings = action.payload;
    });
    builder.addCase(fetchBookingsWarehouse.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error?.message || "Failed to load bookings";
    });
  },
});

export const { setBookings, clearBookings } = bookingsSlice.actions;

export default bookingsSlice.reducer;
