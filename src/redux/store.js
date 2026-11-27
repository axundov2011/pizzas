import { configureStore } from "@reduxjs/toolkit";
import filter from "./slices/filterSlice";
import cart from "./slices/cartSlice"
import pizza from './slices/pizzaSlice'
import { loadCart, saveCart } from "./cartStorage";

export const createAppStore = () => {
  const savedCart = loadCart();
  const store = configureStore({
    reducer: {
      filter,
      cart,
      pizza,
    },
    preloadedState: savedCart ? { cart: savedCart } : undefined,
  });

  let items = store.getState().cart.items;
  store.subscribe(() => {
    const nextItems = store.getState().cart.items;
    if (items !== nextItems) {
      items = nextItems;
      saveCart(items);
    }
  });

  return store;
};

export const store = createAppStore();

