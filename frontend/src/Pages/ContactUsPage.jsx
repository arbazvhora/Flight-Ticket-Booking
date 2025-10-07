// src/pages/ContactUsPage.jsx
import React, { useState } from "react";
import "../../Styles/ContactUs.css"; // Assuming you create this CSS file
import { useEffect } from "react";
const ContactUsPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() =>
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  );
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    // Simulate API call - replace with actual endpoint
    try {
      // await url.post('/contact', form);
      setMsg("Your message has been sent successfully!");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setMsg("Failed to send message. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="contact-us-container">
      <div className="contact-us-header">
        <h1>Contact Us</h1>
        <p>We're here to help with your travel needs</p>
      </div>

      <div className="contact-us-content">
        <div className="contact-info">
          <h2>Get in Touch</h2>
          <div className="info-item">
            <h3>Email</h3>
            <p>support@ticketbooking.com</p>
          </div>
          <div className="info-item">
            <h3>Phone</h3>
            <p>+1 (800) 123-4567</p>
          </div>
          <div className="info-item">
            <h3>Address</h3>
            <p>123 Travel Street, Flight City, FC 12345</p>
          </div>
          <div className="info-item">
            <h3>Support Hours</h3>
            <p>24/7 Customer Support</p>
          </div>
        </div>

        <div className="contact-form">
          <h2>Send a Message</h2>
          {msg && (
            <div
              className={`form-message ${
                msg.includes("success") ? "success" : "error"
              }`}
            >
              {msg}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={form.message}
                onChange={handleChange}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactUsPage;
