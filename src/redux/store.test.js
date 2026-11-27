import { createAppStore } from "./store";
import { addItem, clearItems, minusItem, removeItem, removeOrderedItems } from "./slices/cartSlice";

const item = {
  id: "pizza-id",
  title: "Pizza",
  imageUrl: "pizza.jpg",
  price: 395,
  size: 26,
  type: 0,
};

beforeEach(() => localStorage.clear());

test("restores cart variants and recalculates totals after a reload", () => {
  const store = createAppStore();
  store.dispatch(addItem(item));
  store.dispatch(addItem(item));
  store.dispatch(addItem({ ...item, size: 30, price: 500 }));

  const reloaded = createAppStore();
  expect(reloaded.getState().cart).toEqual({
    items: [{ ...item, count: 2 }, { ...item, size: 30, price: 500, count: 1 }],
    totalCount: 3,
    totalPrice: 1290,
  });

  reloaded.dispatch(minusItem(item));
  reloaded.dispatch(removeItem({ ...item, size: 30 }));
  expect(createAppStore().getState().cart).toEqual({
    items: [{ ...item, count: 1 }],
    totalCount: 1,
    totalPrice: 395,
  });

  reloaded.dispatch(clearItems());
  expect(createAppStore().getState().cart.items).toEqual([]);
});

test("persists successful order removal", () => {
  const store = createAppStore();
  store.dispatch(addItem(item));
  store.dispatch(removeOrderedItems([{ ...item, count: 1 }]));
  expect(createAppStore().getState().cart.items).toEqual([]);
});

test("reports invalid stored data and starts with an empty cart", () => {
  localStorage.setItem("react-pizza-cart", "{broken");
  const error = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    expect(createAppStore().getState().cart.items).toEqual([]);
    expect(error).toHaveBeenCalled();
  } finally {
    error.mockRestore();
  }
});

test("reports storage write errors without breaking the cart", () => {
  const store = createAppStore();
  const error = jest.spyOn(console, "error").mockImplementation(() => {});
  const setItem = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Storage unavailable");
  });
  try {
    store.dispatch(addItem(item));
    expect(store.getState().cart.totalCount).toBe(1);
    expect(error).toHaveBeenCalled();
  } finally {
    setItem.mockRestore();
    error.mockRestore();
  }
});
