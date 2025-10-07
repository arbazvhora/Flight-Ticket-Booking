import url from "../../API/axiosClient";
import React, { useEffect, useState } from "react";
import "../AdminStyles/AdminAirport.css";

const AdminAirport = () => {
  const [airports, setAirports] = useState([]);
  const [filteredAirports, setFilteredAirports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentAirport, setCurrentAirport] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Search state
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    airport_name: "",
    airport_code: "",
    city: "",
    country: "",
  });

  useEffect(() => {
    loadAirports();
  }, []);

  useEffect(() => {
    // Filter airports based on search term
    const filtered = airports.filter((airport) => {
      const search = searchTerm.toLowerCase();
      return (
        airport.airport_name?.toLowerCase().includes(search) ||
        airport.airport_code?.toLowerCase().includes(search) ||
        airport.city?.toLowerCase().includes(search) ||
        airport.country?.toLowerCase().includes(search) ||
        airport.id?.toString().includes(search)
      );
    });
    setFilteredAirports(filtered);
    setCurrentPage(1); // Reset to first page when searching
  }, [searchTerm, airports]);

  const loadAirports = async () => {
    setLoading(true);
    try {
      const response = await url.get("/airport/get-airports");
      setAirports(response.data.airports);
      setFilteredAirports(response.data.airports);
    } catch (error) {
      console.error("Error loading airports:", error);
      setError("Failed to load airports");
    }
    setLoading(false);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddAirport = () => {
    setEditMode(false);
    setCurrentAirport(null);
    setFormData({
      airport_name: "",
      airport_code: "",
      city: "",
      country: "",
    });
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  const handleEditAirport = (airport) => {
    setEditMode(true);
    setCurrentAirport(airport);
    setFormData({
      airport_name: airport.airport_name,
      airport_code: airport.airport_code,
      city: airport.city,
      country: airport.country,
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
      if (editMode) {
        await url.put(`/airport/update/${currentAirport.id}`, formData);
        setSuccess("Airport updated successfully!");
      } else {
        await url.post("/airport/create", formData);
        setSuccess("Airport added successfully!");
      }

      loadAirports();
      setShowModal(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("Error saving airport:", error);
      setError(error.response?.data?.msg || "Failed to save airport");
    }
    setLoading(false);
  };

  const handleDeleteAirport = async (airportId) => {
    if (!window.confirm("Are you sure you want to delete this airport?")) {
      return;
    }

    setLoading(true);
    setError("");
    try {
      await url.delete(`/airport/delete/${airportId}`);
      setSuccess("Airport deleted successfully!");
      loadAirports();
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("Error deleting airport:", error);
      setError(error.response?.data?.msg || "Failed to delete airport");
    }
    setLoading(false);
  };

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentAirports = filteredAirports.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredAirports.length / itemsPerPage);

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
    <div className="admin-airport-container">
      <div className="admin-airport-header">
        <h2>Airport Management</h2>
        <button onClick={handleAddAirport} className="btn-add">
          + Add Airport
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Search Bar */}
      <div className="search-container">
        <input
          type="text"
          placeholder="Search by ID, name, code, city, or country..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="clear-search-btn"
          >
            Clear
          </button>
        )}
      </div>

      {/* Results Info */}
      <div className="results-info">
        Showing {filteredAirports.length > 0 ? indexOfFirstItem + 1 : 0} -{" "}
        {Math.min(indexOfLastItem, filteredAirports.length)} of{" "}
        {filteredAirports.length} airports
      </div>

      {loading && !showModal ? (
        <div className="loading-message">Loading airports...</div>
      ) : (
        <>
          <div className="airport-table-container">
            <table className="airport-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Airport Name</th>
                  <th>Code</th>
                  <th>City</th>
                  <th>Country</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentAirports.length > 0 ? (
                  currentAirports.map((airport) => (
                    <tr key={airport.id}>
                      <td>{airport.id}</td>
                      <td>{airport.airport_name}</td>
                      <td>{airport.airport_code}</td>
                      <td>{airport.city}</td>
                      <td>{airport.country}</td>
                      <td>
                        <button
                          onClick={() => handleEditAirport(airport)}
                          className="btn-edit"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAirport(airport.id)}
                          className="btn-delete"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="no-results">
                      {searchTerm
                        ? "No airports found matching your search"
                        : "No airports available"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editMode ? "Edit Airport" : "Add Airport"}</h3>
              <button
                onClick={() => setShowModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Airport Name *</label>
                <input
                  type="text"
                  name="airport_name"
                  value={formData.airport_name}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter airport name"
                />
              </div>

              <div className="form-group">
                <label>Airport Code *</label>
                <input
                  type="text"
                  name="airport_code"
                  value={formData.airport_code}
                  onChange={handleInputChange}
                  required
                  maxLength="3"
                  placeholder="e.g., DEL"
                />
              </div>

              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter city"
                />
              </div>

              <div className="form-group">
                <label>Country *</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter country"
                />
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

export default AdminAirport;
