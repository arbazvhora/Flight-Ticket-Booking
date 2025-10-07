import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../Auth/AuthContext";

const AdminRoute = ({ children }) => {
  const { isLoggedIn, user, loading } = useAuth();

  useEffect(() => {
    console.log("🛡️ AdminRoute - Auth Check");
    console.log("Is Logged In:", isLoggedIn);
    console.log("User:", user);
    console.log("User Role:", user?.role);
    console.log("Loading:", loading);
  }, [isLoggedIn, user, loading]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
          fontSize: "18px",
          color: "#666",
        }}
      >
        Checking authentication...
      </div>
    );
  }

  // Not logged in - redirect to login
  if (!isLoggedIn) {
    console.log("❌ AdminRoute - Not logged in, redirecting to /login");
    return <Navigate to="/login" replace />;
  }

  // Logged in but not admin - redirect to home
  if (user?.role !== "admin") {
    console.log("❌ AdminRoute - User is not admin, redirecting to /");
    return <Navigate to="/" replace />;
  }

  // User is admin - render children
  console.log("✅ AdminRoute - Access granted");
  return <>{children}</>;
};

export default AdminRoute;
