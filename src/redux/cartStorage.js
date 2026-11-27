const CART_STORAGE_KEY = "react-pizza-cart";

const isValidItem = (item) =>
  item &&
  (typeof item.id === "string" || typeof item.id === "number") &&
  typeof item.title === "string" &&
  (item.imageUrl === undefined || typeof item.imageUrl === "string") &&
  Number.isFinite(item.price) && item.price >= 0 &&
  Number.isFinite(item.size) && item.size > 0 &&
  [0, 1, "thin", "traditional"].includes(item.type) &&
  Number.isSafeInteger(item.count) && item.count > 0;

export const loadCart = () => {
  try {
    const saved = window.localStorage.getItem(CART_STORAGE_KEY);
    if (saved === null) return undefined;

    const items = JSON.parse(saved);
    if (!Array.isArray(items) || !items.every(isValidItem)) {
      throw new Error("Invalid saved cart data");
    }

    return {
      items,
      totalCount: items.reduce((sum, item) => sum + item.count, 0),
      totalPrice: items.reduce((sum, item) => sum + item.price * item.count, 0),
    };
  } catch (error) {
    console.error("Could not restore the cart from localStorage:", error);
    return undefined;
  }
};

export const saveCart = (items) => {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Could not save the cart to localStorage:", error);
  }
};
