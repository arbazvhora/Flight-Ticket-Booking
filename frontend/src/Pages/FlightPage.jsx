import url from "../API/axiosClient";
import React, { useEffect, useState } from "react";
import "../../Styles/Flight.css";
import { useNavigate, useLocation } from "react-router-dom";
import { getUserId } from "../../Utils/AuthUtils";
import { formatDateTime } from "../../Utils/DateUtils";
import BookingStateManager from "../../Utils/BookingStateManager";

const FlightPage = () => {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sortBy, setSortBy] = useState("price");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [tripType, setTripType] = useState("one-way");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showPassengers, setShowPassengers] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalFlights: 0,
    limit: 10,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const navigate = useNavigate();
  const location = useLocation();
  const passengerRef = React.useRef(null);

  const indianCities = [
    "Delhi",
    "Mumbai",
    "Bengaluru",
    "Ahmedabad",
    "Kolkata",
    "Hyderabad",
    "Kochi",
    "Chennai",
    "Pune",
    "Goa",
    "Jaipur",
    "Guwahati",
    "Thiruvananthapuram",
    "Kozhikode",
    "Lucknow",
    "Chandigarh",
    "Coimbatore",
    "Indore",
    "Bhubaneswar",
    "Nagpur",
    "Srinagar",
    "Leh",
    "Siliguri",
    "Varanasi",
    "Udaipur",
    "Jodhpur",
    "Amritsar",
    "Mangaluru",
    "Port Blair",
    "Manali",
    "Dehradun",
    "Shimla",
    "Imphal",
    "Dibrugarh",
    "Patna",
    "Ranchi",
    "Visakhapatnam",
    "Madurai",
    "Tirupati",
    "Vijayawada",
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setDepartureDate("");
  }, []);

  // Remove automatic load on mount
  // useEffect(() => {
  //   loadFlights();
  //   setHasSearched(true);
  // }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        passengerRef.current &&
        !passengerRef.current.contains(event.target)
      ) {
        setShowPassengers(false);
      }
    };

    if (showPassengers) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showPassengers]);

  useEffect(() => {
    if (location.state) {
      const {
        searchFrom: fromCity,
        searchTo: toCity,
        departureDate: depDate,
        returnDate: retDate,
        tripType: tType,
        adults: adultCount,
        children: childCount,
        infants: infantCount,
      } = location.state;

      if (fromCity) setSearchFrom(fromCity);
      if (toCity) setSearchTo(toCity);
      if (depDate) setDepartureDate(depDate);
      if (retDate) setReturnDate(retDate);
      if (tType) setTripType(tType);
      if (adultCount) setAdults(adultCount);
      if (childCount) setChildren(childCount);
      if (infantCount) setInfants(infantCount);

      if (toCity || fromCity) {
        setHasSearched(true);
        // Auto-trigger search if location state exists
        setTimeout(() => loadFlights(true), 100);
        window.history.replaceState({}, document.title);
      }
    }
  }, [location.state]);

  const getTotalPassengers = () => adults + children + infants;

  // BACKEND PAGINATION - Load flights from API with filters
  const loadFlights = async (resetPage = false) => {
    setLoading(true);
    setError("");

    try {
      const page = resetPage ? 1 : currentPage;
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        sort_by: sortBy,
      });

      // Only add filters if they have values
      if (searchFrom && searchFrom.trim()) params.append("from", searchFrom);
      if (searchTo && searchTo.trim()) params.append("to", searchTo);

      // IMPORTANT: Only add departure_date if user actually selected one
      if (departureDate && departureDate.trim()) {
        params.append("departure_date", departureDate);
      }

      if (minPrice && minPrice.trim()) params.append("min_price", minPrice);
      if (maxPrice && maxPrice.trim()) params.append("max_price", maxPrice);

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
      setError(error.response?.data?.msg || "Error loading flights");
    } finally {
      setLoading(false);
    }
  };
  const getFareMultiplier = (passengerType) => {
    switch (passengerType) {
      case "adult":
        return 1.0;
      case "child":
        return 0.75;
      case "infant":
        return 0.1;
      default:
        return 1.0;
    }
  };

  const calculateTotalPrice = (basePrice, adults, children, infants) => {
    return (
      basePrice * adults * getFareMultiplier("adult") +
      basePrice * children * getFareMultiplier("child") +
      basePrice * infants * getFareMultiplier("infant")
    );
  };

  const bookFlight = async (
    flight,
    seatClass = "economy",
    isReturnFlight = false
  ) => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      setError("Please login to book a flight");
      navigate("/login");
      return;
    }

    const userId = getUserId();
    if (!userId) {
      setError("Authentication error. Please login again.");
      navigate("/login");
      return;
    }

    if (userId.roles === "admin") {
      setError("You are not authorized to book flights");
      navigate("/login");
      return;
    }

    const totalPassengers = getTotalPassengers();
    if (totalPassengers === 0) {
      setError("Please select at least one passenger");
      return;
    }

    if (
      flight.available_economy_seats + flight.available_business_seats <
      totalPassengers
    ) {
      setError(
        "Not enough seats available for the selected number of passengers"
      );
      return;
    }

    if (tripType === "round-trip" && !isReturnFlight) {
      if (!returnDate) {
        setError("Please select a return date for round-trip");
        return;
      }

      BookingStateManager.saveFlights({
        ...flight,
        seatClass,
        totalPrice: calculateTotalPrice(
          flight.price,
          adults,
          children,
          infants
        ),
      });
      BookingStateManager.savePassengerCounts({
        adults,
        children,
        infants,
        totalPassengers,
      });
      BookingStateManager.saveBookingFlow({
        userId,
        tripType: "round-trip",
        stage: "selecting-return",
      });

      setSuccess("Outbound flight selected! Now select your return flight.");
      setDepartureDate(returnDate);
      const tempFrom = searchFrom;
      setSearchFrom(searchTo);
      setSearchTo(tempFrom);
      BookingStateManager.updateBookingStage("selecting-return");
      loadFlights(true);
      return;
    }

    if (
      tripType === "round-trip" &&
      BookingStateManager.getBookingStage() === "selecting-return"
    ) {
      const flights = BookingStateManager.getFlights();
      BookingStateManager.saveFlights(flights.outbound, {
        ...flight,
        seatClass,
        totalPrice: calculateTotalPrice(
          flight.price,
          adults,
          children,
          infants
        ),
      });

      BookingStateManager.updateBookingStage("passenger-entry");
      navigate("/passenger/new?type=round-trip");
      return;
    }

    setBookingLoading(true);
    setError("");

    try {
      const bookingData = {
        user_id: parseInt(userId),
        flight_id: parseInt(flight.id),
        booking_datetime: new Date().toISOString(),
        pnr_number: `PNR${Date.now()}`,
        status: "pending",
        passenger_count: totalPassengers,
        total_price: calculateTotalPrice(
          flight.price,
          adults,
          children,
          infants
        ),
        adults,
        children,
        infants,
      };

      const response = await url.post("/booking/book-flight", bookingData);

      if (response.data.success) {
        const bookingId = Number(response.data.booking_id);
        if (isNaN(bookingId)) {
          throw new Error("Invalid booking ID received");
        }

        BookingStateManager.savePassengerCounts({
          adults,
          children,
          infants,
          totalPassengers,
        });
        navigate(`/passenger/${bookingId}`);
      } else {
        setError(response.data.message || "Booking failed");
      }
    } catch (error) {
      console.error("Error booking flight:", error);
      setError(
        error.response?.data?.msg ||
          error.response?.data?.message ||
          error.message ||
          "Error booking flight"
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSearch = () => {
    setHasSearched(true);
    setShowPassengers(false);
    loadFlights(true);
  };

  const handleViewAllFlights = () => {
    setHasSearched(true);
    setSearchFrom("");
    setSearchTo("");
    setMinPrice("");
    setMaxPrice("");
    loadFlights(true);
  };

  const clearSearch = () => {
    BookingStateManager.clearBookingFlow();
    setSearchFrom("");
    setSearchTo("");
    setDepartureDate(""); // Clear the date
    setReturnDate("");
    setTripType("one-way");
    setError("");
    setSuccess("");
    setMaxPrice("");
    setMinPrice("");
    setSortBy("price");
    setAdults(1);
    setChildren(0);
    setInfants(0);
    setHasSearched(false);
    setFlights([]);
    setCurrentPage(1);
    setPagination({
      currentPage: 1,
      totalPages: 1,
      totalFlights: 0,
      limit: 10,
      hasNextPage: false,
      hasPreviousPage: false,
    });
  };
  const getFlightStatus = (flight) => {
    const now = new Date();
    const deptTime = new Date(flight.dept_time);
    const hoursDiff = (deptTime - now) / (1000 * 60 * 60);

    if (hoursDiff < 0) return { status: "Departed", color: "gray" };
    if (hoursDiff < 2) return { status: "Boarding", color: "orange" };
    if (hoursDiff < 4) return { status: "On Time", color: "green" };
    return { status: "Scheduled", color: "blue" };
  };

  const getFlightDuration = (flight) => {
    const departure = new Date(flight.dept_time);
    const arrival = new Date(flight.arrv_time);
    const durationMs = arrival - departure;
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const setDateHelper = (daysOffset = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    const dateString = date.toISOString().split("T")[0];
    setDepartureDate(dateString);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => loadFlights(false), 100);
  };

  const handleSortChange = (newSortBy) => {
    setSortBy(newSortBy);
    setCurrentPage(1);
    if (hasSearched) {
      setTimeout(() => loadFlights(true), 100);
    }
  };

  const styles = {
    searchCard: {
      background: "white",
      borderRadius: "24px",
      padding: "32px",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.12)",
      animation: "fadeInUp 0.8s ease-out 0.2s backwards",
      border: "1px solid rgba(0, 0, 0, 0.05)",
    },
    tripTypeContainer: {
      display: "flex",
      gap: "16px",
      marginBottom: "32px",
      background: "#f9fafb",
      padding: "8px",
      borderRadius: "12px",
    },
    tripTypeButton: {
      flex: 1,
      padding: "14px 24px",
      borderRadius: "8px",
      fontWeight: "600",
      border: "none",
      cursor: "pointer",
      transition: "all 0.3s",
      fontSize: "15px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
    },
    tripTypeIcon: {
      fontSize: "18px",
    },
    tripTypeActive: {
      background: "linear-gradient(135deg, #ff6b00, #ff8c00)",
      color: "white",
      boxShadow: "0 4px 12px rgba(255, 107, 0, 0.3)",
    },
    tripTypeInactive: {
      background: "transparent",
      color: "#6b7280",
    },
    inputGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "20px",
      marginBottom: "32px",
    },
    inputWrapper: {
      position: "relative",
    },
    inputLabel: {
      display: "block",
      fontSize: "13px",
      fontWeight: "600",
      color: "#374151",
      marginBottom: "8px",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    inputContainer: {
      position: "relative",
    },
    inputIcon: {
      position: "absolute",
      left: "16px",
      top: "50%",
      transform: "translateY(-50%)",
      fontSize: "20px",
      zIndex: 1,
    },
    input: {
      width: "100%",
      padding: "16px 16px 16px 50px",
      background: "#f9fafb",
      border: "2px solid #e5e7eb",
      borderRadius: "12px",
      color: "#1f2937",
      fontSize: "15px",
      outline: "none",
      transition: "all 0.3s",
      boxSizing: "border-box",
      fontWeight: "500",
    },
    passengerDropdown: {
      position: "absolute",
      top: "calc(100% + 8px)",
      left: 0,
      right: 0,
      background: "white",
      borderRadius: "12px",
      padding: "20px",
      boxShadow: "0 12px 32px rgba(0, 0, 0, 0.15)",
      border: "1px solid #e5e7eb",
      zIndex: 20,
      animation: "fadeInUp 0.3s ease-out",
    },
    passengerRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "12px 0",
      borderBottom: "1px solid #f3f4f6",
    },
    passengerLabel: {
      fontSize: "15px",
      fontWeight: "600",
      color: "#1f2937",
    },
    passengerSubLabel: {
      fontSize: "12px",
      color: "#9ca3af",
      marginTop: "2px",
    },
    passengerControls: {
      display: "flex",
      alignItems: "center",
      gap: "16px",
    },
    counterButton: {
      width: "36px",
      height: "36px",
      borderRadius: "8px",
      background: "#f3f4f6",
      border: "none",
      color: "#1f2937",
      cursor: "pointer",
      fontSize: "20px",
      fontWeight: "bold",
      transition: "all 0.3s",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    counterValue: {
      width: "32px",
      textAlign: "center",
      color: "#1f2937",
      fontWeight: "600",
      fontSize: "16px",
    },
    buttonContainer: {
      display: "flex",
      gap: "16px",
    },
    searchButton: {
      flex: 1,
      background: "linear-gradient(135deg, #ff6b00, #ff8c00)",
      color: "white",
      fontWeight: "bold",
      padding: "18px 40px",
      borderRadius: "12px",
      border: "none",
      fontSize: "16px",
      cursor: "pointer",
      transition: "all 0.3s",
      boxShadow: "0 8px 16px rgba(255, 107, 0, 0.2)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
    },
    viewAllButton: {
      flex: 1,
      background: "linear-gradient(135deg, #2563eb, #3b82f6)",
      color: "white",
      fontWeight: "bold",
      padding: "18px 40px",
      borderRadius: "12px",
      border: "none",
      fontSize: "16px",
      cursor: "pointer",
      transition: "all 0.3s",
      boxShadow: "0 8px 16px rgba(37, 99, 235, 0.2)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
    },
    clearButton: {
      padding: "18px 32px",
      background: "#f3f4f6",
      color: "#374151",
      fontWeight: "600",
      borderRadius: "12px",
      border: "none",
      fontSize: "16px",
      cursor: "pointer",
      transition: "all 0.3s",
    },
  };

  return (
    <div className="flight-container">
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div className="flight-card">
        <div className="flight-header">
          <h2 className="flight-title">Search Flights</h2>
          {hasSearched && (
            <button
              onClick={() => loadFlights(false)}
              disabled={loading}
              className="btn-refresh"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {BookingStateManager.getBookingStage() === "selecting-return" && (
          <div
            className="return-flight-banner"
            style={{
              padding: "15px",
              backgroundColor: "#e3f2fd",
              border: "2px solid #2196f3",
              borderRadius: "8px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong style={{ fontSize: "18px", color: "#1976d2" }}>
                  Step 2: Select Return Flight
                </strong>
                <p style={{ margin: "5px 0 0 0", color: "#555" }}>
                  You've selected your outbound flight. Now choose your return
                  flight.
                </p>
              </div>
              <button
                onClick={() => {
                  BookingStateManager.clearBookingFlow();
                  setSuccess("");
                  clearSearch();
                }}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#fff",
                  border: "1px solid #2196f3",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div style={styles.searchCard}>
          <div style={styles.tripTypeContainer}>
            <button
              onClick={() => setTripType("one-way")}
              style={{
                ...styles.tripTypeButton,
                ...(tripType === "one-way"
                  ? styles.tripTypeActive
                  : styles.tripTypeInactive),
              }}
              disabled={
                BookingStateManager.getBookingStage() === "selecting-return"
              }
            >
              <span style={styles.tripTypeIcon}>→</span>
              One Way
            </button>
            <button
              onClick={() => setTripType("round-trip")}
              style={{
                ...styles.tripTypeButton,
                ...(tripType === "round-trip"
                  ? styles.tripTypeActive
                  : styles.tripTypeInactive),
              }}
              disabled={
                BookingStateManager.getBookingStage() === "selecting-return"
              }
            >
              <span style={styles.tripTypeIcon}>⇄</span>
              Round Trip
            </button>
          </div>

          <div style={styles.inputGrid}>
            <div style={styles.inputWrapper}>
              <label style={styles.inputLabel}>From</label>
              <div style={styles.inputContainer}>
                <span style={styles.inputIcon}>🛫</span>
                <input
                  type="text"
                  placeholder="Delhi, Mumbai, Bangalore..."
                  value={searchFrom}
                  onChange={(e) => setSearchFrom(e.target.value)}
                  style={styles.input}
                  list="from-cities"
                  disabled={bookingLoading}
                />
                <datalist id="from-cities">
                  {indianCities.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>
            </div>

            <div style={styles.inputWrapper}>
              <label style={styles.inputLabel}>To</label>
              <div style={styles.inputContainer}>
                <span style={styles.inputIcon}>🛬</span>
                <input
                  type="text"
                  placeholder="Goa, Jaipur, Kerala..."
                  value={searchTo}
                  onChange={(e) => setSearchTo(e.target.value)}
                  style={styles.input}
                  list="to-cities"
                  disabled={bookingLoading}
                />
                <datalist id="to-cities">
                  {indianCities.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>
            </div>

            <div style={styles.inputWrapper}>
              <label style={styles.inputLabel}>Departure Date</label>
              <div style={styles.inputContainer}>
                <span style={styles.inputIcon}>📅</span>
                <input
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  style={styles.input}
                  min={new Date().toISOString().split("T")[0]}
                  disabled={bookingLoading}
                />
              </div>
            </div>

            {tripType === "round-trip" && (
              <div style={styles.inputWrapper}>
                <label style={styles.inputLabel}>Return Date</label>
                <div style={styles.inputContainer}>
                  <span style={styles.inputIcon}>📅</span>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    style={styles.input}
                    min={
                      departureDate || new Date().toISOString().split("T")[0]
                    }
                    disabled={
                      bookingLoading ||
                      BookingStateManager.getBookingStage() ===
                        "selecting-return"
                    }
                  />
                </div>
              </div>
            )}

            <div style={styles.inputWrapper} ref={passengerRef}>
              <label style={styles.inputLabel}>Passengers</label>
              <div style={styles.inputContainer}>
                <span style={styles.inputIcon}>👥</span>
                <button
                  onClick={() => setShowPassengers(!showPassengers)}
                  style={{
                    ...styles.input,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                  disabled={
                    bookingLoading ||
                    BookingStateManager.getBookingStage() === "selecting-return"
                  }
                >
                  {getTotalPassengers()} Traveller
                  {getTotalPassengers() > 1 ? "s" : ""}
                </button>

                {showPassengers && (
                  <div style={styles.passengerDropdown}>
                    <div style={styles.passengerRow}>
                      <div>
                        <div style={styles.passengerLabel}>Adults</div>
                        <div style={styles.passengerSubLabel}>12+ years</div>
                      </div>
                      <div style={styles.passengerControls}>
                        <button
                          onClick={() => setAdults(Math.max(1, adults - 1))}
                          style={styles.counterButton}
                        >
                          −
                        </button>
                        <span style={styles.counterValue}>{adults}</span>
                        <button
                          onClick={() => setAdults(Math.min(9, adults + 1))}
                          style={styles.counterButton}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div style={styles.passengerRow}>
                      <div>
                        <div style={styles.passengerLabel}>Children</div>
                        <div style={styles.passengerSubLabel}>2-12 years</div>
                      </div>
                      <div style={styles.passengerControls}>
                        <button
                          onClick={() => setChildren(Math.max(0, children - 1))}
                          style={styles.counterButton}
                        >
                          −
                        </button>
                        <span style={styles.counterValue}>{children}</span>
                        <button
                          onClick={() => setChildren(Math.min(9, children + 1))}
                          style={styles.counterButton}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div style={styles.passengerRow}>
                      <div>
                        <div style={styles.passengerLabel}>Infants</div>
                        <div style={styles.passengerSubLabel}>
                          Below 2 years
                        </div>
                      </div>
                      <div style={styles.passengerControls}>
                        <button
                          onClick={() => setInfants(Math.max(0, infants - 1))}
                          style={styles.counterButton}
                        >
                          −
                        </button>
                        <span style={styles.counterValue}>{infants}</span>
                        <button
                          onClick={() =>
                            setInfants(Math.min(adults, infants + 1))
                          }
                          style={styles.counterButton}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={styles.inputWrapper}>
              <label style={styles.inputLabel}>Min Price</label>
              <div style={styles.inputContainer}>
                <span style={styles.inputIcon}>₹</span>
                <input
                  type="number"
                  placeholder="Min Price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  style={styles.input}
                  disabled={bookingLoading}
                />
              </div>
            </div>

            <div style={styles.inputWrapper}>
              <label style={styles.inputLabel}>Max Price</label>
              <div style={styles.inputContainer}>
                <span style={styles.inputIcon}>₹</span>
                <input
                  type="number"
                  placeholder="Max Price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  style={styles.input}
                  disabled={bookingLoading}
                />
              </div>
            </div>

            <div style={styles.inputWrapper}>
              <label style={styles.inputLabel}>Sort By</label>
              <div style={styles.inputContainer}>
                <span style={styles.inputIcon}>↕️</span>
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  style={styles.input}
                  disabled={bookingLoading}
                >
                  <option value="price">Price</option>
                  <option value="departure">Departure</option>
                  <option value="arrival">Arrival</option>
                  <option value="duration">Duration</option>
                </select>
              </div>
            </div>
          </div>

          <div style={styles.buttonContainer}>
            <button
              onClick={handleSearch}
              style={styles.searchButton}
              disabled={loading || bookingLoading}
              onMouseEnter={(e) => {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 12px 24px rgba(255, 107, 0, 0.3)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 8px 16px rgba(255, 107, 0, 0.2)";
              }}
            >
              <span style={styles.searchButtonIcon}>🔍</span>
              {loading ? "Searching..." : "Search Flights"}
            </button>
            <button
              onClick={handleViewAllFlights}
              style={styles.viewAllButton}
              disabled={loading || bookingLoading}
              onMouseEnter={(e) => {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 12px 24px rgba(37, 99, 235, 0.3)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 8px 16px rgba(37, 99, 235, 0.2)";
              }}
            >
              <span style={styles.searchButtonIcon}>✈️</span>
              {loading ? "Loading..." : "View All Flights"}
            </button>
            {hasSearched && (
              <button
                onClick={clearSearch}
                style={styles.clearButton}
                disabled={bookingLoading}
                onMouseEnter={(e) => (e.target.style.background = "#e5e7eb")}
                onMouseLeave={(e) => (e.target.style.background = "#f3f4f6")}
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {hasSearched && (
          <>
            <div className="quick-filters">
              <button
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("5000");
                  loadFlights(true);
                }}
                className="filter-btn"
                disabled={bookingLoading}
              >
                Under ₹5,000
              </button>
              <button
                onClick={() => {
                  setMinPrice("5000");
                  setMaxPrice("10000");
                  loadFlights(true);
                }}
                className="filter-btn"
                disabled={bookingLoading}
              >
                ₹5,000 - ₹10,000
              </button>
              <button
                onClick={() => {
                  setMinPrice("10000");
                  setMaxPrice("20000");
                  loadFlights(true);
                }}
                className="filter-btn"
                disabled={bookingLoading}
              >
                ₹10,000 - ₹20,000
              </button>
              <button
                onClick={() => {
                  setMinPrice("20000");
                  setMaxPrice("");
                  loadFlights(true);
                }}
                className="filter-btn"
                disabled={bookingLoading}
              >
                Above ₹20,000
              </button>
            </div>

            <div className="date-filters">
              <span className="date-filter-label">Quick Dates:</span>
              <button
                onClick={() => {
                  setDateHelper(0);
                  loadFlights(true);
                }}
                className="date-filter-btn"
                disabled={bookingLoading}
              >
                Today
              </button>
              <button
                onClick={() => {
                  setDateHelper(1);
                  loadFlights(true);
                }}
                className="date-filter-btn"
                disabled={bookingLoading}
              >
                Tomorrow
              </button>
              <button
                onClick={() => {
                  setDateHelper(7);
                  loadFlights(true);
                }}
                className="date-filter-btn"
                disabled={bookingLoading}
              >
                Next Week
              </button>
            </div>
          </>
        )}

        {/* Pagination Info */}
        {hasSearched && pagination.totalFlights > 0 && (
          <div
            style={{
              padding: "15px 20px",
              background: "#f9fafb",
              borderRadius: "8px",
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontSize: "14px", color: "#6b7280" }}>
              Showing <strong>{(currentPage - 1) * 10 + 1}</strong> to{" "}
              <strong>
                {Math.min(currentPage * 10, pagination.totalFlights)}
              </strong>{" "}
              of <strong>{pagination.totalFlights}</strong> flights
            </div>
            <div style={{ fontSize: "14px", color: "#6b7280" }}>
              Page <strong>{currentPage}</strong> of{" "}
              <strong>{pagination.totalPages}</strong>
            </div>
          </div>
        )}

        {hasSearched &&
          (loading ? (
            <div className="loading-message">Loading flights...</div>
          ) : flights.length === 0 ? (
            <div className="no-results">
              No flights found matching your search criteria.
              <button onClick={clearSearch} className="clear-results-btn">
                Clear search
              </button>
            </div>
          ) : (
            <div className="flight-list">
              {flights.map((flight, index) => (
                <div
                  key={flight.id}
                  className="flight-item"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flight-content">
                    <div className="flight-info">
                      <div className="flight-header-info">
                        <span className="flight-number">
                          {flight.flight_no}
                        </span>
                        <span className="airline-name">
                          {flight.airline_name}
                        </span>
                        {(() => {
                          const statusInfo = getFlightStatus(flight);
                          return (
                            <span
                              className={`status-badge status-${statusInfo.color}`}
                            >
                              {statusInfo.status}
                            </span>
                          );
                        })()}
                      </div>
                      <div className="route">
                        {flight.departure_city} → {flight.arrival_city}
                      </div>

                      <div className="time-info">
                        <div>Departure: {formatDateTime(flight.dept_time)}</div>
                        <div>Arrival: {formatDateTime(flight.arrv_time)}</div>
                        <div className="duration">
                          Duration: {getFlightDuration(flight)}
                        </div>
                      </div>
                      <div className="gate-info">
                        <div>
                          Gate:{" "}
                          {flight.gate ||
                            `A${Math.floor(Math.random() * 20) + 1}`}
                        </div>
                        <div>
                          Terminal:{" "}
                          {flight.terminal || Math.floor(Math.random() * 3) + 1}
                        </div>
                      </div>
                      <div className="seat-info">
                        <span className="seat-badge economy">
                          Economy: {flight.available_economy_seats}
                        </span>
                        <span className="seat-badge business">
                          Business: {flight.available_business_seats}
                        </span>
                      </div>
                    </div>
                    <div className="price-section">
                      <div className="per-person-price">
                        Per person: ₹{flight.price}
                      </div>
                      <div className="total-price">
                        Total: ₹
                        {calculateTotalPrice(
                          flight.price,
                          adults,
                          children,
                          infants
                        )}
                      </div>
                      <button
                        onClick={() =>
                          bookFlight(
                            flight,
                            "economy",
                            BookingStateManager.getBookingStage() ===
                              "selecting-return"
                          )
                        }
                        disabled={
                          bookingLoading ||
                          getTotalPassengers() === 0 ||
                          flight.available_economy_seats +
                            flight.available_business_seats <
                            getTotalPassengers()
                        }
                        className={`book-btn ${
                          flight.available_economy_seats +
                            flight.available_business_seats <
                          getTotalPassengers()
                            ? "disabled"
                            : ""
                        }`}
                      >
                        {bookingLoading
                          ? "Booking..."
                          : BookingStateManager.getBookingStage() ===
                            "selecting-return"
                          ? `Select Return Flight for ${getTotalPassengers()} passenger${
                              getTotalPassengers() !== 1 ? "s" : ""
                            }`
                          : tripType === "round-trip"
                          ? `Select Outbound Flight for ${getTotalPassengers()} passenger${
                              getTotalPassengers() !== 1 ? "s" : ""
                            }`
                          : `Book`}
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Backend Pagination Controls */}
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    disabled={!pagination.hasPreviousPage || loading}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    Previous
                  </button>

                  {/* Page Numbers */}
                  {(() => {
                    const pages = [];
                    const maxVisible = 5;
                    let startPage = Math.max(
                      1,
                      currentPage - Math.floor(maxVisible / 2)
                    );
                    let endPage = Math.min(
                      pagination.totalPages,
                      startPage + maxVisible - 1
                    );

                    if (endPage - startPage < maxVisible - 1) {
                      startPage = Math.max(1, endPage - maxVisible + 1);
                    }

                    if (startPage > 1) {
                      pages.push(
                        <button
                          key={1}
                          onClick={() => handlePageChange(1)}
                          disabled={loading}
                        >
                          1
                        </button>
                      );
                      if (startPage > 2) {
                        pages.push(
                          <span key="ellipsis1" style={{ padding: "0 10px" }}>
                            ...
                          </span>
                        );
                      }
                    }

                    for (let i = startPage; i <= endPage; i++) {
                      pages.push(
                        <button
                          key={i}
                          onClick={() => handlePageChange(i)}
                          className={currentPage === i ? "active" : ""}
                          disabled={loading}
                        >
                          {i}
                        </button>
                      );
                    }

                    if (endPage < pagination.totalPages) {
                      if (endPage < pagination.totalPages - 1) {
                        pages.push(
                          <span key="ellipsis2" style={{ padding: "0 10px" }}>
                            ...
                          </span>
                        );
                      }
                      pages.push(
                        <button
                          key={pagination.totalPages}
                          onClick={() =>
                            handlePageChange(pagination.totalPages)
                          }
                          disabled={loading}
                        >
                          {pagination.totalPages}
                        </button>
                      );
                    }

                    return pages;
                  })()}

                  <button
                    disabled={!pagination.hasNextPage || loading}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
};

export default FlightPage;
