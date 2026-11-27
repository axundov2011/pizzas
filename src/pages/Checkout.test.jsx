import React from "react";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { LocaleProvider } from "../i18n/LocaleContext";
import cartReducer, { addItem } from "../redux/slices/cartSlice";
import { createOrder, payOrder } from "../api/orderApi";
import Cart from "./Cart";
import Checkout from "./Checkout";
import FakePayment from "./FakePayment";
import OrderResult from "./OrderResult";
import { useAuth } from "../auth/AuthContext";

jest.mock("../auth/AuthContext", () => ({ useAuth: jest.fn() }));

jest.mock("../api/orderApi", () => ({
  createOrder: jest.fn(),
  payOrder: jest.fn(),
}));

const item = { id: "pizza-id", title: "Pizza", price: 395, size: 26, type: 0 };

const renderFlow = () => {
  const store = configureStore({ reducer: { cart: cartReducer } });
  store.dispatch(addItem(item));
  render(
    <Provider store={store}>
      <LocaleProvider>
        <ToastContainer />
        <MemoryRouter initialEntries={["/cart"]}>
          <Routes>
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/payment/:orderId" element={<FakePayment />} />
            <Route path="/order-success/:orderId" element={<OrderResult />} />
          </Routes>
        </MemoryRouter>
      </LocaleProvider>
    </Provider>
  );
  return store;
};

beforeEach(() => {
  useAuth.mockReturnValue({ user: { id: "user", hasCard: true }, loading: false, logout: jest.fn() });
  window.localStorage.setItem("react-pizza-language", "az");
  createOrder.mockResolvedValue({
    order: { _id: "order-id", status: "pending_payment", total: 395 },
    payment: { token: "secret-token" },
  });
});

afterEach(() => {
  toast.dismiss();
  jest.resetAllMocks();
});

test("cart checkout submits an order and completes a demo payment", async () => {
  const store = renderFlow();
  const user = userEvent;
  payOrder.mockResolvedValue({ _id: "order-id", status: "paid", total: 395 });

  await user.click(screen.getByRole("link", { name: "İndi ödə" }));
  await user.click(screen.getByRole("button", { name: "Sifarişi təsdiqlə" }));
  expect(createOrder).toHaveBeenCalledWith([expect.objectContaining({ ...item, count: 1 })]);
  expect(await screen.findByText("Demo ödəniş")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Ödənişi uğurlu et" }));

  const notification = await screen.findByRole("alert");
  expect(notification.textContent).toContain("Ödəniş uğurlu oldu. Sifarişiniz qəbul edildi!");
  expect(notification.closest(".Toastify__toast--success")).not.toBeNull();
  const menuLink = screen.getByRole("link", { name: "Menyuya qayıt" });
  expect(menuLink.getAttribute("href")).toBe("/");
  expect(menuLink.classList.contains("button")).toBe(true);
  expect(payOrder).toHaveBeenCalledWith("order-id", "secret-token", "success");
  expect(store.getState().cart.items).toHaveLength(0);
});

test("failed payment keeps the cart and displays the actual result", async () => {
  const store = renderFlow();
  const user = userEvent;
  payOrder.mockResolvedValue({ _id: "order-id", status: "failed", total: 395 });
  await user.click(screen.getByRole("link", { name: "İndi ödə" }));
  await user.click(screen.getByRole("button", { name: "Sifarişi təsdiqlə" }));
  await user.click(await screen.findByRole("button", { name: "Ödənişi uğursuz et" }));
  const notification = await screen.findByRole("alert");
  expect(notification.textContent).toContain("Ödəniş uğursuz oldu. Yenidən cəhd edin.");
  expect(notification.closest(".Toastify__toast--error")).not.toBeNull();
  expect(screen.getByRole("link", { name: "Səbət" }).getAttribute("href")).toBe("/cart");
  expect(store.getState().cart.items).toHaveLength(1);
});

test("payment errors do not claim success or clear the cart", async () => {
  const store = renderFlow();
  const user = userEvent;
  payOrder.mockRejectedValue(new Error("Backend error"));
  await user.click(screen.getByRole("link", { name: "İndi ödə" }));
  await user.click(screen.getByRole("button", { name: "Sifarişi təsdiqlə" }));
  await user.click(await screen.findByRole("button", { name: "Ödənişi uğurlu et" }));
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Backend error"));
  expect(store.getState().cart.items).toHaveLength(1);
});

test("order creation errors remain on checkout with the cart intact", async () => {
  const store = renderFlow();
  createOrder.mockRejectedValue(new Error("Order failed"));
  await userEvent.click(screen.getByRole("link", { name: "İndi ödə" }));
  await userEvent.click(screen.getByRole("button", { name: "Sifarişi təsdiqlə" }));
  expect((await screen.findByRole("alert")).textContent).toContain("Order failed");
  expect(store.getState().cart.items).toHaveLength(1);
});
