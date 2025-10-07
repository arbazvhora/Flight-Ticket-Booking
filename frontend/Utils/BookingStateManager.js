// Utils/BookingStateManager.js
// Centralized booking state management with localStorage persistence

const STORAGE_KEYS = {
  BOOKING_FLOW: "activeBookingFlow",
  OUTBOUND_FLIGHT: "outboundFlight",
  RETURN_FLIGHT: "returnFlight",
  PASSENGER_COUNTS: "passengerCounts",
  PASSENGER_DATA: "passengerData",
  SEAT_SELECTIONS: "seatSelections",
  PAYMENT_FORM: "paymentForm",
};

class BookingStateManager {
  // Save booking flow data
  static saveBookingFlow(data) {
    try {
      localStorage.setItem(
        STORAGE_KEYS.BOOKING_FLOW,
        JSON.stringify({
          ...data,
          timestamp: Date.now(),
          expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        })
      );
    } catch (error) {
      console.error("Error saving booking flow:", error);
    }
  }

  // Get booking flow data
  static getBookingFlow() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BOOKING_FLOW);
      if (!data) return null;

      const parsed = JSON.parse(data);

      // Check if expired
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        this.clearBookingFlow();
        return null;
      }

      return parsed;
    } catch (error) {
      console.error("Error getting booking flow:", error);
      return null;
    }
  }

  // Save flights
  static saveFlights(outbound, returnFlight = null) {
    try {
      if (outbound) {
        localStorage.setItem(
          STORAGE_KEYS.OUTBOUND_FLIGHT,
          JSON.stringify(outbound)
        );
      }
      if (returnFlight) {
        localStorage.setItem(
          STORAGE_KEYS.RETURN_FLIGHT,
          JSON.stringify(returnFlight)
        );
      }
    } catch (error) {
      console.error("Error saving flights:", error);
    }
  }

  static getFlights() {
    try {
      const outbound = localStorage.getItem(STORAGE_KEYS.OUTBOUND_FLIGHT);
      const returnFlight = localStorage.getItem(STORAGE_KEYS.RETURN_FLIGHT);

      return {
        outbound: outbound ? JSON.parse(outbound) : null,
        return: returnFlight ? JSON.parse(returnFlight) : null,
      };
    } catch (error) {
      console.error("Error getting flights:", error);
      return { outbound: null, return: null };
    }
  }

  // Save passenger counts
  static savePassengerCounts(counts) {
    try {
      localStorage.setItem(
        STORAGE_KEYS.PASSENGER_COUNTS,
        JSON.stringify(counts)
      );
    } catch (error) {
      console.error("Error saving passenger counts:", error);
    }
  }

  static getPassengerCounts() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PASSENGER_COUNTS);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Error getting passenger counts:", error);
      return null;
    }
  }

  // Save passenger form data (temporary, for form recovery)
  static savePassengerData(bookingId, passengers) {
    try {
      const key = `${STORAGE_KEYS.PASSENGER_DATA}_${bookingId}`;
      localStorage.setItem(
        key,
        JSON.stringify({
          passengers,
          timestamp: Date.now(),
        })
      );
    } catch (error) {
      console.error("Error saving passenger data:", error);
    }
  }

  static getPassengerData(bookingId) {
    try {
      const key = `${STORAGE_KEYS.PASSENGER_DATA}_${bookingId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data).passengers : null;
    } catch (error) {
      console.error("Error getting passenger data:", error);
      return null;
    }
  }

  // Save seat selections (temporary)
  static saveSeatSelections(bookingId, seats) {
    try {
      const key = `${STORAGE_KEYS.SEAT_SELECTIONS}_${bookingId}`;
      localStorage.setItem(
        key,
        JSON.stringify({
          seats,
          timestamp: Date.now(),
        })
      );
    } catch (error) {
      console.error("Error saving seat selections:", error);
    }
  }

  static getSeatSelections(bookingId) {
    try {
      const key = `${STORAGE_KEYS.SEAT_SELECTIONS}_${bookingId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data).seats : null;
    } catch (error) {
      console.error("Error getting seat selections:", error);
      return null;
    }
  }

  // Save payment form (temporary, exclude sensitive data)
  static savePaymentForm(bookingId, formData) {
    try {
      const key = `${STORAGE_KEYS.PAYMENT_FORM}_${bookingId}`;
      // Only save non-sensitive data
      const safeData = {
        paymentMethod: formData.paymentMethod,
        billingAddress: formData.billingAddress,
        cardholderName: formData.cardholderName,
        timestamp: Date.now(),
      };
      localStorage.setItem(key, JSON.stringify(safeData));
    } catch (error) {
      console.error("Error saving payment form:", error);
    }
  }

  static getPaymentForm(bookingId) {
    try {
      const key = `${STORAGE_KEYS.PAYMENT_FORM}_${bookingId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Error getting payment form:", error);
      return null;
    }
  }

  // Clear specific booking data
  static clearBookingData(bookingId) {
    try {
      localStorage.removeItem(`${STORAGE_KEYS.PASSENGER_DATA}_${bookingId}`);
      localStorage.removeItem(`${STORAGE_KEYS.SEAT_SELECTIONS}_${bookingId}`);
      localStorage.removeItem(`${STORAGE_KEYS.PAYMENT_FORM}_${bookingId}`);
    } catch (error) {
      console.error("Error clearing booking data:", error);
    }
  }

  // Clear entire booking flow (after completion or cancellation)
  static clearBookingFlow() {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        // Clear main keys
        localStorage.removeItem(key);
      });

      // Clear all booking-specific data
      Object.keys(localStorage).forEach((key) => {
        if (
          key.includes("passengerData_") ||
          key.includes("seatSelections_") ||
          key.includes("paymentForm_")
        ) {
          localStorage.removeItem(key);
        }
      });

      // Also clear sessionStorage for consistency
      sessionStorage.clear();
    } catch (error) {
      console.error("Error clearing booking flow:", error);
    }
  }

  // Check if there's an active booking flow
  static hasActiveBooking() {
    const flow = this.getBookingFlow();
    return flow !== null;
  }

  // Get booking progress stage
  static getBookingStage() {
    const flow = this.getBookingFlow();
    return flow?.stage || "search";
  }

  // Update booking stage
  static updateBookingStage(stage) {
    const flow = this.getBookingFlow() || {};
    this.saveBookingFlow({ ...flow, stage });
  }
}

export default BookingStateManager;
