"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import API from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("resumind_token");
      localStorage.removeItem("resumind_refresh_token");
      localStorage.removeItem("resumind_user");
    }
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem("resumind_token");
        const storedUser = localStorage.getItem("resumind_user");

        if (storedToken) {
          setToken(storedToken);
          if (storedUser) {
            try {
              setUser(JSON.parse(storedUser));
            } catch (e) {
              // Ignore parse error
            }
          }

          try {
            const res = await API.get("/auth/me");
            setUser(res.data);
            localStorage.setItem("resumind_user", JSON.stringify(res.data));
          } catch (err) {
            clearSession();
          }
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    const handleGlobalLogout = () => {
      clearSession();
      toast.error("Session expired. Please sign in again.");
    };

    const handleStorageSync = (e) => {
      if (e.key === "resumind_token" && !e.newValue) {
        setToken(null);
        setUser(null);
      }
    };

    const handlePopState = () => {
      if (!localStorage.getItem("resumind_token")) {
        setToken(null);
        setUser(null);
      }
    };

    window.addEventListener("auth:logout", handleGlobalLogout);
    window.addEventListener("storage", handleStorageSync);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("auth:logout", handleGlobalLogout);
      window.removeEventListener("storage", handleStorageSync);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [clearSession]);

  const _persistSession = (data) => {
    localStorage.setItem("resumind_token", data.access_token);
    if (data.refresh_token) {
      localStorage.setItem("resumind_refresh_token", data.refresh_token);
    }
    setToken(data.access_token);
    if (data.user) {
      localStorage.setItem("resumind_user", JSON.stringify(data.user));
      setUser(data.user);
    }
  };

  const login = async (email, password, expectedRole = null) => {
    try {
      const payload = { email, password };
      if (expectedRole) payload.expected_role = expectedRole;
      const res = await API.post("/auth/login", payload);
      const data = res.data;

      _persistSession(data);
      if (!data.user) {
        const meRes = await API.get("/auth/me", {
          headers: { Authorization: `Bearer ${data.access_token}` },
        });
        localStorage.setItem("resumind_user", JSON.stringify(meRes.data));
        setUser(meRes.data);
      }

      toast.success("Welcome back! Signed in successfully.");
      return { success: true, user: data.user };
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Invalid credentials. Please try again.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const register = async ({
    fullName,
    email,
    password,
    confirmPassword,
    role,
    companyName = "",
    designation = "",
  }) => {
    try {
      const res = await API.post("/auth/register", {
        full_name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
        role,
        company_name: companyName || undefined,
        designation: designation || undefined,
      });
      const data = res.data;
      _persistSession(data);

      toast.success("Account created successfully! Welcome to ResuMind AI.");
      return { success: true, user: data.user };
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Registration failed. Please check your inputs.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const updateProfile = async (updates) => {
    try {
      const res = await API.patch("/auth/me", updates);
      setUser(res.data);
      localStorage.setItem("resumind_user", JSON.stringify(res.data));
      toast.success("Profile updated successfully.");
      return { success: true, user: res.data };
    } catch (err) {
      const msg = err?.response?.data?.detail || "Failed to update profile.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    clearSession();
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/");
    }
    toast.info("You have been securely signed out.");
  };

  const roleNorm = (user?.role || "").toLowerCase();
  const isRecruiter = roleNorm === "recruiter";
  const isJobSeeker = roleNorm === "job_seeker" || roleNorm === "candidate";

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        isRecruiter,
        isJobSeeker,
        isCandidate: isJobSeeker,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
