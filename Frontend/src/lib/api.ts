import axios from "axios";
import store from "@/redux/store";
import { setAccessToken, logout } from "@/redux/authSlice";

const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true, // IMPORTANT: send refresh cookie
});

// ⭐ Send access token in headers automatically
api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// =============================
// ⭐ AUTO REFRESH TOKEN SYSTEM
// =============================
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });

  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // If access token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // 🔥 Call backend refresh endpoint (cookie contains refresh token)
        const res = await axios.get("/api/v1/auth/refresh", {
          withCredentials: true,
        });

        const newToken = res.data.accessToken;

        // Save token again
        store.dispatch(setAccessToken(newToken));
        localStorage.setItem("accessToken", newToken);

        processQueue(null, newToken);
        isRefreshing = false;

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        isRefreshing = false;

        // logout user fully
        store.dispatch(logout());
        localStorage.removeItem("accessToken");

        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
