import React from "react";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PizzaBlok from "../components/PizzaBlok";
import { normalizePizza, getPizzaById } from "../api/pizzaApi";
import { LocaleProvider } from "../i18n/LocaleContext";
import cartReducer, { addItem } from "../redux/slices/cartSlice";
import FullPizza from "./FullPizza";

jest.mock("../api/pizzaApi", () => ({
  ...jest.requireActual("../api/pizzaApi"),
  getPizzaById: jest.fn(),
}));

const pizza = normalizePizza({
  _id: "pizza-1",
  name: "Pizza",
  variants: [
    { size: 26, type: "thin", price: 395 },
    { size: 30, type: "thin", price: 474 },
    { size: 40, type: "thin", price: 573 },
  ],
});

const renderPizza = (details) => {
  const store = configureStore({ reducer: { cart: cartReducer } });
  render(
    <Provider store={store}>
      <LocaleProvider>
        <MemoryRouter initialEntries={[details ? "/pizza/pizza-1" : "/"]}>
          <Routes>
            <Route path="/" element={<PizzaBlok {...pizza} />} />
            <Route path="/pizza/:id" element={<FullPizza />} />
          </Routes>
        </MemoryRouter>
      </LocaleProvider>
    </Provider>
  );
  return store;
};

beforeEach(() => {
  window.localStorage.setItem("react-pizza-language", "az");
  getPizzaById.mockResolvedValue(pizza);
});

test.each([false, true])("size selection uses backend prices (details: %s)", async (details) => {
  const store = renderPizza(details);
  expect(await screen.findByText("395 ₼")).toBeTruthy();
  await userEvent.click(screen.getByText("30 sm"));
  expect(screen.getByText("474 ₼")).toBeTruthy();
  await userEvent.click(screen.getByText("40 sm"));
  expect(screen.getByText("573 ₼")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: /Əlavə et/ }));
  expect(store.getState().cart.items[0]).toMatchObject({ size: 40, price: 573 });
});

test("adding an existing variant refreshes its saved price", async () => {
  const store = renderPizza(false);
  store.dispatch(addItem({ id: pizza.id, title: pizza.title, size: 30, type: 0, price: 395 }));
  await userEvent.click(screen.getByText("30 sm"));
  await userEvent.click(screen.getByRole("button", { name: /Əlavə et/ }));
  expect(store.getState().cart.items[0]).toMatchObject({ size: 30, price: 474, count: 2 });
  expect(store.getState().cart.totalPrice).toBe(948);
});
