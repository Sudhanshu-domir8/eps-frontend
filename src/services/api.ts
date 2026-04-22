import axios from "axios";

const API = axios.create({
  // In dev, Vite proxies `/api/*` to `VITE_API_BASE` (see `vite.config.ts`).
  // In prod, set `VITE_API_BASE` to your backend origin (or leave empty if same-origin).
  baseURL:
    import.meta.env.VITE_API_BASE || "http://192.168.1.35:8083",
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// 🔥 REQUEST INTERCEPTOR
API.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    const debug =
      (import.meta as any)?.env?.DEV && localStorage.getItem("DEBUG_API") === "1";
    if (token) {
      // axios can omit headers object depending on how request is created
      config.headers = config.headers || {};
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    if (debug) {
      // eslint-disable-next-line no-console
      console.log("[API] →", {
        method: config.method,
        baseURL: config.baseURL,
        url: config.url,
        hasToken: Boolean(token),
      });
    }
  } catch (e) {}

  return config;
});

// 🔥 RESPONSE INTERCEPTOR
API.interceptors.response.use(
  (res) => {
    try {
      const debug =
        (import.meta as any)?.env?.DEV && localStorage.getItem("DEBUG_API") === "1";
      if (debug) {
        // eslint-disable-next-line no-console
        console.log("[API] ←", {
          url: res.config?.url,
          status: res.status,
          data: res.data,
        });
      }
    } catch {}
    return res;
  },
  (err) => {
    try {
      const debug =
        (import.meta as any)?.env?.DEV && localStorage.getItem("DEBUG_API") === "1";
      if (debug) {
        // eslint-disable-next-line no-console
        console.error("[API] ✖", {
          url: err?.config?.url,
          status: err?.response?.status,
          data: err?.response?.data,
          message: err?.message,
        });
      }
    } catch {}
    if (err?.response?.status === 401) {
      // Avoid hard reloads. Let AuthContext clear state + navigate.
      window.dispatchEvent(new Event("auth:logout"));
    }

    return Promise.reject(err);
  }
);

export default API;