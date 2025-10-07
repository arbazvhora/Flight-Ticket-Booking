import url from "../API/axiosClient";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUserId } from "../../Utils/AuthUtils";
import BookingStateManager from "../../Utils/BookingStateManager";
import "../../Styles/Seat.css";

const SeatPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [bookingInfo, setBookingInfo] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState({});
  const [currentPassengerIndex, setCurrentPassengerIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const seatConfig = {
    business: {
      rows: Array.from({ length: 4 }, (_, i) => i + 1),
      seatsPerRow: ["A", "B", "C", "D", "E", "F"],
      price: 2500,
    },
    economy: {
      rows: Array.from({ length: 26 }, (_, i) => i + 5),
      seatsPerRow: ["A", "B", "C", "D", "E", "F"],
      price: 0,
    },
  };

  const [occupiedSeats, setOccupiedSeats] = useState(new Set());

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Load data only once when component mounts or bookingId changes
  useEffect(() => {
    if (bookingId) {
      loadBookingData();
    }

    // Cleanup function - clear localStorage when unmounting
    return () => {
      console.log("SeatPage unmounting - cleaning up");
    };
  }, [bookingId]);

  const loadBookingData = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("=== Loading booking data for:", bookingId, "===");

      // Load booking information
      const bookingResponse = await url.get(`/booking/${bookingId}`);
      const booking = bookingResponse.data.booking;

      if (!booking) {
        throw new Error("Booking not found");
      }

      console.log("Booking loaded:", booking);
      setBookingInfo(booking);

      // Inside loadBookingData, after setBookingInfo(booking);
      if (booking?.flight_id) {
        try {
          const occupiedResponse = await url.get(
            `/passenger/flight/${booking.flight_id}/occupied-seats`
          );
          if (occupiedResponse.data.success) {
            const occupied = occupiedResponse.data.occupiedSeats || [];
            setOccupiedSeats(new Set(occupied));
            console.log(
              `Loaded ${occupied.length} occupied seats from backend`
            );
          } else {
            throw new Error("Failed to fetch occupied seats");
          }
        } catch (err) {
          console.error("Error fetching occupied seats:", err);
          setError(
            "Unable to load occupied seats. Availability may not be accurate."
          );
        }
      } else {
        console.warn("No flight_id available for fetching occupied seats");
      }

      // Remove the explicit setOccupiedSeats(new Set()); line at the end of loadBookingData

      // Load passengers for THIS specific booking
      const passengerResponse = await url.get(`/passenger/get/${bookingId}`);
      const passengerData = passengerResponse.data.passengers || [];

      console.log("Passengers loaded:", passengerData.length, "passengers");

      if (passengerData.length === 0) {
        throw new Error("No passengers found. Please add passengers first.");
      }

      // CRITICAL: Set passengers state - this should be the only place
      setPassengers(passengerData);

      // Now validate and restore seat selections
      const validatedSeats = validateAndRestoreSeatSelections(passengerData);

      console.log("Validated seats:", validatedSeats);

      // CRITICAL: Set selectedSeats state - this should be the only place
      setSelectedSeats(validatedSeats);

      // Set current passenger to first without a seat
      const firstUnassigned = passengerData.findIndex((p) => {
        const passengerId = p.passenger_id || p.id;
        const hasSeat = Object.values(validatedSeats).includes(passengerId);
        return !hasSeat;
      });

      setCurrentPassengerIndex(firstUnassigned >= 0 ? firstUnassigned : 0);
    } catch (error) {
      console.error("Error loading booking data:", error);

      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError(
          "Cannot connect to server. Please ensure the backend is running on port 8100."
        );
      } else if (error.response?.status === 404) {
        setError("Booking not found. Please check your booking ID.");
      } else if (error.response?.status === 403) {
        setError("You don't have permission to view this booking.");
      } else {
        setError(error.message || "Failed to load booking data");
      }
    } finally {
      setLoading(false);
    }
  };

  const validateAndRestoreSeatSelections = (passengerData) => {
    console.log("=== Validating seat selections ===");
    const passengerCount = passengerData.length;
    console.log("Passenger count:", passengerCount);

    // Priority 1: Check if passengers already have seats saved in the database
    const hasApiSeats = passengerData.some((p) => p.seat_number);

    if (hasApiSeats) {
      console.log("Found seats in API response");
      const apiSeats = {};
      passengerData.forEach((passenger) => {
        if (passenger.seat_number) {
          const passengerId = passenger.passenger_id || passenger.id;
          apiSeats[passenger.seat_number] = passengerId;
        }
      });
      console.log("API seats:", apiSeats);
      return apiSeats;
    }

    // Priority 2: Check localStorage for saved selections
    const savedSeats = BookingStateManager.getSeatSelections(bookingId);
    console.log("localStorage seats:", savedSeats);

    if (savedSeats && typeof savedSeats === "object") {
      const seatCount = Object.keys(savedSeats).length;
      console.log("Saved seat count:", seatCount);

      // Validate: seat count should match passenger count OR be zero
      if (seatCount === 0) {
        console.log("No seats saved, starting fresh");
        return {};
      }

      if (seatCount === passengerCount) {
        // Validate: all passenger IDs in savedSeats should exist in current passengers
        const currentPassengerIds = passengerData.map(
          (p) => p.passenger_id || p.id
        );
        console.log("Current passenger IDs:", currentPassengerIds);
        console.log("Saved seat passenger IDs:", Object.values(savedSeats));

        const allSeatsValid = Object.values(savedSeats).every((id) =>
          currentPassengerIds.includes(id)
        );

        if (allSeatsValid) {
          console.log("✓ Restoring valid seats from localStorage");
          return savedSeats;
        } else {
          console.warn("✗ localStorage seat data has invalid passenger IDs");
        }
      } else {
        console.warn(
          `✗ Seat count mismatch: saved ${seatCount}, need ${passengerCount}`
        );
      }

      // Clear invalid data
      console.log("Clearing invalid localStorage seat data");
      BookingStateManager.saveSeatSelections(bookingId, {});
    }

    // Priority 3: Return empty object to start fresh
    console.log("Starting with empty seat selections");
    return {};
  };

  const getSeatType = (row) => {
    if (seatConfig.business.rows.includes(row)) return "business";
    return "economy";
  };

  const getSeatClass = (
    seatId,
    isSelected,
    isOccupied,
    isCurrentSelection = false
  ) => {
    if (isOccupied) return "seat-occupied";
    if (isCurrentSelection) return "seat-current-selection";
    if (isSelected) return "seat-selected";

    const row = parseInt(seatId);
    const seatType = getSeatType(row);

    return seatType === "business" ? "seat-business" : "seat-economy";
  };

  const handleSeatSelect = (seatId) => {
    const isOccupied = occupiedSeats.has(seatId);
    if (isOccupied || loading) return;

    const currentPassenger = passengers[currentPassengerIndex];
    if (!currentPassenger) return;

    const passengerId = currentPassenger.passenger_id || currentPassenger.id;

    setSelectedSeats((prev) => {
      const updated = { ...prev };

      // Remove passenger from any previously selected seat
      Object.keys(updated).forEach((seat) => {
        if (updated[seat] === passengerId) {
          delete updated[seat];
        }
      });

      // Assign seat to current passenger
      updated[seatId] = passengerId;

      console.log("Seat selected:", seatId, "for passenger:", passengerId);
      console.log("Total selected seats:", Object.keys(updated).length);

      // Save to localStorage immediately
      BookingStateManager.saveSeatSelections(bookingId, updated);

      return updated;
    });

    // Auto-advance to next passenger without seat
    if (currentPassengerIndex < passengers.length - 1) {
      setTimeout(() => {
        setCurrentPassengerIndex(currentPassengerIndex + 1);
      }, 500);
    }
  };

  const calculateSeatUpgrade = () => {
    let totalUpgrade = 0;
    Object.keys(selectedSeats).forEach((seatId) => {
      const row = parseInt(seatId);
      const seatType = getSeatType(row);
      if (seatType === "business") {
        totalUpgrade += seatConfig.business.price;
      }
    });
    return totalUpgrade;
  };

  const handleSubmit = async () => {
    if (Object.keys(selectedSeats).length !== passengers.length) {
      setError("Please select seats for all passengers");
      return;
    }

    setLoading(true);
    setError("");

    try {
      console.log("Submitting seat assignments for booking:", bookingId);
      console.log("Selected seats:", selectedSeats);
      console.log("Passengers:", passengers);

      const seatAssignments = passengers.map((passenger) => {
        const passengerId = passenger.passenger_id;
        const seatId = Object.keys(selectedSeats).find(
          (seat) => selectedSeats[seat] === passengerId
        );

        if (!seatId) {
          throw new Error(`No seat selected for ${passenger.full_name}`);
        }

        return {
          passenger_id: passengerId,
          seat_number: seatId,
        };
      });

      console.log("Seat assignments to submit:", seatAssignments);

      await url.put("/passenger/bulk/seats", {
        seatAssignments: seatAssignments,
      });

      console.log("Seats updated successfully");

      const upgradeAmount = calculateSeatUpgrade();
      if (upgradeAmount > 0) {
        const basePrice = parseFloat(bookingInfo.total_price || 0);
        const newTotal = basePrice + upgradeAmount;

        await url.put(`/booking/seat/${bookingId}`, {
          seat_upgrade_cost: upgradeAmount,
          total_price: newTotal,
        });
      }

      const returnBookingId = bookingInfo.return_booking_id;

      if (returnBookingId) {
        setMsg(
          "Outbound seats selected! Now select seats for return flight..."
        );
        setTimeout(() => {
          navigate(`/seat/${returnBookingId}`);
        }, 2000);
      } else {
        if (bookingInfo.is_return_flight) {
          setMsg("Return flight seats selected! Redirecting to payment...");
        } else {
          setMsg("Seats selected successfully! Redirecting to payment...");
        }

        setTimeout(() => {
          navigate(`/payment/${bookingId}`);
        }, 2000);
      }
    } catch (error) {
      console.error("Error saving seat selections:", error);
      setError(
        error.response?.data?.msg ||
          error.response?.data?.message ||
          error.message ||
          "Failed to save seat selections"
      );
    } finally {
      setLoading(false);
    }
  };

  const renderSeatMap = () => {
    const allRows = [
      ...seatConfig.business.rows,
      ...seatConfig.economy.rows,
    ].sort((a, b) => a - b);

    const currentPassenger = passengers[currentPassengerIndex];

    return (
      <div className="seat-map-container">
        <div className="seat-map-header">
          <h3>Aircraft Seat Map</h3>
          {currentPassenger && (
            <div className="current-selection">
              Selecting for: <strong>{currentPassenger.full_name}</strong>
            </div>
          )}
        </div>

        <div className="seat-legend">
          <div className="legend-item">
            <div className="legend-seat seat-business"></div>
            <span>Business Class (+₹{seatConfig.business.price})</span>
          </div>
          <div className="legend-item">
            <div className="legend-seat seat-economy"></div>
            <span>Economy Class</span>
          </div>
          <div className="legend-item">
            <div className="legend-seat seat-occupied"></div>
            <span>Occupied</span>
          </div>
          <div className="legend-item">
            <div className="legend-seat seat-selected"></div>
            <span>Selected</span>
          </div>
          <div className="legend-item">
            <div className="legend-seat seat-current-selection"></div>
            <span>Current Selection</span>
          </div>
        </div>

        <div className="aircraft-body">
          <div className="cockpit">✈️ FRONT</div>
          {allRows.map((row) => {
            const seatType = getSeatType(row);
            const seatsInRow = seatConfig[seatType].seatsPerRow;

            return (
              <div key={row} className="seat-row">
                <div className="row-number">{row}</div>

                <div className="seats-container">
                  {seatsInRow.map((letter) => {
                    const seatId = `${row}${letter}`;
                    const isOccupied = occupiedSeats.has(seatId);
                    const isSelected = selectedSeats[seatId] !== undefined;
                    const isCurrentSelection =
                      currentPassenger &&
                      selectedSeats[seatId] ===
                        (currentPassenger.passenger_id || currentPassenger.id);

                    return (
                      <React.Fragment key={letter}>
                        {((seatType === "business" && letter === "D") ||
                          (seatType === "economy" && letter === "D")) && (
                          <div className="aisle"></div>
                        )}

                        <button
                          onClick={() => handleSeatSelect(seatId)}
                          disabled={isOccupied || loading}
                          className={`seat ${getSeatClass(
                            seatId,
                            isSelected,
                            isOccupied,
                            isCurrentSelection
                          )}`}
                          title={
                            isOccupied
                              ? "Occupied"
                              : isSelected
                              ? `Selected by ${
                                  passengers.find(
                                    (p) =>
                                      (p.id || p.passenger_id) ===
                                      selectedSeats[seatId]
                                  )?.full_name || "Passenger"
                                }`
                              : `Available ${seatType} class seat`
                          }
                        >
                          {isOccupied ? "×" : letter}
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (loading && !bookingInfo) {
    return (
      <div className="seat-page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading booking information...</p>
        </div>
      </div>
    );
  }

  if (error && !bookingInfo) {
    return (
      <div className="seat-page-container">
        <div className="error-container">
          <div className="error-message">{error}</div>
          <button onClick={() => navigate("/flights")} className="btn-back">
            Back to Flights
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="seat-page-container">
      <div className="seat-page-header">
        <div className="header-info">
          <h2>Select Seats</h2>
          {bookingInfo && (
            <div className="booking-details">
              <span>Booking: {bookingInfo.pnr_number}</span>
              <span>
                {bookingInfo.flight?.departure_city} →{" "}
                {bookingInfo.flight?.arrival_city}
              </span>
              <span style={{ fontSize: "12px", color: "#666" }}>
                (Debug: {Object.keys(selectedSeats).length}/{passengers.length}{" "}
                seats selected)
              </span>
            </div>
          )}
        </div>
        <button
          onClick={() => navigate(`/passenger/${bookingId}`)}
          className="btn-back"
        >
          Back to Passengers
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {msg && <div className="success-message">{msg}</div>}

      <div className="seat-selection-layout">
        <div className="passenger-list">
          <h3>Passengers ({passengers.length})</h3>
          <div className="passenger-cards">
            {passengers.map((passenger, index) => {
              const passengerId = passenger.id || passenger.passenger_id;
              const assignedSeat = Object.keys(selectedSeats).find(
                (seat) => selectedSeats[seat] === passengerId
              );
              const seatType = assignedSeat
                ? getSeatType(parseInt(assignedSeat))
                : null;
              const isCurrentPassenger = index === currentPassengerIndex;

              return (
                <div
                  key={passengerId}
                  className={`passenger-card ${
                    isCurrentPassenger ? "current" : ""
                  } ${assignedSeat ? "completed" : ""}`}
                  onClick={() => setCurrentPassengerIndex(index)}
                >
                  <div className="passenger-info">
                    <div className="passenger-name">{passenger.full_name}</div>
                    <div className="passenger-details">
                      {passenger.passenger_type} • Age {passenger.age}
                    </div>
                  </div>

                  <div className="seat-assignment">
                    {assignedSeat ? (
                      <div className="assigned-seat">
                        <div className="seat-number">{assignedSeat}</div>
                        <div className="seat-class">
                          {seatType === "business" ? "Business" : "Economy"}
                          {seatType === "business" && (
                            <div className="upgrade-cost">
                              +₹{seatConfig.business.price}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="no-seat">
                        {isCurrentPassenger ? "Select seat" : "No seat"}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="price-summary">
            <h4>Price Summary</h4>
            <div className="price-line">
              <span>Base Price:</span>
              <span>
                ₹{parseFloat(bookingInfo?.total_price || 0).toFixed(2)}
              </span>
            </div>
            {calculateSeatUpgrade() > 0 && (
              <div className="price-line upgrade">
                <span>Seat Upgrades:</span>
                <span>₹{calculateSeatUpgrade().toFixed(2)}</span>
              </div>
            )}
            <div className="price-line total">
              <span>Total:</span>
              <span>
                ₹
                {(
                  parseFloat(bookingInfo?.total_price || 0) +
                  calculateSeatUpgrade()
                ).toFixed(2)}
              </span>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={
              loading || Object.keys(selectedSeats).length !== passengers.length
            }
            className="continue-btn"
          >
            {loading ? "Saving..." : "Continue to Payment"}
          </button>
        </div>

        <div className="seat-map-section">{renderSeatMap()}</div>
      </div>
    </div>
  );
};

export default SeatPage;
