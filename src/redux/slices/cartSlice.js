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
        if (Number.isFinite(action.payload.price)) {
          findItem.price = action.payload.price;
        }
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

    removeOrderedItems(state, action) {
      action.payload.forEach((orderedItem) => {
        const item = state.items.find((entry) => isSameVariant(entry, orderedItem));
        if (item) item.count -= orderedItem.count;
      });
      state.items = state.items.filter((item) => item.count > 0);
      updateCartTotals(state);
    },

    clearItems(state) {
      state.items = [];
      state.totalPrice = 0;
      state.totalCount = 0;
    },
  },
});

export const { addItem, removeItem, removeOrderedItems, clearItems, minusItem } = cartSlice.actions;
export default cartSlice.reducer;
