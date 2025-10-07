import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate = useNavigate();
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  const [departureDate, setDepartureDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [returnDate, setReturnDate] = useState("");
  const [tripType, setTripType] = useState("one-way");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [showPassengers, setShowPassengers] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = () => {
    setHasSearched(true);
    navigate("/flights", {
      state: {
        searchFrom,
        searchTo,
        departureDate,
        returnDate,
        tripType,
        adults,
        children,
        infants,
      },
    });
  };

  const clearSearch = () => {
    setSearchFrom("");
    setSearchTo("");
    setDepartureDate(new Date().toISOString().split("T")[0]);
    setReturnDate("");
    setHasSearched(false);
    setAdults(1);
    setChildren(0);
    setInfants(0);
  };

  const totalPassengers = adults + children + infants;

  // Popular Indian Destinations
  const popularDestinations = [
    {
      city: "Goa",
      state: "Goa",
      price: "₹3,499",
      image:
        "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=500",
      description: "Beaches & Nightlife",
    },
    {
      city: "Jaipur",
      state: "Rajasthan",
      price: "₹2,899",
      image:
        "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=500",
      description: "Pink City Heritage",
    },
    {
      city: "Kerala",
      state: "Kerala",
      price: "₹4,299",
      image:
        "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=500",
      description: "God's Own Country",
    },
    {
      city: "Manali",
      state: "Himachal Pradesh",
      price: "₹3,899",
      image:
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=500",
      description: "Hill Station Paradise",
    },
    {
      city: "Udaipur",
      state: "Rajasthan",
      price: "₹3,299",
      image:
        "https://images.unsplash.com/photo-1609920658906-8223bd289001?w=500",
      description: "City of Lakes",
    },
    {
      city: "Varanasi",
      state: "Uttar Pradesh",
      price: "₹2,699",
      image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=500",
      description: "Spiritual Capital",
    },
    {
      city: "Andaman",
      state: "Andaman & Nicobar",
      price: "₹6,999",
      image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=500",
      description: "Island Paradise",
    },
    {
      city: "Leh",
      state: "Ladakh",
      price: "₹5,499",
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500",
      description: "Mountain Adventure",
    },
    {
      city: "Amritsar",
      state: "Punjab",
      price: "₹2,499",
      image:
        "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=500",
      description: "Golden Temple City",
    },
    {
      city: "Rishikesh",
      state: "Uttarakhand",
      price: "₹2,799",
      image:
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=500",
      description: "Yoga Capital",
    },
    {
      city: "Mysore",
      state: "Karnataka",
      price: "₹3,199",
      image:
        "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=500",
      description: "Palace City",
    },
    {
      city: "Darjeeling",
      state: "West Bengal",
      price: "₹4,599",
      image:
        "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=500",
      description: "Tea Gardens & Hills",
    },
  ];

  // Indian cities matching your database airports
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
  const handleDestinationBook = (city) => {
    navigate("/flights", {
      state: {
        searchFrom: searchFrom || "",
        searchTo: city,
        departureDate: departureDate,
        returnDate: returnDate,
        tripType: tripType,
        adults: adults,
        children: children,
        infants: infants,
      },
    });
  };

  const handleDealBook = (deal) => {
    const [from, to] = deal.title.split(" → ");
    navigate("/flights", {
      state: {
        searchFrom: from.trim(),
        searchTo: to.trim(),
        departureDate: departureDate,
        returnDate: returnDate,
        tripType: tripType,
        adults: adults,
        children: children,
        infants: infants,
      },
    });
  };

  return (
    <div style={styles.container}>
      {/* Floating Elements */}
      <div style={styles.floatingElements}>
        <div style={{ ...styles.floatingCircle, ...styles.circle1 }}></div>
        <div style={{ ...styles.floatingCircle, ...styles.circle2 }}></div>
        <div style={{ ...styles.floatingCircle, ...styles.circle3 }}></div>
      </div>

      {/* Navigation Bar */}
      <nav
        style={{
          ...styles.navbar,
          ...(scrollY > 50 ? styles.navbarScrolled : {}),
        }}
      >
        <div style={styles.navContent}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>✈️</span>
            <span style={styles.logoBrand}>IndiaFly</span>
          </div>
          <div style={styles.navLinks}>
            <a href="#" style={styles.navLink}>
              Flights
            </a>
            <a href="#" style={styles.navLink}>
              My Bookings
            </a>
            <a href="#" style={styles.navLink}>
              Offers
            </a>
            <a href="#" style={styles.navLink}>
              Contact
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={styles.heroSection}>
        <div style={styles.heroContent}>
          <div style={styles.heroText}>
            <div style={styles.badge}>
              <span style={styles.badgeIcon}>🇮🇳</span>
              <span>Explore Incredible India</span>
            </div>
            <h1 style={styles.heroTitle}>Book Domestic Flights Across India</h1>
            <p style={styles.heroSubtitle}>
              Discover amazing destinations from Kashmir to Kanyakumari with the
              best flight deals
            </p>
          </div>

          {/* Search Card */}
          <div style={styles.searchCard}>
            {/* Trip Type */}
            <div style={styles.tripTypeContainer}>
              <button
                onClick={() => setTripType("one-way")}
                style={{
                  ...styles.tripTypeButton,
                  ...(tripType === "one-way"
                    ? styles.tripTypeActive
                    : styles.tripTypeInactive),
                }}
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
              >
                <span style={styles.tripTypeIcon}>⇄</span>
                Round Trip
              </button>
            </div>

            {/* Search Inputs */}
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
                    />
                  </div>
                </div>
              )}

              <div style={styles.inputWrapper}>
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
                  >
                    {totalPassengers} Traveller{totalPassengers > 1 ? "s" : ""}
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
                            onClick={() => setAdults(adults + 1)}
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
                            onClick={() =>
                              setChildren(Math.max(0, children - 1))
                            }
                            style={styles.counterButton}
                          >
                            −
                          </button>
                          <span style={styles.counterValue}>{children}</span>
                          <button
                            onClick={() => setChildren(children + 1)}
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
                            onClick={() => setInfants(infants + 1)}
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
            </div>

            {/* Action Buttons */}
            <div style={styles.buttonContainer}>
              <button
                onClick={handleSearch}
                style={styles.searchButton}
                onMouseEnter={(e) => {
                  e.target.style.transform = "translateY(-2px)";
                  e.target.style.boxShadow =
                    "0 12px 24px rgba(255, 107, 0, 0.3)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateY(0)";
                  e.target.style.boxShadow =
                    "0 8px 16px rgba(255, 107, 0, 0.2)";
                }}
              >
                <span style={styles.searchButtonIcon}>🔍</span>
                Search Flights
              </button>
              <button
                onClick={clearSearch}
                style={styles.clearButton}
                onMouseEnter={(e) => (e.target.style.background = "#e5e7eb")}
                onMouseLeave={(e) => (e.target.style.background = "#f3f4f6")}
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section style={styles.destinationsSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>🏖️ Popular Destinations</h2>
          <p style={styles.sectionSubtitle}>
            Top picks for your next Indian adventure
          </p>
        </div>

        <div style={styles.destinationsGrid}>
          {popularDestinations.map((dest, index) => (
            <div
              key={index}
              style={{
                ...styles.destinationCard,
                animationDelay: `${index * 0.1}s`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-12px)";
                e.currentTarget.style.boxShadow =
                  "0 20px 40px rgba(0, 0, 0, 0.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0, 0, 0, 0.08)";
              }}
            >
              <div style={styles.destinationImageContainer}>
                <img
                  src={dest.image}
                  alt={dest.city}
                  style={styles.destinationImage}
                />
                <div style={styles.destinationOverlay}></div>
              </div>
              <div style={styles.destinationContent}>
                <div style={styles.destinationLocation}>
                  <span style={styles.locationIcon}>📍</span>
                  <span>{dest.state}</span>
                </div>
                <h3 style={styles.destinationCity}>{dest.city}</h3>
                <p style={styles.destinationDescription}>{dest.description}</p>
                <div style={styles.destinationFooter}>
                  <div style={styles.destinationPrice}>
                    <span style={styles.priceLabel}>Starting from</span>
                    <span style={styles.priceAmount}>{dest.price}</span>
                  </div>
                  <button
                    style={styles.exploreButton}
                    onClick={() => handleDestinationBook(dest.city)}
                  >
                    Book Now →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hot Deals */}
      <section style={styles.dealsSection}>
        <div style={styles.dealsBanner}>
          <div style={styles.dealsBadge}>
            <span style={styles.dealsBadgeIcon}>🔥</span>
            <span>Hot Deals</span>
          </div>
          <h2 style={styles.dealsTitle}>Limited Time Offers</h2>
          <p style={styles.dealsSubtitle}>
            Book now and save big on these exclusive routes!
          </p>
        </div>

        <div style={styles.dealsGrid}>
          <div style={styles.dealCard}>
            <div style={styles.dealTag}>50% OFF</div>
            <div style={styles.dealIcon}>🏖️</div>
            <h3 style={styles.dealTitle}>Mumbai → Goa</h3>
            <p style={styles.dealRoute}>Beach Paradise Special</p>
            <div style={styles.dealPrice}>
              <span style={styles.oldPrice}>₹6,999</span>
              <span style={styles.newPrice}>₹3,499</span>
            </div>
            <button
              style={styles.dealButton}
              onClick={() => handleDealBook({ title: "Mumbai → Goa" })}
            >
              Grab Deal
            </button>
          </div>

          <div style={styles.dealCard}>
            <div style={styles.dealTag}>₹999 OFF</div>
            <div style={styles.dealIcon}>🏰</div>
            <h3 style={styles.dealTitle}>Delhi → Jaipur</h3>
            <p style={styles.dealRoute}>Heritage City Explorer</p>
            <div style={styles.dealPrice}>
              <span style={styles.oldPrice}>₹3,899</span>
              <span style={styles.newPrice}>₹2,899</span>
            </div>
            <button
              style={styles.dealButton}
              onClick={() => handleDealBook({ title: "Delhi → Jaipur" })}
            >
              Grab Deal
            </button>
          </div>

          <div style={styles.dealCard}>
            <div style={styles.dealTag}>MEGA SALE</div>
            <div style={styles.dealIcon}>🌴</div>
            <h3 style={styles.dealTitle}>Bangalore → Kerala</h3>
            <p style={styles.dealRoute}>Backwater Bliss Package</p>
            <div style={styles.dealPrice}>
              <span style={styles.oldPrice}>₹5,999</span>
              <span style={styles.newPrice}>₹4,299</span>
            </div>
            <button
              style={styles.dealButton}
              onClick={() => handleDealBook({ title: "Bangalore → Kerala" })}
            >
              Grab Deal
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.featuresSection}>
        <div style={styles.featuresGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>💳</div>
            <h3 style={styles.featureTitle}>Easy Payments</h3>
            <p style={styles.featureText}>
              UPI, Cards, Net Banking & Wallets accepted
            </p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🎟️</div>
            <h3 style={styles.featureTitle}>Instant Booking</h3>
            <p style={styles.featureText}>
              Get e-tickets immediately after booking
            </p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📞</div>
            <h3 style={styles.featureTitle}>24/7 Support</h3>
            <p style={styles.featureText}>
              Round-the-clock customer assistance
            </p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>💰</div>
            <h3 style={styles.featureTitle}>Best Prices</h3>
            <p style={styles.featureText}>
              Guaranteed lowest fares across India
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}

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

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #fff5f0 0%, #fff 50%, #f0f9ff 100%)",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    position: "relative",
    overflow: "hidden",
  },
  floatingElements: {
    position: "fixed",
    inset: 0,
    pointerEvents: "none",
    zIndex: 0,
  },
  floatingCircle: {
    position: "absolute",
    borderRadius: "50%",
    opacity: 0.1,
  },
  circle1: {
    width: "400px",
    height: "400px",
    background: "linear-gradient(135deg, #ff6b00, #ffa500)",
    top: "-100px",
    right: "-100px",
    animation: "float 6s ease-in-out infinite",
  },
  circle2: {
    width: "300px",
    height: "300px",
    background: "linear-gradient(135deg, #138808, #4ade80)",
    bottom: "100px",
    left: "-50px",
    animation: "float 8s ease-in-out infinite",
    animationDelay: "2s",
  },
  circle3: {
    width: "200px",
    height: "200px",
    background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
    top: "50%",
    right: "10%",
    animation: "float 7s ease-in-out infinite",
    animationDelay: "4s",
  },
  navbar: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    padding: "20px 0",
    transition: "all 0.3s ease",
    background: "transparent",
  },
  navbarScrolled: {
    background: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(10px)",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
    padding: "12px 0",
  },
  navContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  logoIcon: {
    fontSize: "28px",
  },
  logoBrand: {
    fontSize: "24px",
    fontWeight: "bold",
    background: "linear-gradient(135deg, #ff6b00, #138808)",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    color: "transparent",
  },
  navLinks: {
    display: "flex",
    gap: "32px",
  },
  navLink: {
    color: "#374151",
    textDecoration: "none",
    fontWeight: "500",
    fontSize: "16px",
    transition: "color 0.3s",
  },
  heroSection: {
    position: "relative",
    padding: "14px 24px 8px",
    zIndex: 1,
  },
  heroContent: {
    maxWidth: "1200px",
    margin: "0 auto",
  },
  heroText: {
    textAlign: "center",
    marginBottom: "60px",
    animation: "fadeInUp 0.8s ease-out",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "white",
    padding: "8px 20px",
    borderRadius: "25px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#ff6b00",
    boxShadow: "0 4px 12px rgba(255, 107, 0, 0.15)",
    marginBottom: "24px",
  },
  badgeIcon: {
    fontSize: "18px",
  },
  heroTitle: {
    fontSize: "clamp(2.5rem, 5vw, 4rem)",
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: "2px",
    lineHeight: "1.2",
  },
  heroSubtitle: {
    fontSize: "clamp(1.125rem, 2vw, 1.375rem)",
    color: "#6b7280",
    maxWidth: "700px",
    margin: "0 auto",
    lineHeight: "1.6",
  },
  searchCard: {
    background: "white",
    borderRadius: "24px",
    padding: "4px",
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
  searchButtonIcon: {
    fontSize: "18px",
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
  destinationsSection: {
    position: "relative",
    padding: "80px 24px",
    background: "white",
    zIndex: 1,
  },
  sectionHeader: {
    textAlign: "center",
    marginBottom: "60px",
  },
  sectionTitle: {
    fontSize: "clamp(2rem, 4vw, 2.5rem)",
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: "12px",
  },
  sectionSubtitle: {
    fontSize: "1.125rem",
    color: "#6b7280",
  },
  destinationsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "32px",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  destinationCard: {
    background: "white",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
    transition: "all 0.4s ease",
    cursor: "pointer",
    animation: "fadeInUp 0.8s ease-out backwards",
  },
  destinationImageContainer: {
    position: "relative",
    width: "100%",
    height: "220px",
    overflow: "hidden",
  },
  destinationImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "transform 0.6s ease",
  },
  destinationOverlay: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(to top, rgba(0,0,0,0.4), transparent)",
  },
  destinationContent: {
    padding: "24px",
  },
  destinationLocation: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "14px",
    color: "#6b7280",
    marginBottom: "8px",
  },
  locationIcon: {
    fontSize: "16px",
  },
  destinationCity: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: "8px",
  },
  destinationDescription: {
    fontSize: "14px",
    color: "#9ca3af",
    marginBottom: "20px",
  },
  destinationFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  destinationPrice: {
    display: "flex",
    flexDirection: "column",
  },
  priceLabel: {
    fontSize: "12px",
    color: "#9ca3af",
    marginBottom: "4px",
  },
  priceAmount: {
    fontSize: "22px",
    fontWeight: "bold",
    color: "#ff6b00",
  },
  exploreButton: {
    padding: "10px 20px",
    background: "#ff6b00",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
  },
  dealsSection: {
    position: "relative",
    padding: "80px 24px",
    background: "linear-gradient(135deg, #fff5f0, #ffe8d6)",
    zIndex: 1,
  },
  dealsBanner: {
    textAlign: "center",
    marginBottom: "60px",
  },
  dealsBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "linear-gradient(135deg, #ff6b00, #ff8c00)",
    color: "white",
    padding: "10px 24px",
    borderRadius: "25px",
    fontSize: "14px",
    fontWeight: "700",
    marginBottom: "20px",
    animation: "pulse 2s ease-in-out infinite",
  },
  dealsBadgeIcon: {
    fontSize: "18px",
  },
  dealsTitle: {
    fontSize: "clamp(2rem, 4vw, 2.5rem)",
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: "12px",
  },
  dealsSubtitle: {
    fontSize: "1.125rem",
    color: "#6b7280",
  },
  dealsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "32px",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  dealCard: {
    background: "white",
    borderRadius: "20px",
    padding: "32px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
    position: "relative",
    overflow: "hidden",
    transition: "all 0.3s ease",
    animation: "fadeInUp 0.8s ease-out backwards",
  },
  dealTag: {
    position: "absolute",
    top: "20px",
    right: "20px",
    background: "linear-gradient(135deg, #138808, #22c55e)",
    color: "white",
    padding: "6px 16px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    boxShadow: "0 4px 12px rgba(19, 136, 8, 0.3)",
  },
  dealIcon: {
    fontSize: "48px",
    marginBottom: "16px",
  },
  dealTitle: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: "8px",
  },
  dealRoute: {
    fontSize: "14px",
    color: "#6b7280",
    marginBottom: "20px",
  },
  dealPrice: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "24px",
  },
  oldPrice: {
    fontSize: "18px",
    color: "#9ca3af",
    textDecoration: "line-through",
  },
  newPrice: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#ff6b00",
  },
  dealButton: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(135deg, #ff6b00, #ff8c00)",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "all 0.3s",
    boxShadow: "0 4px 12px rgba(255, 107, 0, 0.2)",
  },
  featuresSection: {
    padding: "80px 24px",
    background: "white",
  },
  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "32px",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  featureCard: {
    textAlign: "center",
    padding: "32px",
    background: "linear-gradient(135deg, #f9fafb, #ffffff)",
    borderRadius: "16px",
    border: "1px solid #e5e7eb",
    transition: "all 0.3s ease",
  },
  featureIcon: {
    fontSize: "48px",
    marginBottom: "16px",
  },
  featureTitle: {
    fontSize: "20px",
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: "8px",
  },
  featureText: {
    fontSize: "14px",
    color: "#6b7280",
    lineHeight: "1.6",
  },
  footer: {
    background: "linear-gradient(135deg, #1f2937, #111827)",
    padding: "48px 24px",
  },
  footerContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    textAlign: "center",
  },
  footerBrand: {
    marginBottom: "24px",
  },
  footerLogo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    marginBottom: "12px",
  },
  footerLogoIcon: {
    fontSize: "32px",
  },
  footerLogoBrand: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "white",
  },
  footerTagline: {
    fontSize: "14px",
    color: "#9ca3af",
    maxWidth: "500px",
    margin: "0 auto",
  },
  footerCopyright: {
    borderTop: "1px solid rgba(255, 255, 255, 0.1)",
    paddingTop: "24px",
    color: "#9ca3af",
    fontSize: "14px",
  },
};

export default HomePage;
