import React from "react";
import { Link, useNavigate } from "react-router-dom";
import url from "../API/axiosClient";
import "../../Styles/Register.css";
import { useState } from "react";

const RegisterPage = () => {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    mobile: "",
    //roles: "user",
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // Clear error for this field as user types
    setError((prev) => ({ ...prev, [name]: "" }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const validateField = (name, value) => {
    let fieldError = "";

    if (name === "full_name") {
      if (!value.trim()) fieldError = "Full name is required";
      else if (value.trim().length < 3 || value.trim().length > 30)
        fieldError = "Full name must be 3-30 characters";
    } else if (name === "email") {
      if (!value.trim()) fieldError = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(value)) fieldError = "Invalid email format";
    } else if (name === "password") {
      if (!value) fieldError = "Password is required";
      else if (!/^[a-zA-Z0-9]{3,30}$/.test(value))
        fieldError = "Password must be 3-30 alphanumeric characters";
    } else if (name === "mobile") {
      if (!value.trim()) fieldError = "Mobile number is required";
      else if (!/^\d{10}$/.test(value)) fieldError = "Mobile must be 10 digits";
    }

    setError((prev) => ({ ...prev, [name]: fieldError }));
  };

  const validateForm = () => {
    const newErrors = {};

    validateField("full_name", form.full_name);
    validateField("email", form.email);
    validateField("password", form.password);
    validateField("mobile", form.mobile);

    // Collect all errors from state (after individual validations)
    Object.keys(form).forEach((key) => {
      if (error[key]) newErrors[key] = error[key];
    });

    // Also check if any fields are still invalid
    if (Object.keys(newErrors).length > 0) {
      setError((prev) => ({ ...prev, ...newErrors }));
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(""); // Clear previous messages

    // Run full validation
    if (!validateForm()) return;

    // Check if any errors remain
    if (Object.values(error).some((err) => err)) return;

    setLoading(true);

    try {
      const response = await url.post("/auth/register", form);
      setMsg("Registration successful! Please login.");
      setForm({
        full_name: "",
        email: "",
        password: "",
        mobile: "",
      });
      console.log("Registration successful:", response.data);

      // Navigate after a short delay to show success message
      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      setMsg(
        error.response?.data?.msg ||
          error.response?.data?.message ||
          "Registration failed. Please try again."
      );
    }
    setLoading(false);
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2 className="register-title">Register</h2>

        {/* Message display */}
        {msg && (
          <div
            className={`register-message ${
              msg.includes("successful")
                ? "register-message-success"
                : "register-message-error"
            }`}
          >
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <input
              type="text"
              name="full_name"
              placeholder="Full Name"
              value={form.full_name}
              onChange={handleChange}
              onBlur={handleBlur}
              className="form-input"
              required
            />
            {error.full_name && <p className="error-text">{error.full_name}</p>}
          </div>

          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className="form-input"
              required
            />
            {error.email && <p className="error-text">{error.email}</p>}
          </div>

          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className="form-input"
              required
            />
            {error.password && <p className="error-text">{error.password}</p>}
          </div>

          <div className="form-group">
            <input
              type="tel"
              name="mobile"
              placeholder="Mobile Number"
              value={form.mobile}
              onChange={handleChange}
              onBlur={handleBlur}
              className="form-input"
              required
            />
            {error.mobile && <p className="error-text">{error.mobile}</p>}
          </div>

          {/*<div className="form-group d-none">
            <select
              name="roles"
              value={form.roles}
              onChange={handleChange}
              className="form-input form-select"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>*/}

          <button type="submit" disabled={loading} className="btn-success">
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="login-link">
          Already have an account?{" "}
          <Link to="/login" className="login-link-text">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
