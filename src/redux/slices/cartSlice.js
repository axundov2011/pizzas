import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  totalPrice: 0,
  totalCount: 0,
  items: [],
};

const isSameVariant = (item, variant) =>
  item.id === variant.id &&
  item.type === variant.type &&
  item.size === variant.size;

const updateCartTotals = (state) => {
  state.totalPrice = state.items.reduce(
    (sum, item) => sum + item.price * item.count,
    0
  );
  state.totalCount = state.items.reduce((sum, item) => sum + item.count, 0);
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem(state, action) {
      const findItem = state.items.find((item) =>
        isSameVariant(item, action.payload)
      );
      if (findItem) {
        findItem.count++;
      } else {
        state.items.push({
          ...action.payload,
          count: 1,
        });
      }
      updateCartTotals(state);
    },

    minusItem(state, action) {
      const findItem = state.items.find((item) =>
        isSameVariant(item, action.payload)
      );
      if (findItem && findItem.count > 1) {
        findItem.count--;
      }
      updateCartTotals(state);
    },

    removeItem(state, action) {
      state.items = state.items.filter(
        (item) => !isSameVariant(item, action.payload)
      );
      updateCartTotals(state);
    },

    clearItems(state) {
      state.items = [];
      state.totalPrice = 0;
      state.totalCount = 0;
    },
  },
});

export const { addItem, removeItem, clearItems, minusItem } = cartSlice.actions;
export default cartSlice.reducer;
