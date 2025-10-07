// Create a new file: src/utils/authUtils.js

// JWT Token decoder utility
export const decodeToken = (token) => {
  try {
    if (!token) {
      console.log("No token provided to decode");
      return null;
    }

    // Check if token is a valid JWT format (3 parts separated by dots)
    const parts = token.split(".");
    if (parts.length !== 3) {
      console.error(
        "Invalid JWT format - expected 3 parts, got:",
        parts.length
      );
      return null;
    }

    // JWT has 3 parts separated by dots
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );

    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Error decoding token:", error);
    console.error("Token that failed:", token);
    return null;
  }
};

// Get user ID from stored token
export const getUserId = () => {
  const token = localStorage.getItem("authToken");
  const decoded = decodeToken(token);
  console.log("Decoded token:", decoded);

  // Check for both userId and user_id properties
  return decoded ? decoded.userId || decoded.user_id : null;
};

// Get user role from stored token
export const getUserRole = () => {
  // FIXED: Use the correct key "authToken" instead of "token"
  const token = localStorage.getItem("authToken");
  const decoded = decodeToken(token);
  return decoded ? decoded.role : null;
};

// Additional helper functions for better token management
export const isTokenValid = () => {
  const token = localStorage.getItem("authToken");
  if (!token) return false;

  const decoded = decodeToken(token);
  if (!decoded) return false;

  // Check if token is expired
  const now = Date.now() / 1000;
  if (decoded.exp && decoded.exp < now) {
    localStorage.removeItem("authToken");
    return false;
  }

  return true;
};

export const clearAuthToken = () => {
  localStorage.removeItem("authToken");
};
