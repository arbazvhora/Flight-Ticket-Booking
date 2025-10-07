import url from "../API/axiosClient";
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Download,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Plane,
} from "lucide-react";
import { formatDateTime } from "../../Utils/DateUtils";
import "../../Styles/BookingConfirmation.css";

const BookingConfirmationPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [isRoundTrip, setIsRoundTrip] = useState(false);
  const [outboundBookingInfo, setOutboundBookingInfo] = useState(null);
  const [returnBookingInfo, setReturnBookingInfo] = useState(null);
  const [outboundFlightInfo, setOutboundFlightInfo] = useState(null);
  const [returnFlightInfo, setReturnFlightInfo] = useState(null);
  const [outboundPassengers, setOutboundPassengers] = useState([]);
  const [returnPassengers, setReturnPassengers] = useState([]);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (bookingId && !isNaN(parseInt(bookingId))) {
      loadBookingData();
    } else {
      setError("Invalid booking ID");
      setLoading(false);
    }
  }, [bookingId]);

  const loadBookingData = async () => {
    try {
      setLoading(true);

      // Load initial booking
      const initialBookingResponse = await url.get(`/booking/${bookingId}`);
      const initialBooking = initialBookingResponse.data.booking;

      let outboundId = bookingId;
      let returnId = initialBooking.return_booking_id;

      // If this is a return booking, swap IDs
      if (initialBooking.outbound_booking_id) {
        outboundId = initialBooking.outbound_booking_id;
        returnId = bookingId;
      }

      // Load outbound data
      const outboundBookingResponse = await url.get(`/booking/${outboundId}`);
      const outboundBooking = outboundBookingResponse.data.booking;
      setOutboundBookingInfo(outboundBooking);

      const outboundPassengerResponse = await url.get(
        `/passenger/get/${outboundId}`
      );
      setOutboundPassengers(outboundPassengerResponse.data.passengers || []);

      const outboundFlightResponse = await url.get(
        `/flight/get-flight/${outboundBooking.flight_id}`
      );
      setOutboundFlightInfo(outboundFlightResponse.data.flight);

      // Load payment (assuming payment is attached to outbound)
      const paymentResponse = await url.get(`/payment/booking/${outboundId}`);
      setPaymentInfo(paymentResponse.data.payment);

      // If round-trip, load return data
      if (returnId) {
        setIsRoundTrip(true);

        const returnBookingResponse = await url.get(`/booking/${returnId}`);
        const returnBooking = returnBookingResponse.data.booking;
        setReturnBookingInfo(returnBooking);

        const returnPassengerResponse = await url.get(
          `/passenger/get/${returnId}`
        );
        setReturnPassengers(returnPassengerResponse.data.passengers || []);

        const returnFlightResponse = await url.get(
          `/flight/get-flight/${returnBooking.flight_id}`
        );
        setReturnFlightInfo(returnFlightResponse.data.flight);
      }
    } catch (error) {
      setError("Failed to load booking information");
      console.error("Error loading booking data:", error);
    } finally {
      setLoading(false);
    }
  };

  const downloadBoardingPass = (isReturn = false) => {
    // In a real app, this would generate and download a PDF
    alert(
      `Boarding pass download for ${
        isReturn ? "return" : "outbound"
      } flight will be available 24 hours before departure`
    );
  };

  const sendConfirmationEmail = async () => {
    try {
      await url.post(
        `/booking/${outboundBookingInfo.booking_id}/send-confirmation`
      );
      if (isRoundTrip) {
        await url.post(
          `/booking/${returnBookingInfo.booking_id}/send-confirmation`
        );
      }
      alert("Confirmation email sent successfully!");
    } catch (error) {
      alert("Failed to send confirmation email");
    }
  };

  const cancelBooking = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking? Cancellation charges may apply."
    );

    if (confirmed) {
      try {
        await url.put(`/booking/${outboundBookingInfo.booking_id}`, {
          status: "cancelled",
        });
        setOutboundBookingInfo((prev) => ({ ...prev, status: "cancelled" }));

        if (isRoundTrip) {
          await url.put(`/booking/${returnBookingInfo.booking_id}`, {
            status: "cancelled",
          });
          setReturnBookingInfo((prev) => ({ ...prev, status: "cancelled" }));
        }

        alert("Booking cancelled successfully");
      } catch (error) {
        alert("Failed to cancel booking");
      }
    }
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
        return status?.toUpperCase();
    }
  };

  if (loading) {
    return (
      <div className="confirmation-container">
        <div className="confirmation-card">
          <div className="loading-message">Loading booking confirmation...</div>
        </div>
      </div>
    );
  }

  if (error || !outboundBookingInfo || !outboundFlightInfo) {
    return (
      <div className="confirmation-container">
        <div className="confirmation-card">
          <div className="error-message">{error || "Booking not found"}</div>
          <Link to="/flights" className="back-button">
            Back to Flight Search
          </Link>
        </div>
      </div>
    );
  }

  const outboundAmount =
    (parseFloat(outboundBookingInfo?.total_price) || 0) +
    (parseFloat(outboundBookingInfo?.seat_upgrade_cost) || 0);
  const returnAmount = isRoundTrip
    ? (parseFloat(returnBookingInfo?.total_price) || 0) +
      (parseFloat(returnBookingInfo?.seat_upgrade_cost) || 0)
    : 0;
  const totalAmount = outboundAmount + returnAmount;

  const outboundDepartureTime = new Date(outboundFlightInfo.dept_time);
  const isUpcoming = outboundDepartureTime > new Date();

  return (
    <div className="confirmation-page">
      {/* Success Header */}
      <div className="confirmation-header">
        <CheckCircle size={48} color="#059669" />
        <h1>Booking Confirmed!</h1>
        <p>Your flight has been successfully booked</p>
      </div>

      <div className="confirmation-content">
        {/* Main Booking Details */}
        <div className="confirmation-card main-card">
          <div className="booking-status">
            <div
              className="status-badge"
              style={{
                backgroundColor: getStatusColor(outboundBookingInfo.status),
              }}
            >
              {getStatusText(outboundBookingInfo.status)}
            </div>
            <div className="pnr-section">
              <span className="pnr-label">Outbound PNR</span>
              <span className="pnr-number">
                {outboundBookingInfo.pnr_number}
              </span>
              {isRoundTrip && (
                <>
                  <span className="pnr-label">Return PNR</span>
                  <span className="pnr-number">
                    {returnBookingInfo.pnr_number}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Outbound Flight Information */}
          <div className="flight-section">
            <div className="flight-header">
              <Plane size={20} />
              <h2>
                {isRoundTrip ? "Outbound Flight Details" : "Flight Details"}
              </h2>
            </div>

            <div className="flight-info">
              <div className="flight-basic">
                <div className="flight-number">
                  {outboundFlightInfo.flight_no}
                </div>
                <div className="airline-name">
                  {outboundFlightInfo.airline_name}
                </div>
              </div>

              <div className="route-info">
                <div className="route-cities">
                  <div className="departure-city">
                    {outboundFlightInfo.departure_city}
                  </div>
                  <div className="route-arrow">→</div>
                  <div className="arrival-city">
                    {outboundFlightInfo.arrival_city}
                  </div>
                </div>

                <div className="flight-times">
                  <div className="time-info">
                    <Calendar size={16} />
                    <span>
                      Departure: {formatDateTime(outboundFlightInfo.dept_time)}
                    </span>
                  </div>
                  <div className="time-info">
                    <Calendar size={16} />
                    <span>
                      Arrival: {formatDateTime(outboundFlightInfo.arrv_time)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="gate-info">
                <div className="gate-detail">
                  <MapPin size={16} />
                  <span>Gate: {outboundFlightInfo.gate || "TBA"}</span>
                </div>
                <div className="gate-detail">
                  <MapPin size={16} />
                  <span>Terminal: {outboundFlightInfo.terminal || "TBA"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Return Flight Information */}
          {isRoundTrip && returnFlightInfo && (
            <div className="flight-section">
              <div className="flight-header">
                <Plane size={20} />
                <h2>Return Flight Details</h2>
              </div>

              <div className="flight-info">
                <div className="flight-basic">
                  <div className="flight-number">
                    {returnFlightInfo.flight_no}
                  </div>
                  <div className="airline-name">
                    {returnFlightInfo.airline_name}
                  </div>
                </div>

                <div className="route-info">
                  <div className="route-cities">
                    <div className="departure-city">
                      {returnFlightInfo.departure_city}
                    </div>
                    <div className="route-arrow">→</div>
                    <div className="arrival-city">
                      {returnFlightInfo.arrival_city}
                    </div>
                  </div>

                  <div className="flight-times">
                    <div className="time-info">
                      <Calendar size={16} />
                      <span>
                        Departure: {formatDateTime(returnFlightInfo.dept_time)}
                      </span>
                    </div>
                    <div className="time-info">
                      <Calendar size={16} />
                      <span>
                        Arrival: {formatDateTime(returnFlightInfo.arrv_time)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="gate-info">
                  <div className="gate-detail">
                    <MapPin size={16} />
                    <span>Gate: {returnFlightInfo.gate || "TBA"}</span>
                  </div>
                  <div className="gate-detail">
                    <MapPin size={16} />
                    <span>Terminal: {returnFlightInfo.terminal || "TBA"}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Passenger Information */}
          <div className="passengers-section">
            <h3>Passengers ({outboundPassengers.length})</h3>
            <div className="passenger-grid">
              {outboundPassengers.map((passenger, index) => (
                <div key={passenger.id} className="passenger-card">
                  <div className="passenger-info">
                    <div className="passenger-name">{passenger.full_name}</div>
                    <div className="passenger-details">
                      {passenger.passenger_type} • Age {passenger.age} •{" "}
                      {passenger.gender}
                    </div>
                  </div>
                  <div className="seat-assignments">
                    <div className="seat-assignment">
                      <div className="seat-label">Outbound Seat</div>
                      <div className="seat-number">
                        {passenger.seat_number || "Not Assigned"}
                      </div>
                    </div>
                    {isRoundTrip && returnPassengers[index] && (
                      <div className="seat-assignment">
                        <div className="seat-label">Return Seat</div>
                        <div className="seat-number">
                          {returnPassengers[index].seat_number ||
                            "Not Assigned"}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Information */}
          {paymentInfo && (
            <div className="payment-section">
              <h3>Payment Details</h3>
              <div className="payment-info">
                <div className="payment-item">
                  <span>Transaction ID:</span>
                  <span>{paymentInfo.transaction_id}</span>
                </div>
                <div className="payment-item">
                  <span>Payment Method:</span>
                  <span>
                    {paymentInfo.payment_method.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <div className="payment-item">
                  <span>Payment Date:</span>
                  <span>{formatDateTime(paymentInfo.payment_date)}</span>
                </div>
                <div className="payment-total">
                  <span>Total Paid:</span>
                  <span>₹{totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="action-buttons">
            {isUpcoming && outboundBookingInfo.status === "confirmed" && (
              <button
                onClick={() => downloadBoardingPass(false)}
                className="action-btn primary"
              >
                <Download size={16} />
                Download Outbound Boarding Pass
              </button>
            )}

            {isRoundTrip &&
              isUpcoming &&
              returnBookingInfo.status === "confirmed" && (
                <button
                  onClick={() => downloadBoardingPass(true)}
                  className="action-btn primary"
                >
                  <Download size={16} />
                  Download Return Boarding Pass
                </button>
              )}

            {/*<button
              onClick={sendConfirmationEmail}
              className="action-btn secondary"
            >
              <Mail size={16} />
              Email Confirmation
            </button>*/}

            {isUpcoming && outboundBookingInfo.status === "confirmed" && (
              <button onClick={cancelBooking} className="action-btn danger">
                Cancel Booking
              </button>
            )}
          </div>
        </div>

        {/* Important Information */}
        <div className="confirmation-card info-card">
          <h3>Important Information</h3>
          <div className="info-list">
            <div className="info-item">
              <strong>Check-in:</strong> Online check-in opens 48 hours before
              departure
            </div>
            <div className="info-item">
              <strong>Baggage:</strong> Check baggage allowance for your ticket
              type
            </div>
            <div className="info-item">
              <strong>Documents:</strong> Carry valid photo ID for domestic
              flights
            </div>
            <div className="info-item">
              <strong>Arrival:</strong> Arrive at airport 2 hours before
              domestic departure
            </div>
            <div className="info-item">
              <strong>Changes:</strong> Booking changes subject to airline
              policy and fees
            </div>
          </div>

          <div className="contact-info">
            <h4>Need Help?</h4>
            <div className="contact-methods">
              <div className="contact-method">
                <Phone size={16} />
                <span>+91 1800-123-4567</span>
              </div>
              <div className="contact-method">
                <Mail size={16} />
                <span>support@flightbooking.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="navigation-buttons">
          <Link to="/flights" className="nav-btn secondary">
            Book Another Flight
          </Link>
          <Link to="/my-bookings" className="nav-btn primary">
            View All Bookings
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;
