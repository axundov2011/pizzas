import cartReducer, {
  addItem,
  clearItems,
  minusItem,
  removeItem,
  removeOrderedItems,
} from "./cartSlice";

const thinSmall = {
  id: "pizza-1",
  title: "Pizza",
  price: 500,
  type: "thin",
  size: 26,
};

const traditionalLarge = {
  ...thinSmall,
  type: "traditional",
  size: 40,
};

describe("cartSlice", () => {
  it("tracks separate pizza variants and recalculates totals on changes", () => {
    let state = cartReducer(undefined, addItem(thinSmall));
    state = cartReducer(state, addItem(thinSmall));
    state = cartReducer(state, addItem(traditionalLarge));

    expect(state.items).toHaveLength(2);
    expect(state.totalCount).toBe(3);
    expect(state.totalPrice).toBe(1500);

    state = cartReducer(state, minusItem(thinSmall));
    expect(state.totalCount).toBe(2);
    expect(state.totalPrice).toBe(1000);

    state = cartReducer(state, removeItem(thinSmall));
    expect(state.items).toEqual([{ ...traditionalLarge, count: 1 }]);
    expect(state.totalCount).toBe(1);
    expect(state.totalPrice).toBe(500);
  });

  it("does not decrement a variant below one and resets totals when cleared", () => {
    let state = cartReducer(undefined, addItem(thinSmall));
    state = cartReducer(state, minusItem(thinSmall));

    expect(state.items).toEqual([{ ...thinSmall, count: 1 }]);
    expect(state.totalPrice).toBe(500);

    state = cartReducer(state, clearItems());
    expect(state.items).toEqual([]);
    expect(state.totalCount).toBe(0);
    expect(state.totalPrice).toBe(0);
  });

  it("removes only the ordered quantities, preserving later cart additions", () => {
    let state = cartReducer(undefined, addItem(thinSmall));
    const ordered = state.items.map((item) => ({ ...item }));
    state = cartReducer(state, addItem(thinSmall));
    state = cartReducer(state, addItem(traditionalLarge));
    state = cartReducer(state, removeOrderedItems(ordered));

    expect(state.items).toHaveLength(2);
    expect(state.items[0].count).toBe(1);
    expect(state.totalPrice).toBe(1000);
    expect(state.totalCount).toBe(2);
  });
});
