import url from "../API/axiosClient";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Plane,
  Filter,
  Search,
  RefreshCw,
} from "lucide-react";
import { getUserId } from "../../Utils/AuthUtils";
import { formatDateTime } from "../../Utils/DateUtils";
import "../../Styles/MyBookings.css";

const BookingHistory = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filter states
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Load user bookings on component mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    loadUserBookings();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [bookings, statusFilter, dateFilter, searchQuery]);

  const loadUserBookings = async () => {
    setLoading(true);
    setError("");

    try {
      const userId = getUserId();
      if (!userId) {
        navigate("/login");
        return;
      }

      const response = await url.get(`/booking/user/${userId}`);
      const bookingsWithFlights = await Promise.all(
        response.data.bookings.map(async (booking) => {
          try {
            const flightResponse = await url.get(
              `/flight/get-flight/${booking.flight_id}`
            );
            console.log(flightResponse.data);
            return {
              ...booking,
              flight: flightResponse.data.flight,
            };
          } catch (error) {
            return {
              ...booking,
              flight: null,
            };
          }
        })
      );

      // Sort by booking date (newest first)
      bookingsWithFlights.sort(
        (a, b) => new Date(b.booking_datetime) - new Date(a.booking_datetime)
      );

      setBookings(bookingsWithFlights);
    } catch (error) {
      setError("Failed to load your bookings");
      console.error("Error loading bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...bookings];

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((booking) => booking.status === statusFilter);
    }

    // Date filter
    const now = new Date();
    if (dateFilter === "upcoming") {
      filtered = filtered.filter(
        (booking) => booking.flight && new Date(booking.flight.dept_time) > now
      );
    } else if (dateFilter === "past") {
      filtered = filtered.filter(
        (booking) => booking.flight && new Date(booking.flight.dept_time) <= now
      );
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (booking) =>
          booking.pnr_number.toLowerCase().includes(query) ||
          (booking.flight &&
            (booking.flight.flight_no.toLowerCase().includes(query) ||
              booking.flight.departure_city.toLowerCase().includes(query) ||
              booking.flight.arrival_city.toLowerCase().includes(query) ||
              booking.flight.airline_name.toLowerCase().includes(query)))
      );
    }

    setFilteredBookings(filtered);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "#059669";
      case "cancelled":
        return "#dc2626";
      case "pending":
        return "#d97706";
      default:
        return "#6b7280";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "confirmed":
        return "CONFIRMED";
      case "cancelled":
        return "CANCELLED";
      case "pending":
        return "PENDING";
      default:
        return status?.toUpperCase() || "UNKNOWN";
    }
  };

  const isUpcomingFlight = (flight) => {
    if (!flight) return false;
    return new Date(flight.dept_time) > new Date();
  };

  const rebookFlight = (booking) => {
    if (booking.flight) {
      // Navigate to flight search with pre-filled data
      const searchParams = new URLSearchParams({
        from: booking.flight.departure_city,
        to: booking.flight.arrival_city,
        passengers: booking.passengers?.total || 1,
      });
      navigate(`/flights?${searchParams.toString()}`);
    }
  };

  const clearFilters = () => {
    setStatusFilter("all");
    setDateFilter("all");
    setSearchQuery("");
  };

  const getBookingStats = () => {
    const stats = {
      total: bookings.length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      upcoming: bookings.filter(
        (b) =>
          b.flight && isUpcomingFlight(b.flight) && b.status === "confirmed"
      ).length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
    };
    return stats;
  };

  const stats = getBookingStats();

  return (
    <div className="my-bookings-page">
      {/* Page Header */}
      <div className="bookings-header">
        <div className="header-content">
          <h1>Bookings History</h1>
          <p>Manage and view all your flight bookings</p>
        </div>
        <button
          onClick={loadUserBookings}
          disabled={loading}
          className="refresh-button"
        >
          <RefreshCw size={16} className={loading ? "spinning" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Bookings</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.confirmed}</div>
          <div className="stat-label">Confirmed</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.upcoming}</div>
          <div className="stat-label">Upcoming Flights</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.cancelled}</div>
          <div className="stat-label">Cancelled</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-header">
          <Filter size={20} />
          <span>Filter Bookings</span>
        </div>

        <div className="filters-controls">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by PNR, flight number, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Dates</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past Flights</option>
          </select>

          <button onClick={clearFilters} className="clear-filters">
            Clear Filters
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && <div className="error-message">{error}</div>}

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your bookings...</p>
        </div>
      )}

      {/* Bookings List */}
      {!loading && (
        <>
          {filteredBookings.length === 0 ? (
            <div className="no-bookings">
              {bookings.length === 0 ? (
                <>
                  <Plane size={48} />
                  <h3>No bookings yet</h3>
                  <p>Start planning your next trip!</p>
                  <Link to="/flights" className="book-flight-button">
                    Book Your First Flight
                  </Link>
                </>
              ) : (
                <>
                  <h3>No bookings match your filters</h3>
                  <p>Try adjusting your search criteria</p>
                  <button
                    onClick={clearFilters}
                    className="clear-filters-button"
                  >
                    Clear All Filters
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="bookings-list">
              {filteredBookings.map((booking) => (
                <div key={booking.booking_id} className="booking-card">
                  <div className="booking-header">
                    <div className="booking-status">
                      <span
                        className="status-badge"
                        style={{
                          backgroundColor: getStatusColor(booking.status),
                        }}
                      >
                        {getStatusText(booking.status)}
                      </span>
                      <span className="pnr-number">
                        PNR: {booking.pnr_number}
                      </span>
                    </div>
                    <div className="booking-date">
                      Booked: {formatDateTime(booking.booking_datetime)}
                    </div>
                  </div>

                  {booking.flight ? (
                    <>
                      <div className="flight-info">
                        <div className="flight-basic">
                          <div className="flight-number">
                            {booking.flight.flight_no}
                          </div>
                          <div className="airline-name">
                            {booking.flight.airline_name}
                          </div>
                        </div>

                        <div className="flight-route">
                          <div className="route-cities">
                            <span className="departure-city">
                              {booking.flight.departure_city}
                            </span>
                            <Plane size={16} className="route-icon" />
                            <span className="arrival-city">
                              {booking.flight.arrival_city}
                            </span>
                          </div>

                          <div className="flight-times">
                            <div className="time-info">
                              <Calendar size={14} />
                              <span>
                                Departure:{" "}
                                {formatDateTime(booking.flight.dept_time)}
                              </span>
                            </div>
                            <div className="time-info">
                              <Calendar size={14} />
                              <span>
                                Arrival:{" "}
                                {formatDateTime(booking.flight.arrv_time)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="booking-details">
                        <div className="passengers-info">
                          <span>
                            Passengers: {booking.passengers?.total || 1}
                          </span>
                        </div>
                        <div className="price-info">
                          <span className="total-price">
                            ₹{booking.total_price?.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="booking-actions">
                        <Link
                          to={`/booking-confirmation/${booking.booking_id}`}
                          className="action-btn primary"
                        >
                          View Details
                        </Link>

                        {isUpcomingFlight(booking.flight) &&
                          booking.status === "confirmed" && (
                            <Link
                              to={`/booking-confirmation/${booking.booking_id}`}
                              className="action-btn secondary"
                            >
                              Manage Booking
                            </Link>
                          )}

                        <button
                          onClick={() => rebookFlight(booking)}
                          className="action-btn outline"
                        >
                          Book Similar
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flight-error">
                      <p>Flight information unavailable</p>
                      <div className="booking-actions">
                        <Link
                          to={`/booking-confirmation/${booking.booking_id}`}
                          className="action-btn primary"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link to="/flights" className="quick-action-btn primary">
          Book New Flight
        </Link>
        <Link to="/profile" className="quick-action-btn secondary">
          Manage Profile
        </Link>
      </div>
    </div>
  );
};

export default BookingHistory;
