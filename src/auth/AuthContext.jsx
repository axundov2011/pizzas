import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import axiosService from "../api/axiosService";
import { getCurrentUser } from "../api/authApi";

const AuthContext = createContext(null);
const tokenKey = "react-pizza-auth-token";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    delete axiosService.defaults.headers.common.Authorization;
    try {
      sessionStorage.removeItem(tokenKey);
    } catch (error) {
      toast.error("Session storage is unavailable.", { autoClose: false });
    }
    setUser(null);
  }, []);

  const authenticate = useCallback(({ token, user: nextUser }) => {
    if (!token || !nextUser?.id) throw new Error("Invalid authentication response.");
    sessionStorage.setItem(tokenKey, token);
    axiosService.defaults.headers.common.Authorization = `Bearer ${token}`;
    setUser(nextUser);
  }, []);

  useEffect(() => {
    let active = true;
    const restore = async () => {
      try {
        const token = sessionStorage.getItem(tokenKey);
        if (token) {
          axiosService.defaults.headers.common.Authorization = `Bearer ${token}`;
          const currentUser = await getCurrentUser();
          if (active) setUser(currentUser);
        }
      } catch (error) {
        if (active) {
          if (error.code === "AUTH_REQUIRED") logout();
          else {
            delete axiosService.defaults.headers.common.Authorization;
            toast.error(error.message, { autoClose: false });
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    restore();
    return () => { active = false; };
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, authenticate, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
