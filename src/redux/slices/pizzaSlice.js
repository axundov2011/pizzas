import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getPizzas } from "../../api/pizzaApi";

export const fetchPizzas = createAsyncThunk(
  "pizza/fetchPizzasStatus",
  async (filters) => getPizzas(filters)
);

const initialState = {
  items: [],
  totalPages: 0,
  status: "loading",
  error: null,
};

const pizzaSlice = createSlice({
  name: "pizza",
  initialState,
  reducers: {
    setItems(state, action) {
      state.items = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchPizzas.pending, (state) => {
      state.status = "loading";
      state.items = [];
      state.error = null;
    });
    builder.addCase(fetchPizzas.fulfilled, (state, action) => {
      state.items = action.payload.items;
      state.totalPages = action.payload.totalPages;
      state.status = "success";
    });
    builder.addCase(fetchPizzas.rejected, (state, action) => {
      state.status = "error";
      state.items = [];
      state.error = action.error.message;
    });
  },
});

export const { setItems } = pizzaSlice.actions;
export default pizzaSlice.reducer;
