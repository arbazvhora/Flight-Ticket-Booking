import url from "../../API/axiosClient";
import React, { useEffect, useState } from "react";
import "../AdminStyles/AdminBooking.css";

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [expandedFlight, setExpandedFlight] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDate, setFilterDate] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Cancellation modal
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");

  // Flight cancellation modal
  const [showCancelFlightModal, setShowCancelFlightModal] = useState(false);
  const [flightToCancel, setFlightToCancel] = useState(null);
  const [flightCancellationReason, setFlightCancellationReason] = useState("");

  useEffect(() => {
    loadAllBookings();
  }, []);

  useEffect(() => {
    groupBookingsByFlight();
  }, [bookings]);

  useEffect(() => {
    filterFlights();
  }, [searchTerm, filterStatus, filterDate, flights]);

  const loadAllBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await url.get("/booking/admin/all");
      setBookings(response.data.bookings);
    } catch (error) {
      console.error("Error loading bookings:", error);
      setError("Failed to load bookings");
    }
    setLoading(false);
  };

  const groupBookingsByFlight = () => {
    const flightMap = {};
    const now = new Date();

    bookings.forEach((booking) => {
      const flightNo = booking.flight?.flight_no || "UNKNOWN";
      const flightId = booking.flight?.flight_id || "unknown";
      const key = `${flightNo}_${flightId}`;

      // Skip flights with past departure dates
      if (booking.flight?.dept_time) {
        const deptDate = new Date(booking.flight.dept_time);
        if (deptDate < now) {
          return; // Skip this booking
        }
      }

      if (!flightMap[key]) {
        flightMap[key] = {
          flight_no: flightNo,
          flight_id: flightId,
          airline_name: booking.flight?.airline_name || "N/A",
          departure_city: booking.flight?.departure_city || "N/A",
          arrival_city: booking.flight?.arrival_city || "N/A",
          dept_time: booking.flight?.dept_time,
          arrv_time: booking.flight?.arrv_time,
          available_economy_seats: booking.flight?.available_economy_seats || 0,
          available_business_seats:
            booking.flight?.available_business_seats || 0,
          bookings: [],
          total_passengers: 0,
          total_revenue: 0,
          statuses: {
            confirmed: 0,
            pending: 0,
            cancelled: 0,
            completed: 0,
          },
        };
      }

      flightMap[key].bookings.push(booking);
      flightMap[key].total_passengers += booking.passenger_count || 0;

      // Only add to revenue if booking is not cancelled
      if (booking.status !== "cancelled") {
        flightMap[key].total_revenue += parseFloat(booking.total_price) || 0;
      }

      flightMap[key].statuses[booking.status] =
        (flightMap[key].statuses[booking.status] || 0) + 1;
    });

    const flightsArray = Object.values(flightMap);
    setFlights(flightsArray);
    setFilteredFlights(flightsArray);
  };

  const filterFlights = () => {
    let filtered = flights.filter((flight) => {
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        flight.flight_no?.toLowerCase().includes(search) ||
        flight.airline_name?.toLowerCase().includes(search) ||
        flight.departure_city?.toLowerCase().includes(search) ||
        flight.arrival_city?.toLowerCase().includes(search) ||
        flight.bookings.some(
          (b) =>
            b.pnr_number?.toLowerCase().includes(search) ||
            b.user?.email?.toLowerCase().includes(search) ||
            b.user?.full_name?.toLowerCase().includes(search)
        );

      const matchesStatus =
        !filterStatus || flight.bookings.some((b) => b.status === filterStatus);

      const matchesDate =
        !filterDate ||
        new Date(flight.dept_time).toISOString().split("T")[0] === filterDate;

      return matchesSearch && matchesStatus && matchesDate;
    });

    setFilteredFlights(filtered);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterStatus("");
    setFilterDate("");
  };

  const toggleExpand = (flightKey) => {
    setExpandedFlight(expandedFlight === flightKey ? null : flightKey);
  };

  const canCancelFlight = (booking) => {
    if (!booking.flight?.dept_time) return false;
    const departureTime = new Date(booking.flight.dept_time);
    const now = new Date();
    const hoursUntilDeparture = (departureTime - now) / (1000 * 60 * 60);
    return hoursUntilDeparture >= 24;
  };

  const handleCancelBooking = (booking) => {
    if (!canCancelFlight(booking)) {
      setError("Cannot cancel flights less than 24 hours before departure");
      return;
    }
    setBookingToCancel(booking);
    setShowCancelModal(true);
    setError("");
  };

  const confirmCancellation = async () => {
    if (!cancellationReason.trim()) {
      setError("Please provide a cancellation reason");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await url.post(
        `/booking/admin/cancel/${bookingToCancel.booking_id}`,
        {
          reason: cancellationReason,
          cancelled_by: "admin",
        }
      );

      if (response.data.success) {
        setSuccess(
          `Booking ${bookingToCancel.pnr_number} cancelled successfully. ` +
            `Email sent to ${bookingToCancel.user?.email}. ` +
            `Refund of ₹${bookingToCancel.total_price} initiated.`
        );
        loadAllBookings();
        setShowCancelModal(false);
        setCancellationReason("");
        setBookingToCancel(null);
      }
    } catch (error) {
      console.error("Error cancelling booking:", error);
      setError(error.response?.data?.msg || "Failed to cancel booking");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelFlight = (flight) => {
    setFlightToCancel(flight);
    setShowCancelFlightModal(true);
    setError("");
  };

  const confirmFlightCancellation = async () => {
    if (!flightCancellationReason.trim()) {
      setError("Please provide a cancellation reason");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Cancel all non-cancelled bookings for this flight
      const bookingsToCancel = flightToCancel.bookings.filter(
        (b) => b.status !== "cancelled"
      );

      const cancelPromises = bookingsToCancel.map((booking) =>
        url.post(`/booking/admin/cancel/${booking.booking_id}`, {
          reason: flightCancellationReason,
          cancelled_by: "admin",
        })
      );

      await Promise.all(cancelPromises);

      setSuccess(
        `Flight ${flightToCancel.flight_no} cancelled successfully. ` +
          `${bookingsToCancel.length} booking(s) cancelled and refunds initiated.`
      );
      loadAllBookings();
      setShowCancelFlightModal(false);
      setFlightCancellationReason("");
      setFlightToCancel(null);
    } catch (error) {
      console.error("Error cancelling flight:", error);
      setError(error.response?.data?.msg || "Failed to cancel flight");
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return "N/A";
    return new Date(dateTime).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "#10b981";
      case "pending":
        return "#f59e0b";
      case "cancelled":
        return "#ef4444";
      case "completed":
        return "#3b82f6";
      default:
        return "#6b7280";
    }
  };

  const getFlightDuration = (deptTime, arrvTime) => {
    if (!deptTime || !arrvTime) return "N/A";
    const departure = new Date(deptTime);
    const arrival = new Date(arrvTime);
    const durationMs = arrival - departure;
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentFlights = filteredFlights.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredFlights.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="admin-bookings-container">
      <div className="admin-bookings-header">
        <h2>Flight Booking Management</h2>
        <button
          onClick={loadAllBookings}
          className="btn-refresh"
          disabled={loading}
        >
          {loading ? "Refreshing..." : "🔄 Refresh"}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Filters Section */}
      <div className="filter-section">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search by Flight Number, Airline, City, PNR, User..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-row">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>

          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="filter-select"
            placeholder="Filter by departure date"
          />

          {(searchTerm || filterStatus || filterDate) && (
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Info */}
      <div className="results-info">
        Showing {filteredFlights.length > 0 ? indexOfFirstItem + 1 : 0} -{" "}
        {Math.min(indexOfLastItem, filteredFlights.length)} of{" "}
        {filteredFlights.length} flights
        {(searchTerm || filterStatus || filterDate) &&
          ` (filtered from ${flights.length} total)`}
      </div>

      {loading && !showCancelModal && !showCancelFlightModal ? (
        <div className="loading-message">Loading bookings...</div>
      ) : currentFlights.length === 0 ? (
        <div className="no-results">
          {searchTerm || filterStatus || filterDate
            ? "No flights found matching your filters"
            : "No flights available"}
        </div>
      ) : (
        <>
          <div className="bookings-table-container">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Flight ID</th>
                  <th>Flight No</th>
                  <th>Airline</th>
                  <th>Route</th>
                  <th>Departure</th>
                  <th>Duration</th>
                  <th>Bookings</th>
                  <th>Passengers</th>
                  <th>Revenue</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentFlights.map((flight) => {
                  const flightKey = `${flight.flight_no}_${flight.flight_id}`;
                  return (
                    <React.Fragment key={flightKey}>
                      <tr>
                        <td>{flight.flight_id}</td>
                        <td>
                          <strong>{flight.flight_no}</strong>
                        </td>
                        <td>{flight.airline_name}</td>
                        <td>
                          {flight.departure_city} → {flight.arrival_city}
                        </td>
                        <td>{formatDateTime(flight.dept_time)}</td>
                        <td>
                          {getFlightDuration(
                            flight.dept_time,
                            flight.arrv_time
                          )}
                        </td>
                        <td style={{ textAlign: "center" }}>
                          {flight.bookings.length}
                        </td>
                        <td style={{ textAlign: "center" }}>
                          {flight.total_passengers}
                        </td>
                        <td>
                          ₹{flight.total_revenue?.toLocaleString() || "0"}
                        </td>
                        <td>
                          <div style={{ fontSize: "11px", lineHeight: "1.4" }}>
                            {flight.statuses.confirmed > 0 && (
                              <div style={{ color: "#10b981" }}>
                                ✓ {flight.statuses.confirmed} Confirmed
                              </div>
                            )}
                            {flight.statuses.pending > 0 && (
                              <div style={{ color: "#f59e0b" }}>
                                ⏳ {flight.statuses.pending} Pending
                              </div>
                            )}
                            {flight.statuses.cancelled > 0 && (
                              <div style={{ color: "#ef4444" }}>
                                ✕ {flight.statuses.cancelled} Cancelled
                              </div>
                            )}
                            {flight.statuses.completed > 0 && (
                              <div style={{ color: "#3b82f6" }}>
                                ✈ {flight.statuses.completed} Completed
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          <button
                            onClick={() => toggleExpand(flightKey)}
                            className="btn-view"
                            title="View All Passengers"
                          >
                            {expandedFlight === flightKey ? "▼" : "▶"} View
                          </button>
                          <button
                            onClick={() => handleCancelFlight(flight)}
                            className="btn-cancel"
                            style={{ marginLeft: "8px" }}
                            title="Cancel Entire Flight"
                          >
                            Cancel Flight
                          </button>
                        </td>
                      </tr>

                      {expandedFlight === flightKey && (
                        <tr className="expanded-row">
                          <td colSpan="11">
                            <div className="expanded-details">
                              <h3 style={{ marginBottom: "20px" }}>
                                All Bookings for Flight {flight.flight_no}
                              </h3>

                              {flight.bookings.map((booking) => (
                                <div
                                  key={booking.booking_id}
                                  className="booking-card"
                                  style={{
                                    border: "2px solid #e5e7eb",
                                    borderRadius: "8px",
                                    padding: "20px",
                                    marginBottom: "20px",
                                    backgroundColor: "#f9fafb",
                                  }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                      marginBottom: "15px",
                                      paddingBottom: "15px",
                                      borderBottom: "1px solid #d1d5db",
                                    }}
                                  >
                                    <div>
                                      <h4 style={{ margin: 0 }}>
                                        Booking #{booking.booking_id} - PNR:{" "}
                                        <strong>{booking.pnr_number}</strong>
                                      </h4>
                                      <p
                                        style={{
                                          margin: "5px 0 0 0",
                                          color: "#6b7280",
                                        }}
                                      >
                                        Booked on:{" "}
                                        {formatDateTime(
                                          booking.booking_datetime
                                        )}
                                      </p>
                                    </div>
                                    <div
                                      style={{
                                        display: "flex",
                                        gap: "10px",
                                        alignItems: "center",
                                      }}
                                    >
                                      <span
                                        className="status-badge"
                                        style={{
                                          backgroundColor:
                                            booking.status === "confirmed"
                                              ? "#d1fae5"
                                              : booking.status === "pending"
                                              ? "#fef3c7"
                                              : booking.status === "cancelled"
                                              ? "#fee2e2"
                                              : "#e5e7eb",
                                          color: getStatusColor(booking.status),
                                          padding: "6px 12px",
                                          borderRadius: "12px",
                                          fontSize: "12px",
                                          fontWeight: "600",
                                        }}
                                      >
                                        {booking.status?.toUpperCase()}
                                      </span>
                                      {booking.status !== "cancelled" &&
                                        canCancelFlight(booking) && (
                                          <button
                                            onClick={() =>
                                              handleCancelBooking(booking)
                                            }
                                            className="btn-cancel"
                                            style={{
                                              padding: "6px 12px",
                                              fontSize: "12px",
                                            }}
                                          >
                                            Cancel
                                          </button>
                                        )}
                                    </div>
                                  </div>

                                  <div className="detail-section">
                                    <h4>👤 User Details</h4>
                                    <div className="detail-grid">
                                      <div className="detail-item">
                                        <span className="label">Name:</span>
                                        <span className="value">
                                          {booking.user?.full_name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="label">Email:</span>
                                        <span className="value">
                                          {booking.user?.email || "N/A"}
                                        </span>
                                      </div>
                                      <div className="detail-item">
                                        <span className="label">
                                          Total Passengers:
                                        </span>
                                        <span className="value">
                                          Adults: {booking.adults || 0} |
                                          Children: {booking.children || 0} |
                                          Infants: {booking.infants || 0}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="detail-section">
                                    <h4>
                                      👥 Passengers (
                                      {booking.passengers?.length || 0})
                                    </h4>
                                    {booking.passengers &&
                                    booking.passengers.length > 0 ? (
                                      <div className="passengers-list">
                                        {booking.passengers.map(
                                          (passenger, idx) => (
                                            <div
                                              key={idx}
                                              className="passenger-card"
                                              style={{
                                                backgroundColor: "white",
                                                border: "1px solid #e5e7eb",
                                                borderRadius: "6px",
                                                padding: "12px",
                                                marginBottom: "10px",
                                              }}
                                            >
                                              <div className="passenger-info">
                                                <strong
                                                  style={{ fontSize: "14px" }}
                                                >
                                                  {idx + 1}.{" "}
                                                  {passenger.full_name ||
                                                    passenger.name}
                                                </strong>
                                                <div
                                                  className="passenger-meta"
                                                  style={{
                                                    marginTop: "5px",
                                                    fontSize: "13px",
                                                    color: "#6b7280",
                                                  }}
                                                >
                                                  <span>
                                                    Age: {passenger.age}
                                                  </span>{" "}
                                                  |{" "}
                                                  <span>
                                                    Gender: {passenger.gender}
                                                  </span>{" "}
                                                  |{" "}
                                                  <span>
                                                    Type:{" "}
                                                    {passenger.passenger_type}
                                                  </span>
                                                  {passenger.seat_number && (
                                                    <span className="seat-info">
                                                      {" "}
                                                      | Seat:{" "}
                                                      <strong
                                                        style={{
                                                          color: "#10b981",
                                                          fontWeight: "bold",
                                                        }}
                                                      >
                                                        {passenger.seat_number}
                                                      </strong>
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    ) : (
                                      <p>No passenger information available</p>
                                    )}
                                  </div>

                                  <div className="detail-section">
                                    <h4>💳 Payment Details</h4>
                                    {booking.payment ? (
                                      <div className="detail-grid">
                                        <div className="detail-item">
                                          <span className="label">
                                            Transaction ID:
                                          </span>
                                          <span className="value">
                                            {booking.payment.transaction_id ||
                                              "N/A"}
                                          </span>
                                        </div>
                                        <div className="detail-item">
                                          <span className="label">
                                            Payment Method:
                                          </span>
                                          <span className="value">
                                            {booking.payment.payment_method ||
                                              "N/A"}
                                          </span>
                                        </div>
                                        <div className="detail-item">
                                          <span className="label">Amount:</span>
                                          <span className="value">
                                            ₹
                                            {booking.payment.amount?.toLocaleString() ||
                                              "0"}
                                          </span>
                                        </div>
                                        <div className="detail-item">
                                          <span className="label">Status:</span>
                                          <span
                                            className="value"
                                            style={{
                                              color: getStatusColor(
                                                booking.payment.status
                                              ),
                                              fontWeight: "600",
                                            }}
                                          >
                                            {booking.payment.status?.toUpperCase() ||
                                              "N/A"}
                                          </span>
                                        </div>
                                        <div className="detail-item">
                                          <span className="label">
                                            Payment Date:
                                          </span>
                                          <span className="value">
                                            {formatDateTime(
                                              booking.payment.payment_datetime
                                            )}
                                          </span>
                                        </div>
                                        {booking.seat_upgrade_cost > 0 && (
                                          <div className="detail-item">
                                            <span className="label">
                                              Seat Upgrade Cost:
                                            </span>
                                            <span className="value">
                                              ₹
                                              {booking.seat_upgrade_cost?.toLocaleString()}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <p>No payment information available</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className={`page-btn ${currentPage === 1 ? "disabled" : ""}`}
              >
                Previous
              </button>

              {getPageNumbers().map((page, index) => (
                <button
                  key={index}
                  onClick={() => typeof page === "number" && paginate(page)}
                  className={`page-btn ${
                    page === currentPage ? "active" : ""
                  } ${page === "..." ? "ellipsis" : ""}`}
                  disabled={page === "..."}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`page-btn ${
                  currentPage === totalPages ? "disabled" : ""
                }`}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* BOOKING CANCELLATION MODAL */}
      {showCancelModal && bookingToCancel && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Cancel Booking</h3>
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancellationReason("");
                  setBookingToCancel(null);
                }}
                className="modal-close"
              >
                ×
              </button>
            </div>

            <div className="cancel-modal-body">
              <div className="warning-box">
                ⚠️ You are about to cancel booking{" "}
                <strong>{bookingToCancel.pnr_number}</strong>
              </div>

              <div className="booking-summary">
                <p>
                  <strong>User:</strong> {bookingToCancel.user?.full_name} (
                  {bookingToCancel.user?.email})
                </p>
                <p>
                  <strong>Flight:</strong> {bookingToCancel.flight?.flight_no} -{" "}
                  {bookingToCancel.flight?.departure_city} →{" "}
                  {bookingToCancel.flight?.arrival_city}
                </p>
                <p>
                  <strong>Passengers:</strong> {bookingToCancel.passenger_count}
                </p>
                <p>
                  <strong>Refund Amount:</strong> ₹
                  {bookingToCancel.total_price?.toLocaleString()}
                </p>
              </div>

              <div className="form-group">
                <label>
                  Cancellation Reason <span style={{ color: "red" }}>*</span>
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="Enter reason for cancellation (will be sent to user via email)"
                  rows="4"
                  className="form-textarea"
                  required
                />
              </div>

              <div className="info-box">
                ℹ️ An email will be sent to the user with cancellation details
                and refund information.
              </div>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancellationReason("");
                  setBookingToCancel(null);
                }}
                className="btn-cancel-action"
              >
                Close
              </button>
              <button
                onClick={confirmCancellation}
                className="btn-confirm-cancel"
                disabled={loading || !cancellationReason.trim()}
              >
                {loading ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FLIGHT CANCELLATION MODAL */}
      {showCancelFlightModal && flightToCancel && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Cancel Entire Flight</h3>
              <button
                onClick={() => {
                  setShowCancelFlightModal(false);
                  setFlightCancellationReason("");
                  setFlightToCancel(null);
                }}
                className="modal-close"
              >
                ×
              </button>
            </div>

            <div className="cancel-modal-body">
              <div
                className="warning-box"
                style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}
              >
                ⚠️ WARNING: You are about to cancel the entire flight{" "}
                <strong>{flightToCancel.flight_no}</strong>
              </div>

              <div className="booking-summary">
                <p>
                  <strong>Flight:</strong> {flightToCancel.flight_no}
                </p>
                <p>
                  <strong>Route:</strong> {flightToCancel.departure_city} →{" "}
                  {flightToCancel.arrival_city}
                </p>
                <p>
                  <strong>Departure:</strong>{" "}
                  {formatDateTime(flightToCancel.dept_time)}
                </p>
                <p>
                  <strong>Total Bookings:</strong>{" "}
                  {flightToCancel.bookings.length}
                </p>
                <p>
                  <strong>Active Bookings to Cancel:</strong>{" "}
                  {
                    flightToCancel.bookings.filter(
                      (b) => b.status !== "cancelled"
                    ).length
                  }
                </p>
                <p>
                  <strong>Total Refund Amount:</strong> ₹
                  {flightToCancel.total_revenue?.toLocaleString()}
                </p>
              </div>

              <div className="form-group">
                <label>
                  Flight Cancellation Reason{" "}
                  <span style={{ color: "red" }}>*</span>
                </label>
                <textarea
                  value={flightCancellationReason}
                  onChange={(e) => setFlightCancellationReason(e.target.value)}
                  placeholder="Enter reason for flight cancellation (will be sent to all affected passengers via email)"
                  rows="4"
                  className="form-textarea"
                  required
                />
              </div>

              <div
                className="info-box"
                style={{ backgroundColor: "#fef3c7", color: "#92400e" }}
              >
                ℹ️ All active bookings will be cancelled and refund emails will
                be sent to all affected passengers.
              </div>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => {
                  setShowCancelFlightModal(false);
                  setFlightCancellationReason("");
                  setFlightToCancel(null);
                }}
                className="btn-cancel-action"
              >
                Close
              </button>
              <button
                onClick={confirmFlightCancellation}
                className="btn-confirm-cancel"
                disabled={loading || !flightCancellationReason.trim()}
              >
                {loading
                  ? "Cancelling Flight..."
                  : "Confirm Flight Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
