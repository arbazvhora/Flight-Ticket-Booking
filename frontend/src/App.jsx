import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Import components
import HomePage from "./Pages/HomePage";
import Header from "./Pages/Header";
import LoginPage from "./Pages/LoginPage";
import RegisterPage from "./Pages/RegisterPage";
import FlightPage from "./Pages/FlightPage";
import AirportPage from "./Pages/AirportPage";
import PassengerPage from "./Pages/PassengerPage";
import BookingPage from "./Pages/BookingPage";
import PaymentPage from "./Pages/PaymentPage";
import SeatPage from "./Pages/SeatPage";
import BookingConfirmationPage from "./Pages/BookingConfirmationPage";
import BookingHistory from "./Pages/BookingHistory.jsx";
import AboutUsPage from "./Pages/AboutUsPage.jsx";
import ContactUsPage from "./Pages/ContactUsPage.jsx";
import Footer from "./Pages/Footer.jsx";

// Import Admin components
import AdminRoute from "./Components/Admin/AdminRoutes.jsx";
import AdminAirport from "./Components/Admin/AdminAirport.jsx";
import AdminFlight from "./Components/Admin/AdminFlight.jsx";
import AdminBookings from "./Components/Admin/AdminBooking.jsx";
import { AuthProvider } from "./Components/Auth/AuthContext.jsx";

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/about-us" element={<AboutUsPage />} />
              <Route path="/contact-us" element={<ContactUsPage />} />
              <Route path="/airport" element={<AirportPage />} />

              {/* Protected User Routes */}
              <Route path="/flights" element={<FlightPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/seat/:bookingId" element={<SeatPage />} />
              <Route path="/passenger/:bookingId" element={<PassengerPage />} />
              <Route path="/payment/:bookingId" element={<PaymentPage />} />
              <Route
                path="/booking-confirmation/:bookingId"
                element={<BookingConfirmationPage />}
              />
              <Route path="/flight/:id" element={<FlightPage />} />
              <Route path="/my-bookings" element={<BookingHistory />} />

              {/* Admin Routes - Protected */}
              <Route
                path="/admin/airports"
                element={
                  <AdminRoute>
                    <AdminAirport />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/flights"
                element={
                  <AdminRoute>
                    <AdminFlight />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/bookings"
                element={
                  <AdminRoute>
                    <AdminBookings />
                  </AdminRoute>
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
