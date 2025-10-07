import url from "../API/axiosClient";
import React, { useEffect, useState, useCallback } from "react";
import "../../Styles/Passenger.css";
import { getUserId } from "../../Utils/AuthUtils";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import BookingStateManager from "../../Utils/BookingStateManager";
// Add this import if not already present

// Add this useEffect at the top of your component, right after the state declarations

const PassengerPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [passengers, setPassengers] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bookingInfo, setBookingInfo] = useState(null);
  const [loadingBooking, setLoadingBooking] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [bookingIds, setBookingIds] = useState(null);
  const [isRoundTrip, setIsRoundTrip] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const bookingType = urlParams.get("type");

    if (bookingType === "round-trip" && bookingId === "new") {
      setIsRoundTrip(true);
      handleRoundTripBooking();
    } else if (bookingId && bookingId !== "new") {
      loadBookingInfo();
    }
  }, [location, bookingId]);
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Validation function to ensure data consistency
  const validateAndRestorePassengerData = (booking, existingApiPassengers) => {
    const requiredCount = booking.passenger_count || 1;

    // Priority 1: Use API data if it exists and matches count
    if (
      existingApiPassengers.length > 0 &&
      existingApiPassengers[0].full_name
    ) {
      if (existingApiPassengers.length === requiredCount) {
        console.log("Using valid API passengers");
        return existingApiPassengers.map((p) => ({
          full_name: p.full_name,
          age: p.age,
          gender: p.gender,
          passenger_type: p.passenger_type,
        }));
      } else {
        console.warn("API passenger count mismatch, creating new forms");
      }
    }

    // Priority 2: Check localStorage data
    const savedData = BookingStateManager.getPassengerData(bookingId);
    if (savedData && savedData.length === requiredCount) {
      // Validate each passenger has at least some data
      const hasData = savedData.some((p) => p.full_name || p.age);
      if (hasData) {
        console.log("Restoring valid passengers from localStorage");
        return savedData;
      } else {
        console.warn("localStorage data empty, clearing");
        BookingStateManager.savePassengerData(bookingId, []);
      }
    } else if (savedData && savedData.length !== requiredCount) {
      console.warn(
        `localStorage passenger count mismatch: saved ${savedData.length}, need ${requiredCount}, clearing`
      );
      BookingStateManager.savePassengerData(bookingId, []);
    }

    // Priority 3: Create fresh empty forms
    console.log("Creating new empty passenger forms");
    const initialPassengers = [];

    for (let i = 0; i < (booking.adults || 1); i++) {
      initialPassengers.push({
        full_name: "",
        age: "",
        gender: "male",
        passenger_type: "adult",
      });
    }

    for (let i = 0; i < (booking.children || 0); i++) {
      initialPassengers.push({
        full_name: "",
        age: "",
        gender: "male",
        passenger_type: "child",
      });
    }

    for (let i = 0; i < (booking.infants || 0); i++) {
      initialPassengers.push({
        full_name: "",
        age: "",
        gender: "male",
        passenger_type: "infant",
      });
    }

    // Fallback if no specific breakdown
    if (initialPassengers.length === 0) {
      for (let i = 0; i < requiredCount; i++) {
        initialPassengers.push({
          full_name: "",
          age: "",
          gender: "male",
          passenger_type: "adult",
        });
      }
    }

    return initialPassengers;
  };

  const handleRoundTripBooking = async () => {
    const flights = BookingStateManager.getFlights();
    const passengerCounts = BookingStateManager.getPassengerCounts();
    const bookingFlow = BookingStateManager.getBookingFlow();

    const outboundFlight = flights.outbound;
    const returnFlight = flights.return;
    const userId = bookingFlow?.userId;

    if (!outboundFlight || !returnFlight || !passengerCounts) {
      setError("Missing flight information. Please start over.");
      setTimeout(() => navigate("/flights"), 2000);
      return;
    }

    setLoadingBooking(true);
    setError("");

    try {
      console.log("Creating outbound booking...");

      const outboundData = {
        user_id: parseInt(userId),
        flight_id: parseInt(outboundFlight.id),
        booking_datetime: new Date().toISOString(),
        status: "pending",
        passenger_count: passengerCounts.totalPassengers,
        total_price: parseFloat(outboundFlight.totalPrice),
        adults: parseInt(passengerCounts.adults),
        children: parseInt(passengerCounts.children),
        infants: parseInt(passengerCounts.infants),
      };

      console.log("Outbound booking data:", outboundData);
      const outboundResponse = await url.post(
        "/booking/book-flight",
        outboundData
      );

      if (!outboundResponse.data.success) {
        throw new Error(
          outboundResponse.data.message || "Failed to create outbound booking"
        );
      }

      const outboundBookingId = parseInt(outboundResponse.data.booking_id);

      if (isNaN(outboundBookingId) || outboundBookingId <= 0) {
        throw new Error("Invalid outbound booking ID received");
      }

      console.log("Outbound booking created successfully:", outboundBookingId);

      const returnData = {
        outbound_booking_id: outboundBookingId,
        return_flight_id: parseInt(returnFlight.id),
        booking_datetime: new Date().toISOString(),
        status: "pending",
        passenger_count: passengerCounts.totalPassengers,
        total_price: parseFloat(returnFlight.totalPrice),
        adults: parseInt(passengerCounts.adults),
        children: parseInt(passengerCounts.children),
        infants: parseInt(passengerCounts.infants),
      };

      console.log("Return booking data:", returnData);
      const returnResponse = await url.post(
        "/booking/book-return-flight",
        returnData
      );

      if (!returnResponse.data.success) {
        throw new Error(
          returnResponse.data.message || "Failed to create return booking"
        );
      }

      const returnBookingId = parseInt(returnResponse.data.booking_id);

      if (isNaN(returnBookingId) || returnBookingId <= 0) {
        throw new Error("Invalid return booking ID received");
      }

      console.log("Return booking created successfully:", returnBookingId);

      const bookingIdsData = {
        outbound: outboundBookingId,
        return: returnBookingId,
      };

      setBookingIds(bookingIdsData);
      console.log("Booking IDs stored:", bookingIdsData);

      await loadBookingInfo(outboundBookingId);

      setMsg(
        `Round-trip bookings created successfully!\n` +
          `Outbound: ${
            outboundResponse.data.pnr_number || outboundBookingId
          }\n` +
          `Return: ${returnResponse.data.pnr_number || returnBookingId}\n` +
          `Please add passenger details.`
      );
    } catch (error) {
      console.error("Error creating round-trip booking:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.msg ||
        error.message ||
        "Failed to create booking. Please try again.";

      setError(errorMessage);

      if (error.response?.data?.details) {
        console.error("Validation errors:", error.response.data.details);
      }
    } finally {
      setLoadingBooking(false);
    }
  };

  const loadBookingInfo = async (id = bookingId) => {
    try {
      setLoadingBooking(true);
      setError("");

      const response = await url.get(`/booking/${id}`);
      const booking = response.data.booking || response.data;
      setBookingInfo(booking);

      const passengerCount = booking.passenger_count || 1;

      // Check if passengers already exist in API
      const passengersResponse = await url.get(`/passenger/get/${id}`);
      const existingPassengers = passengersResponse.data.passengers || [];

      // Use validation function to get correct passenger data
      const validatedPassengers = validateAndRestorePassengerData(
        booking,
        existingPassengers
      );

      // IMPORTANT: Always set to validated passengers, never append
      setPassengers(validatedPassengers);

      setLoadingBooking(false);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data?.msg ||
          "Failed to load booking information"
      );
      setLoadingBooking(false);
    }
  };

  const validateField = (index, field, value) => {
    const errorKey = `${index}_${field}`;

    if (field === "full_name" && !value.trim()) {
      setFieldErrors((prev) => ({ ...prev, [errorKey]: `Required` }));
    } else if (field === "age") {
      const age = parseInt(value);
      if (!age || age < 1 || age > 120) {
        setFieldErrors((prev) => ({
          ...prev,
          [errorKey]: `Valid age required`,
        }));
      } else {
        setFieldErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[errorKey];
          return newErrors;
        });
      }
    } else {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };

  const debounce = (func, wait) => {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  const debouncedValidateField = useCallback(
    debounce((index, field, value) => {
      validateField(index, field, value);
    }, 300),
    []
  );

  const handlePassengerChange = (index, field, value) => {
    const updatedPassengers = [...passengers];
    updatedPassengers[index][field] = value;

    if (field === "age" && value) {
      const age = parseInt(value);
      if (age < 2) {
        updatedPassengers[index].passenger_type = "infant";
      } else if (age >= 2 && age < 12) {
        updatedPassengers[index].passenger_type = "child";
      } else if (age >= 12) {
        updatedPassengers[index].passenger_type = "adult";
      }
    }

    setPassengers(updatedPassengers);
    setError("");

    BookingStateManager.savePassengerData(bookingId, updatedPassengers);

    debouncedValidateField(index, field, value);
  };

  const getCompletedPassengers = () => {
    return passengers.filter((p) => p.full_name.trim() && p.age).length;
  };

  const getProgressPercentage = () => {
    if (!bookingInfo?.passenger_count) return 0;
    return (getCompletedPassengers() / bookingInfo.passenger_count) * 100;
  };

  const fillAllGender = (gender) => {
    const updated = passengers.map((p) => ({ ...p, gender }));
    setPassengers(updated);
    BookingStateManager.savePassengerData(bookingId, updated);
  };

  const clearAllForms = () => {
    const cleared = passengers.map((p) => ({
      ...p,
      full_name: "",
      age: "",
      gender: "male",
      passenger_type: "adult",
    }));
    setPassengers(cleared);
    setFieldErrors({});
    BookingStateManager.savePassengerData(bookingId, cleared);
  };

  const validateForm = () => {
    const errors = [];
    setFieldErrors({});

    const requiredPassengerCount = bookingInfo?.passenger_count;
    if (!requiredPassengerCount) {
      setError(
        "Booking information is not loaded properly. Please refresh the page."
      );
      return false;
    }

    if (passengers.length !== requiredPassengerCount) {
      setError(
        `Exactly ${requiredPassengerCount} passenger(s) required. Currently have ${passengers.length}.`
      );
      return false;
    }

    passengers.forEach((passenger, index) => {
      const passengerNum = index + 1;

      if (!passenger.full_name.trim()) {
        errors.push(`Passenger ${passengerNum}: Full name is required`);
      }

      const age = parseInt(passenger.age);
      if (!age || age < 1 || age > 120) {
        errors.push(`Passenger ${passengerNum}: Valid age (1-120) is required`);
      }

      if (age && age < 2 && passenger.passenger_type !== "infant") {
        errors.push(
          `Passenger ${passengerNum}: Children under 2 must be marked as infant`
        );
      } else if (
        age &&
        age >= 2 &&
        age < 12 &&
        passenger.passenger_type === "infant"
      ) {
        errors.push(
          `Passenger ${passengerNum}: Children 2+ cannot be marked as infant`
        );
      } else if (age && age >= 12 && passenger.passenger_type !== "adult") {
        errors.push(
          `Passenger ${passengerNum}: Passengers 12+ must be marked as adult`
        );
      }
    });

    if (errors.length > 0) {
      setError(errors[0]);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bookingInfo || !bookingInfo.passenger_count) {
      setError("Booking information is not loaded. Please refresh the page.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");
    setMsg("");

    try {
      // Check if passengers already exist in the database
      const existingPassengersResponse = await url.get(
        `/passenger/get/${bookingId}`
      );
      const existingPassengers =
        existingPassengersResponse.data.passengers || [];

      // If passengers with full names already exist, skip creation entirely
      const hasExistingPassengers =
        existingPassengers.length > 0 &&
        existingPassengers.some(
          (p) => p.full_name && p.full_name.trim() !== ""
        );

      if (hasExistingPassengers) {
        console.log("Passengers already exist in database, skipping creation");
        setMsg(
          "Passenger details already saved. Proceeding to seat selection..."
        );

        // CRITICAL: Do NOT submit to API again, just navigate
        setTimeout(() => {
          if (isRoundTrip && bookingIds) {
            navigate(`/seat/${bookingIds.outbound}`);
          } else {
            navigate(`/seat/${bookingId}`);
          }
        }, 1000);
        return; // EXIT HERE - don't continue to API calls below
      }

      // Only create passengers if they don't exist
      const passengersData = passengers.map((passenger) => ({
        full_name: passenger.full_name.trim(),
        age: parseInt(passenger.age),
        gender: passenger.gender,
        passenger_type: passenger.passenger_type,
        seat_number: null,
      }));

      console.log("Submitting NEW passengers:", passengersData);

      if (isRoundTrip && bookingIds) {
        await url.post("/passenger/bulk/create", {
          booking_id: parseInt(bookingIds.outbound),
          passengers: passengersData,
        });

        await url.post("/passenger/bulk/create", {
          booking_id: parseInt(bookingIds.return),
          passengers: passengersData,
        });

        setMsg("Passengers added to both flights successfully!");
        setTimeout(() => navigate(`/seat/${bookingIds.outbound}`), 1500);
      } else {
        await url.post("/passenger/bulk/create", {
          booking_id: parseInt(bookingId),
          passengers: passengersData,
        });

        setMsg(`${passengers.length} passenger(s) added successfully!`);
        setTimeout(() => navigate(`/seat/${bookingId}`), 1500);
      }
    } catch (err) {
      console.error("Error adding passengers:", err);
      const errorMessage =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        "Error adding passengers. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Cleanup on unmount - save current state
  useEffect(() => {
    return () => {
      if (passengers.length > 0 && bookingId) {
        BookingStateManager.savePassengerData(bookingId, passengers);
      }
    };
  }, [passengers, bookingId]);

  if (loadingBooking) {
    return (
      <div className="passenger-container">
        <div className="passenger-card">
          <div className="loading-booking">
            <div className="loading-spinner"></div>
            <p>Loading booking information...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !bookingInfo) {
    return (
      <div className="passenger-container">
        <div className="passenger-card">
          <div className="error-message">
            {error}
            <button
              onClick={() => navigate("/flights")}
              className="btn-back"
              style={{ marginLeft: "10px" }}
            >
              Back to Flights
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="passenger-container">
      <div className="passenger-card">
        <div className="passenger-header">
          <div>
            <h2 className="passenger-title">Passenger Details</h2>
            {bookingInfo && (
              <div className="booking-info">
                <div>
                  Booking: <strong>{bookingInfo.pnr_number}</strong>
                </div>
                {bookingIds && (
                  <div
                    className="round-trip-info"
                    style={{
                      padding: "10px",
                      backgroundColor: "#e3f2fd",
                      borderRadius: "5px",
                      marginTop: "10px",
                    }}
                  >
                    <strong>Round-Trip Booking</strong>
                    <div>Outbound ID: {bookingIds.outbound}</div>
                    <div>Return ID: {bookingIds.return}</div>
                  </div>
                )}
                <div>
                  Flight: {bookingInfo.flight?.departure_city} →{" "}
                  {bookingInfo.flight?.arrival_city}
                </div>
                <div>
                  Required: <strong>{bookingInfo.passenger_count}</strong>
                </div>
                <div>
                  Adults: <strong>{bookingInfo.adults}</strong>
                </div>
                <div>
                  Children: <strong>{bookingInfo.children}</strong>
                </div>
                <div>
                  Infants: <strong>{bookingInfo.infants}</strong>
                </div>
              </div>
            )}
          </div>
          <button onClick={() => navigate("/flights")} className="btn-back">
            Back to Flights
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {msg && <div className="success-message">{msg}</div>}

        <form
          onSubmit={handleSubmit}
          className={`passenger-form ${loading ? "submitting" : ""}`}
        >
          <div className="progress-summary">
            <div className="progress-text">
              Completed: {getCompletedPassengers()} of{" "}
              {bookingInfo?.passenger_count} passengers
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${getProgressPercentage()}%` }}
              ></div>
            </div>
          </div>

          {passengers.length > 1 && (
            <div className="bulk-actions">
              <button
                type="button"
                className="btn-bulk"
                onClick={() => fillAllGender("male")}
              >
                All Male
              </button>
              <button
                type="button"
                className="btn-bulk"
                onClick={() => fillAllGender("female")}
              >
                All Female
              </button>
              <button
                type="button"
                className="btn-bulk"
                onClick={clearAllForms}
              >
                Clear All
              </button>
            </div>
          )}

          <div className="passengers-grid">
            {passengers.map((passenger, index) => (
              <div key={index} className="passenger-item">
                <div className="passenger-item-header">
                  <h3 className="passenger-item-title">
                    <span className="passenger-number">{index + 1}</span>
                    Passenger {index + 1}
                  </h3>
                </div>

                <div className="passenger-form-grid">
                  <div>
                    <div className="passenger-main-info">
                      <div className="input-group">
                        <label>Full Name</label>
                        <input
                          placeholder="Enter full name"
                          value={passenger.full_name}
                          onChange={(e) =>
                            handlePassengerChange(
                              index,
                              "full_name",
                              e.target.value
                            )
                          }
                          className={`form-input ${
                            fieldErrors[`${index}_full_name`] ? "error" : ""
                          }`}
                          disabled={loading}
                          required
                        />
                        {fieldErrors[`${index}_full_name`] && (
                          <div className="field-error">
                            {fieldErrors[`${index}_full_name`]}
                          </div>
                        )}
                      </div>

                      <div className="input-group">
                        <label>Age</label>
                        <input
                          placeholder="Age"
                          type="number"
                          min="1"
                          max="120"
                          value={passenger.age}
                          onChange={(e) =>
                            handlePassengerChange(index, "age", e.target.value)
                          }
                          className={`form-input ${
                            fieldErrors[`${index}_age`] ? "error" : ""
                          }`}
                          disabled={loading}
                          required
                        />
                        {fieldErrors[`${index}_age`] && (
                          <div className="field-error">
                            {fieldErrors[`${index}_age`]}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="passenger-secondary-info">
                      <div className="input-group optional">
                        <label>Gender</label>
                        <select
                          value={passenger.gender}
                          onChange={(e) =>
                            handlePassengerChange(
                              index,
                              "gender",
                              e.target.value
                            )
                          }
                          className="form-select"
                          disabled={loading}
                        >
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      <div className="input-group optional">
                        <label>Type</label>
                        <select
                          value={passenger.passenger_type}
                          onChange={(e) =>
                            handlePassengerChange(
                              index,
                              "passenger_type",
                              e.target.value
                            )
                          }
                          className="form-select"
                          disabled={loading}
                        >
                          <option value="adult">Adult (12+)</option>
                          <option value="child">Child (2-11)</option>
                          <option value="infant">Infant (0-1)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={
                loading ||
                !bookingInfo?.passenger_count ||
                getCompletedPassengers() < (bookingInfo?.passenger_count || 0)
              }
              className="btn-submit"
            >
              {loading
                ? "Adding Passengers..."
                : `Continue with ${passengers.length} Passenger${
                    passengers.length > 1 ? "s" : ""
                  }`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PassengerPage;
