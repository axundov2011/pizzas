import React, { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { login, register } from "../api/authApi";
import { useAuth } from "../auth/AuthContext";
import { useLocale } from "../i18n/LocaleContext";

const AuthPage = ({ loginMode = false }) => {
  const { t } = useLocale();
  const { authenticate, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const onSubmit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    try {
      const result = loginMode
        ? await login({ email: form.email.trim(), password: form.password })
        : await register({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim() });
      authenticate(result);
      navigate(result.user.hasCard ? (location.state?.from === "home" ? "/" : "/checkout") : "/card", { replace: true });
    } catch (error) {
      toast.error(error.message, { autoClose: false });
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  if (authLoading) return <p>{t.loading}</p>;

  return (
    <div className="account-form">
      <h2>{loginMode ? t.login : t.register}</h2>
      <form onSubmit={onSubmit}>
        {!loginMode && <>
          <label>{t.firstName}<input name="firstName" value={form.firstName} onChange={onChange} autoComplete="given-name" minLength={2} maxLength={50} required /></label>
          <label>{t.lastName}<input name="lastName" value={form.lastName} onChange={onChange} autoComplete="family-name" minLength={2} maxLength={50} required /></label>
        </>}
        <label>{t.email}<input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" maxLength={254} required /></label>
        {!loginMode && <label>{t.phone}<input name="phone" type="tel" value={form.phone} onChange={onChange} autoComplete="tel" required /></label>}
        <label>{t.password}<input name="password" type="password" value={form.password} onChange={onChange} autoComplete={loginMode ? "current-password" : "new-password"} minLength={8} maxLength={72} required /></label>
        <button className="button" type="submit" disabled={loading}>{loading ? t.orderSubmitting : loginMode ? t.login : t.register}</button>
      </form>
      <p>{loginMode ? t.noAccount : t.haveAccount}{" "}
        <Link to={loginMode ? "/register" : "/login"} state={location.state}>{loginMode ? t.register : t.login}</Link>
      </p>
    </div>
  );
};

export default AuthPage;
