import url from "../API/axiosClient";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CreditCard, Calendar, Lock, CheckCircle } from "lucide-react";
import { getUserId } from "../../Utils/AuthUtils";
import { formatDateTime } from "../../Utils/DateUtils";
import BookingStateManager from "../../Utils/BookingStateManager";
import "../../Styles/Payment.css";
// Add this import if not already present

// Add this useEffect at the top of your component, right after the state declarations

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [bookingInfo, setBookingInfo] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [flightInfo, setFlightInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
    paymentMethod: "credit_card",
    upiId: "",
    billingAddress: {
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "India",
    },
  });

  // Calculate total amount with proper error handling
  const totalAmount = useMemo(() => {
    if (!bookingInfo) return 0;

    let total = 0;

    // Add outbound booking cost
    const outboundBase = Number(bookingInfo.total_price) || 0;
    const outboundUpgrade = Number(bookingInfo.seat_upgrade_cost) || 0;
    total += outboundBase + outboundUpgrade;

    // Add return booking cost if exists
    if (bookingInfo.returnBooking) {
      const returnBase = Number(bookingInfo.returnBooking.total_price) || 0;
      const returnUpgrade =
        Number(bookingInfo.returnBooking.seat_upgrade_cost) || 0;
      total += returnBase + returnUpgrade;
    }

    console.log("Total amount calculation:", {
      outbound: outboundBase + outboundUpgrade,
      return: bookingInfo.returnBooking
        ? (Number(bookingInfo.returnBooking.total_price) || 0) +
          (Number(bookingInfo.returnBooking.seat_upgrade_cost) || 0)
        : 0,
      total,
    });

    return total;
  }, [bookingInfo]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (bookingId) {
      loadBookingData();
    }
  }, [bookingId]);

  // Restore saved payment form data (non-sensitive fields only)
  useEffect(() => {
    if (bookingId) {
      const savedForm = BookingStateManager.getPaymentForm(bookingId);
      if (savedForm) {
        setPaymentForm((prev) => ({
          ...prev,
          cardholderName: savedForm.cardholderName || prev.cardholderName,
          paymentMethod: savedForm.paymentMethod || prev.paymentMethod,
          billingAddress: {
            ...prev.billingAddress,
            ...savedForm.billingAddress,
          },
          // Don't restore sensitive data: cardNumber, cvv, upiId
        }));
      }
    }
  }, [bookingId]);

  const loadBookingData = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("Loading booking data for ID:", bookingId);

      // Load main booking
      const bookingResponse = await url.get(`/booking/${bookingId}`);
      const booking = bookingResponse.data.booking;

      if (!booking) {
        throw new Error("Booking not found");
      }

      console.log("Main booking loaded:", booking);

      // Check if this is a return flight - if so, we need the outbound booking for payment
      let outboundBooking = booking;
      let returnBooking = null;

      if (booking.is_return_flight) {
        // This is a return flight - find the outbound booking
        const allUserBookingsResponse = await url.get(
          `/booking/user/${getUserId()}`
        );
        const userBookings = allUserBookingsResponse.data.bookings || [];

        outboundBooking = userBookings.find(
          (b) => b.return_booking_id === parseInt(bookingId)
        );
        returnBooking = booking;

        if (!outboundBooking) {
          throw new Error(
            "Could not find outbound booking for this return flight"
          );
        }
      } else if (booking.return_booking_id) {
        // This is an outbound booking with a return flight
        const returnResponse = await url.get(
          `/booking/${booking.return_booking_id}`
        );
        returnBooking = returnResponse.data.booking;
      }

      // Load passengers for BOTH bookings if round-trip
      let allPassengers = [];
      const outboundPassengersResponse = await url.get(
        `/passenger/get/${outboundBooking.booking_id}`
      );
      allPassengers = outboundPassengersResponse.data.passengers || [];

      if (returnBooking) {
        const returnPassengersResponse = await url.get(
          `/passenger/get/${returnBooking.booking_id}`
        );
        allPassengers = [
          ...allPassengers,
          ...(returnPassengersResponse.data.passengers || []),
        ];
      }

      setBookingInfo(outboundBooking);
      setPassengers(allPassengers);

      // Store return booking info if exists
      if (returnBooking) {
        setBookingInfo((prev) => ({
          ...prev,
          returnBooking: returnBooking,
          isRoundTrip: true,
        }));
      }

      // Load flight information for outbound
      if (outboundBooking.flight_id) {
        const flightResponse = await url.get(
          `/flight/get-flight/${outboundBooking.flight_id}`
        );
        const outboundFlight = flightResponse.data.flight;

        if (returnBooking && returnBooking.flight_id) {
          const returnFlightResponse = await url.get(
            `/flight/get-flight/${returnBooking.flight_id}`
          );
          const returnFlight = returnFlightResponse.data.flight;

          setFlightInfo({
            outbound: outboundFlight,
            return: returnFlight,
            isRoundTrip: true,
          });
        } else {
          setFlightInfo(outboundFlight);
        }
      }
    } catch (error) {
      console.error("Error loading booking data:", error);
      setError(
        `Failed to load booking information: ${
          error.response?.data?.message || error.message
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes(".")) {
      const [parent, child] = field.split(".");
      setPaymentForm((prev) => {
        const updated = {
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value,
          },
        };
        // Auto-save non-sensitive data
        BookingStateManager.savePaymentForm(bookingId, updated);
        return updated;
      });
    } else {
      setPaymentForm((prev) => {
        const updated = {
          ...prev,
          [field]: value,
        };
        // Auto-save non-sensitive data (cardNumber, cvv, upiId are filtered in savePaymentForm)
        if (field !== "cardNumber" && field !== "cvv" && field !== "upiId") {
          BookingStateManager.savePaymentForm(bookingId, updated);
        }
        return updated;
      });
    }
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(" ") : v;
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4);
    }
    return v;
  };

  const validatePaymentForm = () => {
    const {
      cardNumber,
      expiryDate,
      cvv,
      cardholderName,
      paymentMethod,
      upiId,
    } = paymentForm;

    if (paymentMethod === "upi") {
      if (!upiId || !upiId.includes("@")) {
        setError("Please enter a valid UPI ID");
        return false;
      }
    } else {
      if (!cardNumber || cardNumber.replace(/\s/g, "").length !== 16) {
        setError("Please enter a valid 16-digit card number");
        return false;
      }
      if (!expiryDate || expiryDate.length !== 5) {
        setError("Please enter a valid expiry date (MM/YY)");
        return false;
      }
      if (!cvv || cvv.length !== 3) {
        setError("Please enter a valid 3-digit CVV");
        return false;
      }
      if (!cardholderName.trim()) {
        setError("Please enter the cardholder name");
        return false;
      }
    }
    return true;
  };

  const processPayment = async (e) => {
    e.preventDefault();
    if (!validatePaymentForm()) return;

    setLoading(true);
    setError("");

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      let backendPaymentMethod = paymentForm.paymentMethod;
      if (
        paymentForm.paymentMethod === "credit_card" ||
        paymentForm.paymentMethod === "debit_card"
      ) {
        backendPaymentMethod = "card";
      }

      const paymentData = {
        booking_id: parseInt(bookingId),
        user_id: parseInt(getUserId()),
        amount: totalAmount,
        payment_method: backendPaymentMethod,
        transaction_id: `TXN${Date.now()}`,
        status: "success",
      };

      console.log("Creating payment with data:", paymentData);
      await url.post("/payment/create", paymentData);

      // Update BOTH booking statuses to confirmed
      console.log("Updating outbound booking status to confirmed");
      await url.put(`/booking/status/${bookingInfo.booking_id}`, {
        status: "confirmed",
      });

      if (bookingInfo.returnBooking) {
        console.log("Updating return booking status to confirmed");
        await url.put(
          `/booking/status/${bookingInfo.returnBooking.booking_id}`,
          { status: "confirmed" }
        );
      }

      setPaymentSuccess(true);

      // CRITICAL: Clear ALL booking data after successful payment
      console.log("Clearing all booking data from localStorage");
      BookingStateManager.clearBookingFlow();

      setTimeout(() => {
        // Redirect to outbound booking confirmation
        navigate(`/booking-confirmation/${bookingInfo.booking_id}`);
      }, 3000);
      useEffect(() => {
        window.scrollTo(0, 0);
      }, []);
    } catch (error) {
      console.error("Payment processing error:", error);
      setError(
        `Payment failed: ${error.response?.data?.message || error.message}`
      );
    }
    setLoading(false);
  };

  // Early return for payment success
  if (paymentSuccess) {
    return (
      <div className="payment-container">
        <div className="payment-success">
          <CheckCircle size={64} color="green" />
          <h2>Payment Successful!</h2>
          <p>Your booking has been confirmed.</p>
          <p className="redirect-message">
            Redirecting to confirmation page...
          </p>
        </div>
      </div>
    );
  }

  // Early return for loading state
  if (loading && !bookingInfo) {
    return (
      <div className="payment-container">
        <div className="payment-card">
          <div className="loading-message">Loading payment information...</div>
        </div>
      </div>
    );
  }

  // Early return for error state
  if (error && !bookingInfo) {
    return (
      <div className="payment-container">
        <div className="payment-card">
          <div className="error-message">{error}</div>
          <button onClick={() => navigate("/flights")} className="back-button">
            Back to Flights
          </button>
        </div>
      </div>
    );
  }

  // Early return if essential data is missing
  if (!bookingInfo || !flightInfo) {
    return (
      <div className="payment-container">
        <div className="payment-card">
          <div className="error-message">Missing booking information</div>
          <button onClick={loadBookingData} className="retry-button">
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="payment-grid">
        {/* Payment Form */}
        <div className="payment-card">
          <div className="payment-header">
            <CreditCard size={24} />
            <h2>Payment Details</h2>
          </div>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={processPayment} className="payment-form">
            {/* Payment Method Selection */}
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <div className="payment-methods">
                <label className="payment-method-option">
                  <input
                    type="radio"
                    value="credit_card"
                    checked={paymentForm.paymentMethod === "credit_card"}
                    onChange={(e) =>
                      handleInputChange("paymentMethod", e.target.value)
                    }
                  />
                  Credit Card
                </label>
                <label className="payment-method-option">
                  <input
                    type="radio"
                    value="debit_card"
                    checked={paymentForm.paymentMethod === "debit_card"}
                    onChange={(e) =>
                      handleInputChange("paymentMethod", e.target.value)
                    }
                  />
                  Debit Card
                </label>
                <label className="payment-method-option">
                  <input
                    type="radio"
                    value="upi"
                    checked={paymentForm.paymentMethod === "upi"}
                    onChange={(e) =>
                      handleInputChange("paymentMethod", e.target.value)
                    }
                  />
                  UPI
                </label>
              </div>
            </div>

            {/* Card Details */}
            {(paymentForm.paymentMethod === "credit_card" ||
              paymentForm.paymentMethod === "debit_card") && (
              <>
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    value={paymentForm.cardNumber}
                    onChange={(e) =>
                      handleInputChange(
                        "cardNumber",
                        formatCardNumber(e.target.value)
                      )
                    }
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Expiry Date</label>
                    <div className="input-with-icon">
                      <input
                        type="text"
                        value={paymentForm.expiryDate}
                        onChange={(e) =>
                          handleInputChange(
                            "expiryDate",
                            formatExpiryDate(e.target.value)
                          )
                        }
                        placeholder="MM/YY"
                        maxLength="5"
                        className="form-input"
                        required
                      />
                      <Calendar size={16} className="input-icon" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">CVV</label>
                    <div className="input-with-icon">
                      <input
                        type="text"
                        value={paymentForm.cvv}
                        onChange={(e) =>
                          handleInputChange(
                            "cvv",
                            e.target.value.replace(/\D/g, "").slice(0, 3)
                          )
                        }
                        placeholder="123"
                        maxLength="3"
                        className="form-input"
                        required
                      />
                      <Lock size={16} className="input-icon" />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Cardholder Name</label>
                  <input
                    type="text"
                    value={paymentForm.cardholderName}
                    onChange={(e) =>
                      handleInputChange("cardholderName", e.target.value)
                    }
                    placeholder="John Doe"
                    className="form-input"
                    required
                  />
                </div>
              </>
            )}

            {/* UPI Details */}
            {paymentForm.paymentMethod === "upi" && (
              <div className="form-group">
                <label className="form-label">UPI ID</label>
                <input
                  type="text"
                  value={paymentForm.upiId}
                  onChange={(e) => handleInputChange("upiId", e.target.value)}
                  placeholder="yourname@upi"
                  className="form-input"
                  required
                />
              </div>
            )}

            {/* Billing Address */}
            <div className="billing-section">
              <h3>Billing Address</h3>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Street Address"
                  value={paymentForm.billingAddress.street}
                  onChange={(e) =>
                    handleInputChange("billingAddress.street", e.target.value)
                  }
                  className="form-input"
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="City"
                  value={paymentForm.billingAddress.city}
                  onChange={(e) =>
                    handleInputChange("billingAddress.city", e.target.value)
                  }
                  className="form-input"
                  required
                />
                <input
                  type="text"
                  placeholder="State"
                  value={paymentForm.billingAddress.state}
                  onChange={(e) =>
                    handleInputChange("billingAddress.state", e.target.value)
                  }
                  className="form-input"
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="PIN Code"
                  value={paymentForm.billingAddress.zipCode}
                  onChange={(e) =>
                    handleInputChange("billingAddress.zipCode", e.target.value)
                  }
                  className="form-input"
                  required
                />
                <select
                  value={paymentForm.billingAddress.country}
                  onChange={(e) =>
                    handleInputChange("billingAddress.country", e.target.value)
                  }
                  className="form-input"
                >
                  <option value="India">India</option>
                  <option value="USA">USA</option>
                  <option value="UK">UK</option>
                  <option value="Canada">Canada</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`pay-button ${loading ? "loading" : ""}`}
            >
              {loading
                ? "Processing..."
                : `Pay ₹${totalAmount.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}`}
            </button>
          </form>

          <div className="security-message">
            <Lock size={16} />
            Your payment information is secure and encrypted
          </div>
        </div>

        {/* Booking Summary */}
        <div className="payment-card">
          <h2>Booking Summary</h2>

          {/* Outbound Flight */}
          <div className="summary-section">
            <h3>
              {flightInfo?.isRoundTrip ? "Outbound Flight" : "Flight Details"}
            </h3>
            <div className="flight-header">
              <div>
                <div className="flight-number">
                  {flightInfo?.isRoundTrip
                    ? flightInfo.outbound.flight_no
                    : flightInfo?.flight_no}
                </div>
                <div className="airline-name">
                  {flightInfo?.isRoundTrip
                    ? flightInfo.outbound.airline_name
                    : flightInfo?.airline_name}
                </div>
              </div>
              <div className="pnr-info">
                <div className="pnr-label">PNR</div>
                <div className="pnr-number">{bookingInfo.pnr_number}</div>
              </div>
            </div>
          </div>

          {/* Return Flight if exists */}
          {flightInfo?.isRoundTrip && flightInfo.return && (
            <div className="summary-section">
              <h3>Return Flight</h3>
              <div className="flight-header">
                <div>
                  <div className="flight-number">
                    {flightInfo.return.flight_no}
                  </div>
                  <div className="airline-name">
                    {flightInfo.return.airline_name}
                  </div>
                </div>
                <div className="pnr-info">
                  <div className="pnr-label">PNR</div>
                  <div className="pnr-number">
                    {bookingInfo.returnBooking?.pnr_number}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Price breakdown showing both flights */}
          <div className="summary-section">
            <h3>Price Breakdown</h3>
            <div className="price-item">
              <span>Outbound Flight:</span>
              <span>
                ₹{Number(bookingInfo.total_price || 0).toLocaleString()}
              </span>
            </div>
            {bookingInfo.seat_upgrade_cost > 0 && (
              <div className="price-item">
                <span>Outbound Seat Upgrades:</span>
                <span>
                  ₹{Number(bookingInfo.seat_upgrade_cost || 0).toLocaleString()}
                </span>
              </div>
            )}
            {bookingInfo.returnBooking && (
              <>
                <div className="price-item">
                  <span>Return Flight:</span>
                  <span>
                    ₹
                    {Number(
                      bookingInfo.returnBooking.total_price || 0
                    ).toLocaleString()}
                  </span>
                </div>
                {bookingInfo.returnBooking.seat_upgrade_cost > 0 && (
                  <div className="price-item">
                    <span>Return Seat Upgrades:</span>
                    <span>
                      ₹
                      {Number(
                        bookingInfo.returnBooking.seat_upgrade_cost || 0
                      ).toLocaleString()}
                    </span>
                  </div>
                )}
              </>
            )}
            <div className="price-total">
              <span>Total Amount:</span>
              <span>₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
