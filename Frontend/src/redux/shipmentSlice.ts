import { createSlice } from "@reduxjs/toolkit";

const shipmentSlice = createSlice({
  name: "shipment",
  initialState: {
    loading: false,
    shipments: [],
    currentShipment: null,
    optimizedTrucks: [],
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setShipments: (state, action) => {
      state.shipments = action.payload; // store all shipments
    },

    addShipment: (state, action) => {
      state.shipments.push(action.payload); // append new shipment
    },

    setCurrentShipment: (state, action) => {
      state.currentShipment = action.payload; // for detailed view
    },

    setOptimizedTrucks: (state, action) => {
      state.optimizedTrucks = action.payload; // store optimization results
    },
  },
});

export const {
  setLoading,
  setShipments,
  addShipment,
  setCurrentShipment,
  setOptimizedTrucks,
} = shipmentSlice.actions;

export default shipmentSlice.reducer;
