import url from "../../API/axiosClient";
import React, { useEffect, useState } from "react";
import "../AdminStyles/AdminFlight.css";

const AdminFlight = () => {
  const [flights, setFlights] = useState([]);
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentFlight, setCurrentFlight] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Backend Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalFlights: 0,
    limit: 10,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // Search and Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAirline, setFilterAirline] = useState("");
  const [filterDepartureCity, setFilterDepartureCity] = useState("");

  // For dropdown options
  const [uniqueAirlines, setUniqueAirlines] = useState([]);
  const [uniqueDepartureCities, setUniqueDepartureCities] = useState([]);

  const [formData, setFormData] = useState({
    flight_no: "",
    airline_name: "",
    departure_airport_id: "",
    arrival_airport_id: "",
    dept_time: "",
    arrv_time: "",
    price: "",
    available_economy_seats: "",
    available_business_seats: "",
  });

  useEffect(() => {
    loadFlights();
    loadAirports();
    loadFilterOptions();
  }, []);

  // BACKEND PAGINATION - Load flights from API with filters
  const loadFlights = async (resetPage = false) => {
    setLoading(true);
    setError("");

    try {
      const page = resetPage ? 1 : currentPage;
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });

      if (searchTerm) params.append("search", searchTerm);
      if (filterAirline) params.append("airline", filterAirline);
      if (filterDepartureCity) params.append("from", filterDepartureCity);

      const response = await url.get(
        `/flight/get-flights?${params.toString()}`
      );

      setFlights(response.data.flights);
      setPagination(response.data.pagination);

      if (resetPage) {
        setCurrentPage(1);
      }
    } catch (error) {
      console.error("Error loading flights:", error);
      setError("Failed to load flights");
    } finally {
      setLoading(false);
    }
  };

  const loadAirports = async () => {
    try {
      const response = await url.get("/airport/get-airports");
      setAirports(response.data.airports);
    } catch (error) {
      console.error("Error loading airports:", error);
    }
  };

  // Load filter options (all flights for dropdowns)
  const loadFilterOptions = async () => {
    try {
      const response = await url.get("/flight/get-flights?limit=1000");
      const allFlights = response.data.flights;

      const airlines = [
        ...new Set(allFlights.map((f) => f.airline_name)),
      ].sort();
      const cities = [
        ...new Set(allFlights.map((f) => f.departure_city)),
      ].sort();

      setUniqueAirlines(airlines);
      setUniqueDepartureCities(cities);
    } catch (error) {
      console.error("Error loading filter options:", error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = () => {
    loadFlights(true);
  };

  const handleAddFlight = () => {
    setEditMode(false);
    setCurrentFlight(null);
    setFormData({
      flight_no: "",
      airline_name: "",
      departure_airport_id: "",
      arrival_airport_id: "",
      dept_time: "",
      arrv_time: "",
      price: "",
      available_economy_seats: "",
      available_business_seats: "",
    });
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  const handleEditFlight = (flight) => {
    setEditMode(true);
    setCurrentFlight(flight);
    setFormData({
      flight_no: flight.flight_no,
      airline_name: flight.airline_name,
      departure_airport_id: flight.arrv_airport_id,
      arrival_airport_id: flight.dest_airport_id,
      dept_time: flight.dept_time?.slice(0, 16),
      arrv_time: flight.arrv_time?.slice(0, 16),
      price: flight.price,
      available_economy_seats: flight.available_economy_seats,
      available_business_seats: flight.available_business_seats,
    });
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const submitData = {
        flight_no: formData.flight_no,
        airline_name: formData.airline_name,
        arrv_airport_id: parseInt(formData.departure_airport_id),
        dest_airport_id: parseInt(formData.arrival_airport_id),
        dept_time: formData.dept_time,
        arrv_time: formData.arrv_time,
        price: parseFloat(formData.price),
        total_economy_seats: parseInt(formData.available_economy_seats),
        available_economy_seats: parseInt(formData.available_economy_seats),
        total_business_seats: parseInt(formData.available_business_seats),
        available_business_seats: parseInt(formData.available_business_seats),
      };

      if (editMode) {
        await url.put(`/flight/update/${currentFlight.id}`, submitData);
        setSuccess("Flight updated successfully!");
      } else {
        await url.post("/flight/create", submitData);
        setSuccess("Flight added successfully!");
      }

      loadFlights();
      loadFilterOptions(); // Refresh filter options
      setShowModal(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("Error saving flight:", error);
      setError(error.response?.data?.msg || "Failed to save flight");
    }
    setLoading(false);
  };

  const handleDeleteFlight = async (flightId) => {
    if (!window.confirm("Are you sure you want to delete this flight?")) {
      return;
    }

    setLoading(true);
    setError("");
    try {
      await url.delete(`/flight/delete/${flightId}`);
      setSuccess("Flight deleted successfully!");
      loadFlights();
      loadFilterOptions(); // Refresh filter options
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("Error deleting flight:", error);
      setError(error.response?.data?.msg || "Failed to delete flight");
    }
    setLoading(false);
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return "";
    return new Date(dateTime).toLocaleString();
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setFilterAirline("");
    setFilterDepartureCity("");
    setCurrentPage(1);
    setTimeout(() => loadFlights(true), 100);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => loadFlights(false), 100);
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    const totalPages = pagination.totalPages;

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

  const hasActiveFilters = searchTerm || filterAirline || filterDepartureCity;

  return (
    <div className="admin-flight-container">
      <div className="admin-flight-header">
        <h2>Flight Management</h2>
        <button onClick={handleAddFlight} className="btn-add">
          + Add Flight
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Search and Filter Section */}
      <div className="filter-section">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search by ID, flight number, airline, or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            className="search-input"
          />
        </div>

        <div className="filter-row">
          <select
            value={filterAirline}
            onChange={(e) => setFilterAirline(e.target.value)}
            className="filter-select"
          >
            <option value="">All Airlines</option>
            {uniqueAirlines.map((airline, idx) => (
              <option key={idx} value={airline}>
                {airline}
              </option>
            ))}
          </select>

          <select
            value={filterDepartureCity}
            onChange={(e) => setFilterDepartureCity(e.target.value)}
            className="filter-select"
          >
            <option value="">All Departure Cities</option>
            {uniqueDepartureCities.map((city, idx) => (
              <option key={idx} value={city}>
                {city}
              </option>
            ))}
          </select>

          <button
            onClick={handleSearch}
            className="btn-search"
            disabled={loading}
          >
            🔍 Search
          </button>

          {hasActiveFilters && (
            <button onClick={clearAllFilters} className="clear-filters-btn">
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Pagination Info */}
      {pagination.totalFlights > 0 && (
        <div className="results-info">
          Showing {(currentPage - 1) * 10 + 1} -{" "}
          {Math.min(currentPage * 10, pagination.totalFlights)} of{" "}
          {pagination.totalFlights} flights
          {hasActiveFilters && " (filtered)"}
        </div>
      )}

      {loading && !showModal ? (
        <div className="loading-message">Loading flights...</div>
      ) : (
        <>
          <div className="flight-table-container">
            <table className="flight-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Flight No</th>
                  <th>Airline</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Price</th>
                  <th>Economy</th>
                  <th>Business</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {flights.length > 0 ? (
                  flights.map((flight) => (
                    <tr key={flight.id}>
                      <td>{flight.id}</td>
                      <td>{flight.flight_no}</td>
                      <td>{flight.airline_name}</td>
                      <td>{flight.departure_city}</td>
                      <td>{flight.arrival_city}</td>
                      <td>{formatDateTime(flight.dept_time)}</td>
                      <td>{formatDateTime(flight.arrv_time)}</td>
                      <td>₹{flight.price}</td>
                      <td>{flight.available_economy_seats}</td>
                      <td>{flight.available_business_seats}</td>
                      <td>
                        <button
                          onClick={() => handleEditFlight(flight)}
                          className="btn-edit"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteFlight(flight.id)}
                          className="btn-delete"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="11" className="no-results">
                      {hasActiveFilters
                        ? "No flights found matching your filters"
                        : "No flights available"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Backend Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!pagination.hasPreviousPage || loading}
                className={`page-btn ${
                  !pagination.hasPreviousPage ? "disabled" : ""
                }`}
              >
                Previous
              </button>

              {getPageNumbers().map((page, index) => (
                <button
                  key={index}
                  onClick={() =>
                    typeof page === "number" && handlePageChange(page)
                  }
                  className={`page-btn ${
                    page === currentPage ? "active" : ""
                  } ${page === "..." ? "ellipsis" : ""}`}
                  disabled={page === "..." || loading}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!pagination.hasNextPage || loading}
                className={`page-btn ${
                  !pagination.hasNextPage ? "disabled" : ""
                }`}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <div className="modal-header">
              <h3>{editMode ? "Edit Flight" : "Add Flight"}</h3>
              <button
                onClick={() => setShowModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Flight Number *</label>
                  <input
                    type="text"
                    name="flight_no"
                    value={formData.flight_no}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., AI101"
                  />
                </div>

                <div className="form-group">
                  <label>Airline Name *</label>
                  <input
                    type="text"
                    name="airline_name"
                    value={formData.airline_name}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Air India"
                  />
                </div>

                <div className="form-group">
                  <label>Departure Airport *</label>
                  <select
                    name="departure_airport_id"
                    value={formData.departure_airport_id}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Airport</option>
                    {airports.map((airport) => (
                      <option key={airport.id} value={airport.id}>
                        {airport.city} ({airport.airport_code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Arrival Airport *</label>
                  <select
                    name="arrival_airport_id"
                    value={formData.arrival_airport_id}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Airport</option>
                    {airports.map((airport) => (
                      <option key={airport.id} value={airport.id}>
                        {airport.city} ({airport.airport_code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Departure Time *</label>
                  <input
                    type="datetime-local"
                    name="dept_time"
                    value={formData.dept_time}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Arrival Time *</label>
                  <input
                    type="datetime-local"
                    name="arrv_time"
                    value={formData.arrv_time}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="e.g., 5000"
                  />
                </div>

                <div className="form-group">
                  <label>Economy Seats *</label>
                  <input
                    type="number"
                    name="available_economy_seats"
                    value={formData.available_economy_seats}
                    onChange={handleInputChange}
                    required
                    min="0"
                    placeholder="e.g., 150"
                  />
                </div>

                <div className="form-group">
                  <label>Business Seats *</label>
                  <input
                    type="number"
                    name="available_business_seats"
                    value={formData.available_business_seats}
                    onChange={handleInputChange}
                    required
                    min="0"
                    placeholder="e.g., 20"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-cancel"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? "Saving..." : editMode ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFlight;
