import React from "react";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { AuthProvider } from "../auth/AuthContext";
import { LocaleProvider } from "../i18n/LocaleContext";
import * as authApi from "../api/authApi";
import { createOrder } from "../api/orderApi";
import axiosService from "../api/axiosService";
import cartReducer, { addItem } from "../redux/slices/cartSlice";
import Checkout from "./Checkout";
import AuthPage from "./AuthPage";
import CardPage from "./CardPage";

jest.mock("../api/authApi", () => ({
  register: jest.fn(), login: jest.fn(), getCurrentUser: jest.fn(), saveCard: jest.fn(),
}));
jest.mock("../api/orderApi", () => ({ createOrder: jest.fn() }));

const user = { id: "user-1", firstName: "Test", hasCard: false };

const renderCheckout = () => {
  const store = configureStore({ reducer: { cart: cartReducer } });
  store.dispatch(addItem({ id: "pizza", title: "Pizza", price: 395, size: 26, type: 0 }));
  render(
    <Provider store={store}><LocaleProvider><ToastContainer /><AuthProvider>
      <MemoryRouter initialEntries={["/checkout"]}><Routes>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/login" element={<AuthPage loginMode />} />
        <Route path="/card" element={<CardPage />} />
        <Route path="/payment/:id" element={<p>Payment page</p>} />
      </Routes></MemoryRouter>
    </AuthProvider></LocaleProvider></Provider>
  );
  return store;
};

beforeEach(() => {
  sessionStorage.clear();
  localStorage.setItem("react-pizza-language", "az");
});

afterEach(() => {
  delete axiosService.defaults.headers.common.Authorization;
  toast.dismiss();
  jest.resetAllMocks();
});

test("registers before checkout, accepts a demo card, then submits the order", async () => {
  authApi.register.mockResolvedValue({ token: "jwt", user });
  authApi.saveCard.mockResolvedValue({ ...user, hasCard: true });
  createOrder.mockResolvedValue({ order: { _id: "order", status: "pending_payment" }, payment: { token: "payment-token" } });
  const store = renderCheckout();
  await screen.findByRole("heading", { name: "Qeydiyyat" });
  userEvent.type(screen.getByLabelText("Ad"), "Test");
  userEvent.type(screen.getByLabelText("Soyad"), "User");
  userEvent.type(screen.getByLabelText("E-poçt"), "test@example.com");
  userEvent.type(screen.getByLabelText("Telefon"), "+994501234567");
  userEvent.type(screen.getByLabelText("Parol (8–72 simvol)"), "password123");
  userEvent.click(screen.getByRole("button", { name: "Qeydiyyat" }));

  await screen.findByRole("heading", { name: "Demo kart əlavə et" });
  expect(sessionStorage.getItem("react-pizza-auth-token")).toBe("jwt");
  expect(axiosService.defaults.headers.common.Authorization).toBe("Bearer jwt");
  expect(store.getState().cart.items).toHaveLength(1);
  userEvent.type(screen.getByLabelText("Kart nömrəsi"), "4242424242424242");
  userEvent.type(screen.getByLabelText("Kart sahibinin adı"), "Test User");
  userEvent.type(screen.getByLabelText("Bitmə tarixi"), "12/40");
  userEvent.type(screen.getByLabelText("CVV"), "123");
  userEvent.click(screen.getByRole("button", { name: "Demo kartı əlavə et" }));

  await screen.findByRole("heading", { name: "Sifarişi tamamla" });
  expect(authApi.saveCard).toHaveBeenCalledWith({ cardNumber: "4242424242424242", holderName: "Test User", expiry: "12/40", cvv: "123" });
  expect(sessionStorage.getItem("react-pizza-auth-token")).toBe("jwt");
  userEvent.click(screen.getByRole("button", { name: "Sifarişi təsdiqlə" }));
  await screen.findByText("Payment page");
  expect(createOrder).toHaveBeenCalled();
});

test("restores a signed-in user and redirects CARD_REQUIRED to card entry", async () => {
  sessionStorage.setItem("react-pizza-auth-token", "jwt");
  authApi.getCurrentUser.mockResolvedValue({ ...user, hasCard: true });
  createOrder.mockRejectedValue(Object.assign(new Error("Card required"), { code: "CARD_REQUIRED" }));
  renderCheckout();
  await screen.findByRole("heading", { name: "Sifarişi tamamla" });
  userEvent.click(screen.getByRole("button", { name: "Sifarişi təsdiqlə" }));
  await screen.findByRole("heading", { name: "Demo kart əlavə et" });
});

test("expired authentication returns to registration and retains the cart", async () => {
  sessionStorage.setItem("react-pizza-auth-token", "jwt");
  authApi.getCurrentUser.mockResolvedValue({ ...user, hasCard: true });
  createOrder.mockRejectedValue(Object.assign(new Error("Auth required"), { code: "AUTH_REQUIRED" }));
  const store = renderCheckout();
  await screen.findByRole("heading", { name: "Sifarişi tamamla" });
  userEvent.click(screen.getByRole("button", { name: "Sifarişi təsdiqlə" }));
  await screen.findByRole("heading", { name: "Qeydiyyat" });
  expect(sessionStorage.getItem("react-pizza-auth-token")).toBeNull();
  expect(store.getState().cart.items).toHaveLength(1);
});

test("existing users can log in and resume checkout", async () => {
  authApi.login.mockResolvedValue({ token: "jwt", user: { ...user, hasCard: true } });
  renderCheckout();
  await screen.findByRole("heading", { name: "Qeydiyyat" });
  userEvent.click(screen.getByRole("link", { name: "Daxil ol" }));
  userEvent.type(screen.getByLabelText("E-poçt"), "test@example.com");
  userEvent.type(screen.getByLabelText("Parol (8–72 simvol)"), "password123");
  userEvent.click(screen.getByRole("button", { name: "Daxil ol" }));
  await screen.findByRole("heading", { name: "Sifarişi tamamla" });
  expect(authApi.login).toHaveBeenCalledWith({ email: "test@example.com", password: "password123" });
});

test("rejects non-demo card numbers without sending card details", async () => {
  sessionStorage.setItem("react-pizza-auth-token", "jwt");
  authApi.getCurrentUser.mockResolvedValue(user);
  renderCheckout();
  await screen.findByRole("heading", { name: "Demo kart əlavə et" });
  userEvent.type(screen.getByLabelText("Kart nömrəsi"), "4111111111111111");
  userEvent.type(screen.getByLabelText("Kart sahibinin adı"), "Test User");
  userEvent.type(screen.getByLabelText("Bitmə tarixi"), "12/40");
  userEvent.type(screen.getByLabelText("CVV"), "123");
  userEvent.click(screen.getByRole("button", { name: "Demo kartı əlavə et" }));
  expect((await screen.findByRole("alert")).textContent).toContain("Yalnız 4242 4242 4242 4242");
  expect(authApi.saveCard).not.toHaveBeenCalled();
});
