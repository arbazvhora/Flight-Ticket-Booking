import axios from "axios";

const url = axios.create({
  baseURL: "http://localhost:8100/api",
  headers: {
    "Content-Type": "application/json",
  },
});

url.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");

    console.log("📡 Axios Request:", {
      url: config.url,
      method: config.method,
      hasToken: !!token,
      token: token ? `${token.substring(0, 20)}...` : "none",
    });

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn("⚠️ No auth token found in localStorage!");
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

url.interceptors.response.use(
  (response) => {
    console.log("✅ Response received:", response.status);
    return response;
  },
  (error) => {
    console.error("❌ Request failed:", {
      status: error.response?.status,
      message: error.response?.data?.msg || error.message,
      url: error.config?.url,
    });

    if (error.response?.status === 401) {
      console.log("🔒 401 Unauthorized - Clearing auth and redirecting");
      localStorage.removeItem("authToken");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userFullName");
      localStorage.removeItem("userRole");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default url;
