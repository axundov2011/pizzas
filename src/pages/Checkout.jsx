import React, { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createOrder } from "../api/orderApi";
import { useLocale } from "../i18n/LocaleContext";
import { useAuth } from "../auth/AuthContext";

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice } = useSelector((state) => state.cart);
  const { t } = useLocale();
  const { user, setUser, loading: authLoading, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting.current || !items.length) return;
    submitting.current = true;
    setLoading(true);
    try {
      const { order, payment } = await createOrder(items);
      navigate(`/payment/${order._id}`, {
        state: { order, token: payment.token, items, ownerId: user.id },
        replace: true,
      });
    } catch (err) {
      if (err.code === "AUTH_REQUIRED") {
        logout();
        navigate("/register", { replace: true });
      } else if (err.code === "CARD_REQUIRED") {
        setUser((currentUser) => currentUser && { ...currentUser, hasCard: false, card: null });
        navigate("/card", { replace: true });
      } else {
        toast.error(err.message, { autoClose: false });
      }
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  if (authLoading) return <p>{t.loading}</p>;
  if (!user) return <Navigate to="/register" replace />;
  if (!user.hasCard) return <Navigate to="/card" replace />;

  return (
    <div className="checkout">
      <h2>{t.checkoutTitle}</h2>
      <p>{t.demoPaymentNotice}</p>
      <p>{t.orderTotal} <b>{totalPrice} {t.currency}</b></p>
      {!items.length && <p>{t.emptyCart}</p>}
      <form onSubmit={handleSubmit}>
        <button type="submit" className="button" disabled={loading || !items.length}>
          {loading ? t.orderSubmitting : t.confirmOrder}
        </button>
      </form>
      <Link to="/cart">{t.goBack}</Link>
    </div>
  );
};

export default Checkout;
