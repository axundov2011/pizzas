import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { get, ref } from "firebase/database";
import { getFirebaseDatabase } from "../../firebase";

const PAGE_SIZE = 4;

export const fetchPizzas = createAsyncThunk(
  "pizza/fetchPizzasStatus",
  async ({ currentPage, categoryId, sortProperty, searchValue }) => {
    const snapshot = await get(ref(getFirebaseDatabase(), "pizzas"));

    if (!snapshot.exists()) {
      throw new Error(
        'Realtime Database-də "pizzas" məlumatı tapılmadı. Pizza.json faylını Database bölməsinə import edin.'
      );
    }

    const sortBy = sortProperty.replace("-", "");
    const ascending = sortProperty.startsWith("-");
    const search = searchValue.trim().toLocaleLowerCase();
    const pizzas = Object.entries(snapshot.val())
      .map(([id, pizza]) => ({ ...pizza, id }))
      .filter(
        (pizza) =>
          (!categoryId || Number(pizza.category) === Number(categoryId)) &&
          (!search || pizza.title.toLocaleLowerCase().includes(search))
      )
      .sort((left, right) => {
        const comparison =
          typeof left[sortBy] === "string"
            ? left[sortBy].localeCompare(right[sortBy])
            : left[sortBy] - right[sortBy];

        return ascending ? comparison : -comparison;
      });

    const totalPages = Math.ceil(pizzas.length / PAGE_SIZE);
    const start = (currentPage - 1) * PAGE_SIZE;

    return {
      items: pizzas.slice(start, start + PAGE_SIZE),
      totalPages,
    };
  }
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
