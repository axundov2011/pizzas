import React, { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { saveCard } from "../api/authApi";
import { useAuth } from "../auth/AuthContext";
import { useLocale } from "../i18n/LocaleContext";

const CardPage = () => {
  const { user, setUser, logout, loading: authLoading } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();
  const [form, setForm] = useState({ cardNumber: "", holderName: "", expiry: "", cvv: "" });
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const onSubmit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    if (form.cardNumber.replace(/[\s-]/g, "") !== "4242424242424242") {
      toast.error(t.testCardOnly, { autoClose: false });
      return;
    }
    submitting.current = true;
    setLoading(true);
    try {
      const updatedUser = await saveCard(form);
      if (!updatedUser?.hasCard) throw new Error("Invalid card response from server.");
      setForm({ cardNumber: "", holderName: "", expiry: "", cvv: "" });
      setUser(updatedUser);
      navigate("/checkout", { replace: true });
    } catch (error) {
      if (error.code === "AUTH_REQUIRED") {
        logout();
        navigate("/register", { replace: true });
      } else {
        toast.error(error.message, { autoClose: false });
      }
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  if (authLoading) return <p>{t.loading}</p>;
  if (!user) return <Navigate to="/register" replace />;
  if (user.hasCard) return <Navigate to="/checkout" replace />;

  return (
    <div className="account-form">
      <h2>{t.cardTitle}</h2>
      <p className="account-form__notice">{t.testCardNotice}</p>
      <form onSubmit={onSubmit} autoComplete="off">
        <label>{t.cardNumber}<input name="cardNumber" value={form.cardNumber} onChange={onChange} placeholder="4242 4242 4242 4242" inputMode="numeric" maxLength={19} required /></label>
        <label>{t.cardHolder}<input name="holderName" value={form.holderName} onChange={onChange} maxLength={60} required /></label>
        <div className="account-form__row">
          <label>{t.cardExpiry}<input name="expiry" value={form.expiry} onChange={onChange} placeholder="MM/YY" pattern="(0[1-9]|1[0-2])/[0-9]{2}" inputMode="numeric" maxLength={5} required /></label>
          <label>CVV<input name="cvv" type="password" value={form.cvv} onChange={onChange} inputMode="numeric" pattern="[0-9]{3}" maxLength={3} autoComplete="off" required /></label>
        </div>
        <button className="button" type="submit" disabled={loading}>{loading ? t.orderSubmitting : t.saveCard}</button>
      </form>
      <Link to="/cart">{t.goBack}</Link>
    </div>
  );
};

export default CardPage;
