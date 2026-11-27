import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { payOrder } from "../api/orderApi";
import { useLocale } from "../i18n/LocaleContext";
import { removeOrderedItems } from "../redux/slices/cartSlice";
import { useAuth } from "../auth/AuthContext";

const FakePayment = () => {
  const { orderId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useLocale();
  const { user, loading: authLoading, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);
  const order = state?.order;
  const validOrder = order && order._id === orderId &&
    state.ownerId === user?.id && order.status === "pending_payment" &&
    state.token && Array.isArray(state.items);

  useEffect(() => {
    if (!authLoading && user && !validOrder) {
      toast.error(t.orderUnavailable, { toastId: `payment-unavailable-${orderId}`, autoClose: false });
    }
  }, [orderId, t.orderUnavailable, validOrder, authLoading, user]);

  const pay = async (result) => {
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    try {
      const updatedOrder = await payOrder(orderId, state.token, result);
      if (updatedOrder.status === "paid") {
        dispatch(removeOrderedItems(state.items));
      }
      navigate(`/order-success/${orderId}`, {
        state: { order: updatedOrder, ownerId: user.id },
        replace: true,
      });
    } catch (err) {
      if (err.code === "AUTH_REQUIRED") {
        logout();
        navigate("/register", { replace: true });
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
  if (!validOrder) {
    return <div><Link to="/cart">{t.cart}</Link></div>;
  }

  return (
    <div className="checkout">
      <h2>{t.demoPaymentTitle}</h2>
      <p>{t.demoPaymentNotice}</p>
      <p>{t.orderTotal} <b>{order.total} {t.currency}</b></p>
      <button type="button" className="button" disabled={loading} onClick={() => pay("success")}>
        {t.paymentSuccessButton}
      </button>{" "}
      <button type="button" className="button button--outline" disabled={loading} onClick={() => pay("fail")}>
        {t.paymentFailButton}
      </button>
    </div>
  );
};

export default FakePayment;
