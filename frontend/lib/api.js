import axios from "axios";

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1",
  headers: {
    Accept: "application/json",
  },
  timeout: 60000,
});

let isRefreshing = false;
let refreshSubscribers = [];

function onTokenRefreshed(newToken) {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
}

function clearAuthStorage() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("resumind_token");
    localStorage.removeItem("resumind_refresh_token");
    localStorage.removeItem("resumind_user");
  }
}

API.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("resumind_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response &&
      error.response.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/register") &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      const refreshToken =
        typeof window !== "undefined"
          ? localStorage.getItem("resumind_refresh_token")
          : null;

      if (refreshToken) {
        if (isRefreshing) {
          return new Promise((resolve) => {
            refreshSubscribers.push((newToken) => {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve(API(originalRequest));
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
          const res = await axios.post(`${base}/auth/refresh`, {
            refresh_token: refreshToken,
          });
          const newAccess = res.data.access_token;
          const newRefresh = res.data.refresh_token || refreshToken;

          localStorage.setItem("resumind_token", newAccess);
          localStorage.setItem("resumind_refresh_token", newRefresh);
          if (res.data.user) {
            localStorage.setItem("resumind_user", JSON.stringify(res.data.user));
          }

          isRefreshing = false;
          onTokenRefreshed(newAccess);
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return API(originalRequest);
        } catch (refreshErr) {
          isRefreshing = false;
          refreshSubscribers = [];
          clearAuthStorage();
          if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("auth:logout"));
          }
          return Promise.reject(refreshErr);
        }
      }

      clearAuthStorage();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth:logout"));
      }
    }

    return Promise.reject(error);
  }
);

export default API;
