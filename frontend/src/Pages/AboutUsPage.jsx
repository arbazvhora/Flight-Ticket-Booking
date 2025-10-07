// src/pages/AboutUsPage.jsx
import React from "react";
import { useEffect } from "react";
import "../../Styles/AboutUs.css"; // Assuming you create this CSS file
// Assuming photos are placed in src/assets/images/ folder
// Replace with actual photo paths if different
import companyImage from "../../public/airplane.jpg"; // Placeholder for company photo
import teamMember1 from "../../public/m1.jpg"; // Placeholder for team member 1
import teamMember2 from "../../public/m2.jpg"; // Placeholder for team member 2
import teamMember3 from "../../public/m3.jpg"; // Placeholder for team member 3

const AboutUsPage = () => {
  useEffect(() =>
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  );
  return (
    <div className="about-us-container">
      <div className="about-us-header">
        <img
          src={companyImage}
          alt="Company overview"
          className="header-image"
        />
        <h1>About Us</h1>
        <p>Your trusted partner in seamless flight bookings</p>
      </div>

      <div className="about-us-content">
        <section className="company-overview">
          <h2>Our Story</h2>
          <p>
            Founded in 2020, our ticket booking site has revolutionized the way
            people plan their travels. We started with a simple mission: to make
            flight booking easy, affordable, and reliable for everyone. Today,
            we serve millions of customers worldwide, connecting them to over
            1,000 destinations.
          </p>
        </section>

        <section className="mission-vision">
          <div className="mission">
            <h3>Our Mission</h3>
            <p>
              To provide hassle-free booking experiences with the best deals,
              secure payments, and 24/7 customer support. We aim to make every
              journey memorable.
            </p>
          </div>
          <div className="vision">
            <h3>Our Vision</h3>
            <p>
              To become the world's leading platform for air travel, integrating
              innovative technologies like AI-powered recommendations and
              real-time flight tracking.
            </p>
          </div>
        </section>

        <section className="team">
          <h2>Our Team</h2>
          <p>
            We are a diverse team of travel enthusiasts, developers, and
            customer service experts dedicated to delivering excellence. Our
            team is spread across multiple countries, ensuring global
            perspectives in our services.
          </p>
          <div className="team-members">
            <div className="team-member">
              <img
                src={teamMember1}
                alt="Team Member 1"
                className="team-image"
              />
              <h4>John Doe</h4>
              <p>CEO & Founder</p>
            </div>
            <div className="team-member">
              <img
                src={teamMember2}
                alt="Team Member 2"
                className="team-image"
              />
              <h4>Sanya Smith</h4>
              <p>CTO</p>
            </div>
            <div className="team-member">
              <img
                src={teamMember3}
                alt="Team Member 3"
                className="team-image"
              />
              <h4>Mike Johnson</h4>
              <p>Head of Operations</p>
            </div>
          </div>
        </section>

        <section className="values">
          <h2>Our Core Values</h2>
          <ul>
            <li>Customer First: Your satisfaction is our priority</li>
            <li>Integrity: Transparent pricing with no hidden fees</li>
            <li>Innovation: Constantly improving our platform</li>
            <li>Sustainability: Promoting eco-friendly travel options</li>
          </ul>
        </section>
      </div>

      <div className="about-us-footer">
        <p>
          Thank you for choosing us for your travel needs. Let's fly together!
        </p>
      </div>
    </div>
  );
};

export default AboutUsPage;
