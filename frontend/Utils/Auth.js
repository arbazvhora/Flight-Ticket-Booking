import jwtDecode from "jwt-decode";

export const getUserFromToken = () => {
  const token = localStorage.getItem("authToken");
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    return {
      userId: decoded.userId,
      email: decoded.email,
      roles: decoded.roles,
    };
  } catch (error) {
    localStorage.removeItem("authToken");
    return null;
  }
};
