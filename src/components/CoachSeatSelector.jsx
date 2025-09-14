import React, { useEffect, useState } from "react";
import "../styles/coachSeatSelector.css";

// Dummy seat layout example. Replace with API data.
const generateSeats = (coachType, seatsPerCoach = 24) => {
  // For simplicity, 4 rows of 6 seats (W A M M A W)
  const types = ["window", "aisle", "middle", "middle", "aisle", "window"];
  let seats = [];
  for (let i = 0; i < seatsPerCoach; i++) {
    seats.push({
      seatNumber: i + 1,
      type: types[i % 6],
      booked: false, // Will be set by API
    });
  }
  return seats;
};

const CoachSeatSelector = ({ trainId, coaches, fetchBookedSeats, onSelect }) => {
  const [selectedCoach, setSelectedCoach] = useState(coaches[0]?.coach_id || "");
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [maxError, setMaxError] = useState("");

  useEffect(() => {
    if (!selectedCoach) return;
    fetchBookedSeats(trainId, selectedCoach).then((booked) => {
      setBookedSeats(booked);
      let layout = generateSeats("S", 24);
      layout = layout.map((seat) => ({
        ...seat,
        booked: booked.includes(seat.seatNumber),
      }));
      setSeats(layout);
      setSelectedSeats([]);
      setMaxError("");
    });
  }, [selectedCoach, trainId, fetchBookedSeats]);

  const handleTypeFilter = (type) => setSelectedType(type);

  const handleSeatClick = (seat) => {
    if (seat.booked) return;
    if (selectedSeats.includes(seat.seatNumber)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat.seatNumber));
      setMaxError("");
      onSelect && onSelect({ coachId: selectedCoach, seats: selectedSeats.filter(s => s !== seat.seatNumber) });
      return;
    }
    if (selectedSeats.length >= 6) {
      setMaxError("You can select a maximum of 6 seats.");
      return;
    }
    const newSelected = [...selectedSeats, seat.seatNumber];
    setSelectedSeats(newSelected);
    setMaxError("");
    onSelect && onSelect({ coachId: selectedCoach, seats: newSelected });
  };

  return (
    <div className="coach-seat-selector">
      <div className="coach-tabs">
        {coaches.map((coach) => (
          <button
            key={coach.coach_id}
            className={coach.coach_id === selectedCoach ? "active" : ""}
            onClick={() => setSelectedCoach(coach.coach_id)}
          >
            {coach.coach_name}
          </button>
        ))}
      </div>
      <div className="seat-type-filters">
        {['window', 'aisle', 'middle'].map((type) => (
          <button
            key={type}
            className={selectedType === type ? "active" : ""}
            onClick={() => handleTypeFilter(type)}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>
      <div className="seats-grid">
        {seats
          .filter((seat) => !selectedType || seat.type === selectedType)
          .map((seat) => (
            <div
              key={seat.seatNumber}
              className={`seat ${seat.type} ${seat.booked ? "booked" : ""} ${selectedSeats.includes(seat.seatNumber) ? "selected" : ""}`}
              onClick={() => handleSeatClick(seat)}
              title={`Seat ${seat.seatNumber} (${seat.type})`}
              style={selectedSeats.includes(seat.seatNumber) ? { border: '2px solid #1976d2', background: '#e3f2fd' } : {}}
            >
              {seat.seatNumber}
            </div>
          ))}
      </div>
      {maxError && <div style={{ color: 'red', marginTop: 8, fontWeight: 500 }}>{maxError}</div>}
      <div className="legend">
        <span className="seat window">W</span> Window
        <span className="seat aisle">A</span> Aisle
        <span className="seat middle">M</span> Middle
        <span className="seat booked">B</span> Booked
      </div>
    </div>
  );
};

export default CoachSeatSelector;
