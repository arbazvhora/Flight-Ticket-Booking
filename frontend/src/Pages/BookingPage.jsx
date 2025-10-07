import url from "../API/axiosClient";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../Styles/Booking.css";
import { getUserId } from "../../Utils/AuthUtils";
import { formatDate, formatDateTime } from "../../Utils/DateUtils";

const BookingPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [expandedBooking, setExpandedBooking] = useState(null);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    setMsg("");
    try {
      const userId = getUserId();
      const response = await url.get(`/booking/user/${userId}`);
      setBookings(response.data.bookings);
    } catch (error) {
      setMsg(error.response?.data?.msg || "Error loading bookings");
      console.error("Error loading bookings:", error);
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "#10b981";
      case "pending":
        return "#f59e0b";
      case "cancelled":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case "confirmed":
        return "#d1fae5";
      case "pending":
        return "#fef3c7";
      case "cancelled":
        return "#fee2e2";
      default:
        return "#f3f4f6";
    }
  };

  const toggleExpand = (bookingId) => {
    setExpandedBooking(expandedBooking === bookingId ? null : bookingId);
  };

  const getFlightDuration = (deptTime, arrvTime) => {
    const departure = new Date(deptTime);
    const arrival = new Date(arrvTime);
    const durationMs = arrival - departure;
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="booking-page-container">
      <div className="booking-page-header">
        <h1 className="booking-page-title">My Bookings</h1>
        <Link to="/flights" className="btn-search-new">
          Search New Flights
        </Link>
      </div>

      {msg && <div className="error-alert">{msg}</div>}

      {loading ? (
        <div className="loading-wrapper">
          <div className="spinner"></div>
          <p className="loading-text">Loading your bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-bookings">
          <div className="empty-icon">✈️</div>
          <h2 className="empty-title">No Bookings Yet</h2>
          <p className="empty-description">
            Start your journey by booking your first flight!
          </p>
          <Link to="/flights" className="btn-explore">
            Explore Flights
          </Link>
        </div>
      ) : (
        <div className="bookings-grid">
          {bookings.map((booking) => (
            <div key={booking.booking_id} className="booking-card-new">
              {/* Header Section */}
              <div className="booking-card-header">
                <div className="pnr-section">
                  <span className="pnr-label">PNR</span>
                  <span className="pnr-value">{booking.pnr_number}</span>
                  <div className="booking-date-text">
                    Booked on {formatDate(booking.booking_datetime)}
                  </div>
                </div>
                <div
                  className="status-badge-new"
                  style={{
                    backgroundColor: getStatusBg(booking.status),
                    color: getStatusColor(booking.status),
                  }}
                >
                  {booking.status.toUpperCase()}
                </div>
              </div>

              {/* Flight Route Section */}
              <div className="flight-route-section">
                <div className="route-display">
                  <div className="city-info">
                    <div className="city-name-large">
                      {booking.flight?.departure_city || "N/A"}
                    </div>
                    <div className="time-large">
                      {booking.flight?.dept_time
                        ? new Date(booking.flight.dept_time).toLocaleTimeString(
                            "en-IN",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )
                        : "N/A"}
                    </div>
                    <div className="date-small">
                      {booking.flight?.dept_time
                        ? formatDate(booking.flight.dept_time)
                        : ""}
                    </div>
                  </div>

                  <div className="flight-path-visual">
                    <div className="plane-icon">✈️</div>
                    <div className="path-line"></div>
                    {booking.flight?.dept_time && booking.flight?.arrv_time && (
                      <div className="duration-badge">
                        {getFlightDuration(
                          booking.flight.dept_time,
                          booking.flight.arrv_time
                        )}
                      </div>
                    )}
                  </div>

                  <div className="city-info">
                    <div className="city-name-large">
                      {booking.flight?.arrival_city || "N/A"}
                    </div>
                    <div className="time-large">
                      {booking.flight?.arrv_time
                        ? new Date(booking.flight.arrv_time).toLocaleTimeString(
                            "en-IN",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )
                        : "N/A"}
                    </div>
                    <div className="date-small">
                      {booking.flight?.arrv_time
                        ? formatDate(booking.flight.arrv_time)
                        : ""}
                    </div>
                  </div>
                </div>

                <div className="flight-meta">
                  <span className="flight-number-badge">
                    {booking.flight?.flight_no || "N/A"}
                  </span>
                  <span className="separator-dot">•</span>
                  <span className="airline-text">
                    {booking.flight?.airline_name || "N/A"}
                  </span>
                </div>
              </div>

              {/* Summary Section */}
              <div className="booking-summary">
                <div className="summary-box">
                  <span className="summary-label">Passengers</span>
                  <span className="summary-number">
                    {booking.passenger_count || 0}
                  </span>
                </div>
                <div className="summary-box">
                  <span className="summary-label">Total Amount</span>
                  <span className="summary-price">
                    ₹{booking.total_price?.toLocaleString() || "0"}
                  </span>
                </div>
              </div>

              {/* Expandable Passenger Details */}
              {booking.passengers && booking.passengers.length > 0 && (
                <>
                  <button
                    onClick={() => toggleExpand(booking.booking_id)}
                    className="expand-toggle"
                  >
                    <span>
                      {expandedBooking === booking.booking_id ? "▼" : "▶"}
                    </span>
                    Passenger Details
                  </button>

                  {expandedBooking === booking.booking_id && (
                    <div className="passenger-list">
                      {booking.passengers.map((passenger, index) => (
                        <div key={index} className="passenger-item">
                          <div className="passenger-name-row">
                            <span className="passenger-avatar">👤</span>
                            <span className="passenger-full-name">
                              {passenger.name}
                            </span>
                          </div>
                          <div className="passenger-details-row">
                            <span className="detail-chip">
                              Age: {passenger.age}
                            </span>
                            <span className="detail-chip">
                              Gender: {passenger.gender}
                            </span>
                            {passenger.seat_number && (
                              <span className="detail-chip seat-chip">
                                Seat: {passenger.seat_number}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Action Buttons */}
              <div className="booking-actions-new">
                {booking.status === "pending" && (
                  <Link
                    to={`/payment/${booking.booking_id}`}
                    className="btn-complete-payment"
                  >
                    Complete Payment
                  </Link>
                )}
                {booking.status === "confirmed" && (
                  <>
                    <button className="btn-download-ticket">
                      Download Ticket
                    </button>
                    <button className="btn-cancel-booking">
                      Cancel Booking
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingPage;
