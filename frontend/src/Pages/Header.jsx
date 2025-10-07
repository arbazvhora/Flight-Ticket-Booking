import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Plane, User, LogOut, Shield } from "lucide-react";
import "../../Styles/Header.css";
import { useAuth } from "../Components/Auth/AuthContext.jsx";

const Header = () => {
  const { isLoggedIn, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;
  const isAdmin = user?.role === "admin";
  const isUser = user?.role === "user";

  return (
    <header>
      <div className="header-container">
        <Link to="/" className="header-logo">
          <Plane
            style={{ width: "2rem", height: "2rem", marginRight: "2.5rem" }}
          />
          <h1>Flight Booking</h1>
        </Link>

        <nav className="header-nav">
          <Link to="/" className={isActive("/") ? "active" : ""}>
            Home
          </Link>

          {/* Show About Us & Contact Us only when NOT logged in */}
          {!isLoggedIn && (
            <>
              <Link
                to="/contact-us"
                className={isActive("/contact-us") ? "active" : ""}
              >
                Contact Us
              </Link>

              <Link
                to="/about-us"
                className={isActive("/about-us") ? "active" : ""}
              >
                About Us
              </Link>
            </>
          )}

          {/* User Navigation */}
          {isLoggedIn && isUser && (
            <>
              <Link
                to="/my-bookings"
                className={isActive("/my-bookings") ? "active" : ""}
              >
                My Bookings
              </Link>
            </>
          )}

          {/* Admin Navigation */}
          {isLoggedIn && isAdmin && (
            <>
              <div className="admin-divider"></div>
              <Link
                to="/admin/airports"
                className={`admin-link ${
                  isActive("/admin/airports") ? "active" : ""
                }`}
              >
                <Shield style={{ width: "1rem", height: "1rem" }} />
                Admin Airports
              </Link>
              <Link
                to="/admin/flights"
                className={`admin-link ${
                  isActive("/admin/flights") ? "active" : ""
                }`}
              >
                <Shield style={{ width: "1rem", height: "1rem" }} />
                Admin Flights
              </Link>
              <Link
                to="/admin/bookings"
                className={`admin-link ${
                  isActive("/admin/bookings") ? "active" : ""
                }`}
              >
                <Shield style={{ width: "1rem", height: "1rem" }} />
                Admin Bookings
              </Link>
            </>
          )}
        </nav>

        <div className="header-auth">
          {isLoggedIn && user && (
            <div className="header-user">
              <User
                style={{ width: "1rem", height: "1rem", marginRight: "0.5rem" }}
              />
              <span>{user.fullName}</span>
              {isAdmin && <span className="admin-badge">Admin</span>}
            </div>
          )}
          {isLoggedIn ? (
            <button onClick={handleLogout} className="btn-logout">
              <LogOut style={{ width: "1rem", height: "1rem" }} />
              <span>Logout</span>
            </button>
          ) : (
            <>
              <Link to="/login" className="btn-login">
                Login
              </Link>
              <Link to="/register" className="btn-register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
