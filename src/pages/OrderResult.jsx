import React, { useEffect } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Check, X } from "react-feather";
import { toast } from "react-toastify";
import { useLocale } from "../i18n/LocaleContext";
import { useAuth } from "../auth/AuthContext";

const OrderResult = () => {
  const { orderId } = useParams();
  const { state } = useLocation();
  const { t } = useLocale();
  const { user, loading } = useAuth();
  const order = state?.order;
  const validOrder = order && state.ownerId === user?.id &&
    order._id === orderId && ["paid", "failed"].includes(order.status);

  useEffect(() => {
    if (loading || !user) return;
    if (!validOrder) {
      toast.error(t.orderUnavailable, { toastId: `result-unavailable-${orderId}`, autoClose: false });
    } else if (order.status === "paid") {
      toast.success(t.paymentSucceeded, { toastId: `order-paid-${orderId}` });
    } else {
      toast.error(t.paymentFailed, { toastId: `order-failed-${orderId}`, autoClose: false });
    }
  }, [orderId, order?.status, validOrder, t.orderUnavailable, t.paymentSucceeded, t.paymentFailed, user, loading]);

  if (loading) return <p>{t.loading}</p>;
  if (!user) return <Navigate to="/register" replace />;
  if (!validOrder) {
    return <div><Link to="/cart" className="button">{t.cart}</Link></div>;
  }

  const isPaid = order.status === "paid";

  return (
    <section className="order-result">
      <div className={`order-result__icon${isPaid ? "" : " order-result__icon--failed"}`} aria-hidden="true">
        {isPaid ? <Check size={32} /> : <X size={32} />}
      </div>
      <h2>{t.orderDetails}</h2>
      <dl className="order-result__summary">
        <div className="order-result__row">
          <dt>{t.orderNumber}</dt>
          <dd className="order-result__id">{order._id}</dd>
        </div>
        <div className="order-result__row order-result__row--total">
          <dt>{t.orderTotal}</dt>
          <dd>{order.total} {t.currency}</dd>
        </div>
      </dl>
      <Link className="button order-result__button" to={isPaid ? "/" : "/cart"}>
        <ArrowLeft size={18} aria-hidden="true" />
        <span>{isPaid ? t.backToMenu : t.cart}</span>
      </Link>
    </section>
  );
};

export default OrderResult;
