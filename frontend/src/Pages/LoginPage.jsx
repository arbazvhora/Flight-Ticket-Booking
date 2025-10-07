import React from "react";
import { Link, useNavigate } from "react-router-dom";
import url from "../API/axiosClient";
import "../../Styles/Login.css";
import { useState } from "react";
import { useAuth } from "../Components/Auth/AuthContext";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = "Invalid email format";

    if (!form.password) newErrors.password = "Password is required";
    else if (form.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    setError(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setMsg("");

    try {
      const res = await url.post("/auth/login", form);
      const token = res.data.token || res.data.tokenTicket;

      console.log("✅ Login successful");
      console.log("🔑 Token received:", token ? "Yes" : "No");
      console.log("👤 User data:", res.data.user);
      console.log("🎭 User role:", res.data.user?.roles);

      // Login with token and user data
      login(token, {
        email: res.data.user?.email || form.email,
        fullName: res.data.user?.full_name || res.data.user?.name || form.email,
        full_name: res.data.user?.full_name,
        mobile: res.data.user?.mobile,
        roles: res.data.user?.roles || "user",
        id: res.data.user?.id,
      });

      // Verify token was stored
      const storedToken = localStorage.getItem("authToken");
      const storedRole = localStorage.getItem("userRole");
      console.log("🔍 Verification - Token stored:", !!storedToken);
      console.log("🔍 Verification - Role stored:", storedRole);

      setForm({ email: "", password: "" });
      setMsg("Login successful!");

      // Navigate based on role
      if (res.data.user?.roles === "admin") {
        console.log("🚀 Navigating to admin dashboard");
        navigate("/admin/airports");
      } else {
        console.log("🚀 Navigating to flights");
        navigate("/flights");
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.msg ||
        err.message ||
        "Invalid email or password";

      setMsg(errorMessage);
      console.error("❌ Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Login</h2>

        {/* Error display for validation errors */}
        {error &&
          typeof error === "object" &&
          Object.keys(error).length > 0 && (
            <div className="login-message error">
              {Object.values(error).join(", ")}
            </div>
          )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="form-input"
              required
            />
            {error.email && <p className="error-text">{error.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="form-input"
              required
            />
            {error.password && <p className="error-text">{error.password}</p>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="login-footer">
          New user? <Link to="/register">Register here</Link>
        </div>

        {/* Message display for API responses */}
        {msg && (
          <div
            className={`login-message ${
              msg.includes("successful") ? "success" : "error"
            }`}
          >
            {msg}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
