import React, { createContext, useContext, useState, useEffect } from "react";
import { decodeToken } from "../../../Utils/AuthUtils.js";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const token = localStorage.getItem("authToken");
    const storedEmail = localStorage.getItem("userEmail");
    const storedFullName = localStorage.getItem("userFullName");
    const storedRole = localStorage.getItem("userRole");

    console.log("🔍 Checking auth status on mount...");
    console.log("Token exists:", !!token);
    console.log("Stored role:", storedRole);

    if (token) {
      try {
        const decoded = decodeToken(token);

        console.log("📋 Decoded token:", decoded);

        // Check if token is expired
        if (decoded && decoded.exp) {
          const currentTime = Date.now() / 1000;
          if (decoded.exp < currentTime) {
            console.log("⏰ Token expired, logging out");
            logout();
            setLoading(false);
            return;
          }
        }

        // If token is valid, restore user state
        if (decoded || (storedEmail && storedRole)) {
          const userRole =
            decoded?.roles || decoded?.role || storedRole || "user";
          const userEmail = decoded?.email || storedEmail;
          const userFullName =
            decoded?.full_name ||
            decoded?.fullName ||
            storedFullName ||
            userEmail;

          console.log("✅ Restoring user session");
          console.log("User role:", userRole);
          console.log("User email:", userEmail);

          setUser({
            email: userEmail,
            fullName: userFullName,
            role: userRole,
            mobile: decoded?.mobile,
            id: decoded?.id || decoded?.user_id,
          });
          setIsLoggedIn(true);
        } else {
          // Token exists but can't decode - clear everything
          console.log("❌ Invalid token, clearing auth");
          logout();
        }
      } catch (error) {
        console.error("❌ Error checking auth status:", error);
        logout();
      }
    } else {
      // No token found - ensure everything is cleared
      console.log("❌ No token found, clearing auth");
      setUser(null);
      setIsLoggedIn(false);
    }

    setLoading(false);
  };

  const login = (token, userData = {}) => {
    console.log("🔐 Login called");
    console.log("Token:", token ? "Received" : "Missing");
    console.log("User data:", userData);

    // Store token
    localStorage.setItem("authToken", token);

    // Store user data
    if (userData.email) {
      localStorage.setItem("userEmail", userData.email);
    }

    if (userData.fullName || userData.full_name) {
      localStorage.setItem(
        "userFullName",
        userData.fullName || userData.full_name
      );
    }

    // Store role - handle both 'roles' and 'role' properties
    const userRole = userData.roles || userData.role || "user";
    localStorage.setItem("userRole", userRole);

    console.log("✅ Stored in localStorage:");
    console.log("- Token:", !!localStorage.getItem("authToken"));
    console.log("- Email:", localStorage.getItem("userEmail"));
    console.log("- Role:", localStorage.getItem("userRole"));

    // Update state
    setUser({
      email: userData.email,
      fullName: userData.fullName || userData.full_name || userData.email,
      role: userRole,
      mobile: userData.mobile,
      id: userData.id,
    });
    setIsLoggedIn(true);

    console.log("✅ Login complete - User state updated");
  };

  const logout = () => {
    console.log("🚪 Logging out - Clearing all auth data");

    // Clear localStorage
    localStorage.removeItem("authToken");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userFullName");
    localStorage.removeItem("userRole");

    // Clear state
    setUser(null);
    setIsLoggedIn(false);

    console.log("✅ Logout complete");
  };

  const value = {
    isLoggedIn,
    user,
    loading,
    login,
    logout,
    checkAuthStatus,
  };

  // Don't render children until auth check is complete
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        Loading...
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
