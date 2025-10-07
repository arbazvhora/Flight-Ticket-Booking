import url from "../API/axiosClient";
import React, { useEffect, useState } from "react";
import "../../Styles/Airport.css";

const AirportPage = () => {
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAirports();
  }, []);

  const loadAirports = async () => {
    setLoading(true);
    try {
      const response = await url.get("/airport/get-airports");
      setAirports(response.data.airports);
    } catch (error) {
      console.error("Error loading airports:", error);
    }
    setLoading(false);
  };

  return (
    <div className="airport-container">
      <div className="airport-card-wrapper">
        <h2 className="airport-title">Airports</h2>

        {loading ? (
          <div className="loading-message">Loading airports...</div>
        ) : (
          <div className="airport-grid">
            {airports.map((airport) => (
              <div key={airport.id} className="airport-card">
                <div className="airport-name">{airport.airport_name}</div>
                <div className="airport-detail">
                  <span className="airport-label">Code:</span>
                  <span className="airport-code">{airport.airport_code}</span>
                </div>
                <div className="airport-detail">
                  <span className="airport-label">City:</span>
                  <span>{airport.city}</span>
                </div>
                <div className="airport-detail">
                  <span className="airport-label">Country:</span>
                  <span>{airport.country}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AirportPage;
