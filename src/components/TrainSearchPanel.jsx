import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/trainSearchPanel.css";

const TrainSearchPanel = ({ onSearch }) => {
  const [stations, setStations] = useState([]);
  const [departure, setDeparture] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


  useEffect(() => {
    const fetchStations = async () => {
      setLoading(true);
      try {
        const res = await axios.post(`${API_BASE_URL}/station/list/needAllData`);
        setStations(res.data.responseObject.data || []);
      } catch (err) {
        setError("Failed to fetch stations");
      } finally {
        setLoading(false);
      }
    };
    fetchStations();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!departure || !destination || !travelDate) {
      setError("Please select all fields.");
      return;
    }
    // Prevent selecting the same station for departure and destination
    if (String(departure) === String(destination)) {
      setError("Departure and destination cannot be the same.");
      return;
    }
    setError("");
    onSearch({
      departure_station_id: departure,
      arrival_station_id: destination,
      travelDate,
    });
  };

  return (
    <div className="train-search-panel" style={{ maxWidth: 420, margin: '32px auto', background: '#fff', borderRadius: 14, boxShadow: '0 4px 24px #0002', padding: 32 }}>
      <h2 style={{ textAlign: 'center', color: '#1976d2', marginBottom: 28, fontWeight: 700, fontSize: 28 }}>Find Your Train</h2>
      {error && <div style={{ color: '#e53935', marginBottom: 18, textAlign: 'center', fontWeight: 500 }}>{error}</div>}
      <form onSubmit={handleSearch} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <label style={{ fontWeight: 600, color: '#333', marginBottom: 6, display: 'block' }}>Departure Station</label>
          <select
            value={departure}
            onChange={(e) => setDeparture(e.target.value)}
            required
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 16 }}
          >
            <option value="">Select Departure</option>
            {stations.map((station) => (
              <option key={station.station_id} value={station.station_id} disabled={String(station.station_id) === String(destination)}>
                {station.station_name} ({station.station_location})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ fontWeight: 600, color: '#333', marginBottom: 6, display: 'block' }}>Destination Station</label>
          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            required
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 16 }}
          >
            <option value="">Select Destination</option>
            {stations.map((station) => (
              <option key={station.station_id} value={station.station_id} disabled={String(station.station_id) === String(departure)}>
                {station.station_name} ({station.station_location})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ fontWeight: 600, color: '#333', marginBottom: 6, display: 'block' }}>Travel Date</label>
          <input
            type="date"
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            required
            min={new Date().toISOString().split("T")[0]}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 16 }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{ marginTop: 14, background: '#1976d2', color: '#fff', fontWeight: 700, fontSize: 18, border: 'none', borderRadius: 8, padding: '12px 0', boxShadow: '0 2px 8px #1976d210', cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}
        >
          {loading ? "Loading..." : "Search"}
        </button>
      </form>
    </div>
  );
};

export default TrainSearchPanel;
