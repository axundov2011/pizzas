import React from "react";
import "./scss/app.scss";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

import Home from "./pages/Home";
import Cart from "./pages/Cart";
import FullPizza from "./pages/FullPizza";
import NotFound from "./pages/NotFound";
import Checkout from "./pages/Checkout";
import FakePayment from "./pages/FakePayment";
import OrderResult from "./pages/OrderResult";
import AuthPage from "./pages/AuthPage";
import CardPage from "./pages/CardPage";

//Routes
import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";

//Redux-toolkit

const App = () => {
  return (
    <div>
      <ToastContainer position="top-right" />
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route path="" element={<Home />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="register" element={<AuthPage />} />
          <Route path="login" element={<AuthPage loginMode />} />
          <Route path="card" element={<CardPage />} />
          <Route path="payment/:orderId" element={<FakePayment />} />
          <Route path="order-success/:orderId" element={<OrderResult />} />
          <Route path="pizza/:id" element={<FullPizza />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </div>
  );
};

export default App;
