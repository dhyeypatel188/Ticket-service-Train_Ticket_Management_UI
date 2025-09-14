import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const COACH_COUNT = 5;
const SEATS_PER_COACH = 102;
const SEATS_PER_ROW = 6;
const SEAT_TYPES = ["window", "aisle", "middle", "middle", "aisle", "window"];

function generateCoachSeats() {
  let seats = [];
  for (let i = 0; i < SEATS_PER_COACH; i++) {
    seats.push({
      seatNumber: i + 1,
      type: SEAT_TYPES[i % SEATS_PER_ROW],
      booked: false,
    });
  }
  return seats;
}

import { v4 as uuidv4 } from 'uuid';
import API_URLS from '../utils/apiUrls';
import Loader from './Loader';

const UserTicketsPlaceholder = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const train = location.state?.train;
  const [selectedCoach, setSelectedCoach] = useState(0);
  const [selectedSeats, setSelectedSeats] = useState([]); // [{coachIndex, seatNumber}]
  const [booking, setBooking] = useState(false);
  const [bookingMsg, setBookingMsg] = useState("");
  // Passenger info for each seat
  const [showPassengerForm, setShowPassengerForm] = useState(false);
  const [passengerInfo, setPassengerInfo] = useState([]); // [{name, age, gender}]

  // Set journeyDate automatically from train.departure_time
  // Use navigation state or manual input for journeyDate
  const [journeyDate, setJourneyDate] = useState(""); // YYYY-MM-DD
  // Set journeyStartAt automatically from train.departure_time
  const [journeyStartAt, setJourneyStartAt] = useState(""); // HH:MM:SS
  const [coaches, setCoaches] = useState(() =>
    Array.from({ length: COACH_COUNT }, (_, i) => ({
      id: i,
      name: `Coach ${i + 1}`,
      seats: generateCoachSeats(),
    }))
  );
  const [loadingBooked, setLoadingBooked] = useState(false);
  const [bookedError, setBookedError] = useState("");

  React.useEffect(() => {
    // Prefer date from navigation state (selected on search page)
    const stateDate = location.state?.journeyDate;
    if (stateDate) {
      setJourneyDate(stateDate);
    } else if (train && train.departure_time) {
      // Fallback: try to extract date if present with the time
      const maybeDate = train.departure_time.includes('T')
        ? train.departure_time.split('T')[0]
        : train.departure_time.includes(' ')
          ? train.departure_time.split(' ')[0]
          : '';
      if (maybeDate) setJourneyDate(maybeDate);
    }

    // Extract time from train.departure_time and normalize to HH:MM:SS
    if (train && train.departure_time) {
      let timeStr = "";
      const dep = train.departure_time;
      if (dep.includes('T')) {
        timeStr = dep.split('T')[1].slice(0, 8);
      } else if (dep.includes(' ')) {
        timeStr = dep.split(' ')[1].slice(0, 8);
      } else {
        timeStr = dep.slice(0, 8);
      }
      if (/^\d{2}:\d{2}$/.test(timeStr)) {
        timeStr = timeStr + ':00';
      }
      setJourneyStartAt(timeStr);
    }
  }, [train, location.state]);

  // Unified function to fetch booked seats (manual or navigation)
  const fetchBookedSeats = async (targetTrainId, targetJourneyDate, targetJourneyStartAt = journeyStartAt) => {
    if (!targetTrainId || !targetJourneyDate) return;
    setLoadingBooked(true);
    setBookedError("");
    try {
      // Normalize date to YYYY-MM-DD
      let formattedJourneyDate = targetJourneyDate;
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(targetJourneyDate)) {
        const [d, m, y] = targetJourneyDate.split('/');
        formattedJourneyDate = `${y}-${m}-${d}`;
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(targetJourneyDate)) {
        formattedJourneyDate = targetJourneyDate;
      } else if (targetJourneyDate.includes('T')) {
        formattedJourneyDate = targetJourneyDate.split('T')[0];
      }

      const res = await fetch(API_URLS.TICKET_GET, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          train_id: targetTrainId,
          date: formattedJourneyDate,
        }),
      });

      if (!res.ok) throw new Error("Failed to fetch booked seats");
      const json = await res.json();
      const list = (json && json.responseObject && json.responseObject.data) || [];

      // Filter by journey_start_at if known
      let startAt = targetJourneyStartAt;
      if (startAt && /^\d{2}:\d{2}$/.test(startAt)) startAt = `${startAt}:00`;
      const relevant = startAt
        ? list.filter((it) => (it.journey_start_at || '').slice(0, 8) === startAt)
        : list;

      // Map coachIdx -> Set of booked seat numbers
      const mapByCoach = new Map();
      for (const item of relevant) {
        const seatNo = item.seat_no || ""; // e.g., C1_100_M
        const parts = seatNo.split('_');
        const coachMatch = parts[0] && parts[0].match(/^C(\d+)$/i);
        const coachIdx = coachMatch ? parseInt(coachMatch[1], 10) - 1 : NaN;
        const seatNum = parseInt(parts[1], 10);
        if (!Number.isFinite(coachIdx) || !Number.isFinite(seatNum)) continue;
        if (!mapByCoach.has(coachIdx)) mapByCoach.set(coachIdx, new Set());
        mapByCoach.get(coachIdx).add(seatNum);
      }

      // Update state to mark booked seats
      setCoaches((prev) =>
        prev.map((coach, cIdx) => {
          const bookedSet = mapByCoach.get(cIdx) || new Set();
          return {
            ...coach,
            seats: coach.seats.map((s) => ({ ...s, booked: bookedSet.has(s.seatNumber) })),
          };
        })
      );

      // Remove any newly-locked seats from the current selection
      setSelectedSeats((prev) =>
        prev.filter((sel) => {
          const bookedSet = mapByCoach.get(sel.coachIndex) || new Set();
          return !bookedSet.has(sel.seatNumber);
        })
      );
    } catch (err) {
      setBookedError("Unable to load booked seats for this train/date.");
    } finally {
      setLoadingBooked(false);
    }
  };

  // Effect: fetch booked seats if navigation state is present
  React.useEffect(() => {
    if (train && train.train_id && journeyDate) {
      fetchBookedSeats(train.train_id, journeyDate, journeyStartAt);
    }
  }, [train, journeyDate, journeyStartAt, location.state]);

  const handleSeatClick = (coachIdx, seat) => {
    if (seat.booked) return;
    const seatKey = `${coachIdx}_${seat.seatNumber}`;
    const already = selectedSeats.find(s => s.coachIndex === coachIdx && s.seatNumber === seat.seatNumber);
    if (already) {
      setSelectedSeats(selectedSeats.filter(s => !(s.coachIndex === coachIdx && s.seatNumber === seat.seatNumber)));
    } else {
      setSelectedSeats([...selectedSeats, { coachIndex: coachIdx, seatNumber: seat.seatNumber, seatType: seat.type }]);
    }
  };

  // Show passenger form when Book Tickets is clicked
  const handleBook = () => {
    if (!selectedSeats.length) return;
    // Initialize passenger info for each seat
    setPassengerInfo(selectedSeats.map(() => ({ name: '', age: '', gender: '' })));
    setShowPassengerForm(true);
  };

  // Submit booking with passenger info
  const handlePassengerSubmit = async () => {
    setBooking(true);
    setBookingMsg("");
    setShowPassengerForm(false);
    try {
      let userId = localStorage.getItem("userId");
      if (!userId && window.getAuth) {
        const auth = window.getAuth();
        userId = auth && auth.user_id;
      }
      if (!userId) {
        setBookingMsg("User not logged in. Please log in to book tickets.");
        setBooking(false);
        return;
      }
      // Normalize journey date (to YYYY-MM-DD) and start time (to HH:MM:SS)
      const sourceDate = journeyDate || (location.state && location.state.journeyDate) || "";
      let formattedJourneyDate = sourceDate;
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(sourceDate)) {
        const [d, m, y] = sourceDate.split('/');
        formattedJourneyDate = `${y}-${m}-${d}`;
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(sourceDate)) {
        formattedJourneyDate = sourceDate;
      } else if (sourceDate.includes('T')) {
        formattedJourneyDate = sourceDate.split('T')[0];
      }

      let formattedJourneyStartAt = journeyStartAt;
      if (!formattedJourneyStartAt && train && train.departure_time) {
        let t = '';
        const dep = train.departure_time;
        if (dep.includes('T')) t = dep.split('T')[1].slice(0, 8);
        else if (dep.includes(' ')) t = dep.split(' ')[1].slice(0, 8);
        else t = dep.slice(0, 8);
        formattedJourneyStartAt = /^\d{2}:\d{2}$/.test(t) ? `${t}:00` : t;
      } else if (/^\d{2}:\d{2}$/.test(formattedJourneyStartAt)) {
        formattedJourneyStartAt = formattedJourneyStartAt + ':00';
      }

      if (!formattedJourneyDate || !formattedJourneyStartAt) {
        setBookingMsg('Missing journey details. Please go back and select a train and date.');
        setBooking(false);
        return;
      }

      let allOk = true;
      // Generate group_id if multiple passengers
      const group_id = selectedSeats.length > 1 ? uuidv4() : null;
      for (let i = 0; i < selectedSeats.length; ++i) {
        const sel = selectedSeats[i];
        const passenger = passengerInfo[i];
        const seat_no = `C${sel.coachIndex + 1}_${sel.seatNumber}_${sel.seatType.charAt(0).toUpperCase()}`;
        const body = {
          train_id: train.train_id,
          departure_station_id: train.departure_station_id,
          destination_station_id: train.arrival_station_id,
          user_id: userId,
          seat_no,
          journey_date: formattedJourneyDate,
          journey_start_at: formattedJourneyStartAt,
          passenger_name: passenger.name,
          passenger_age: parseInt(passenger.age, 10),
          passenger_gender: passenger.gender,
          group_id: group_id
        };
        console.log('Ticket payload:', body);
        const res = await fetch(API_URLS.TICKET, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        if (!res.ok) allOk = false;
      }
      setBookingMsg(allOk ? "Tickets booked successfully!" : "Some tickets could not be booked.");
      setSelectedSeats([]);
      if (allOk) {
        setTimeout(() => {
          navigate('/my-booked-tickets');
        }, 800); // brief delay for user feedback
      }
    } catch (e) {
      setBookingMsg("Booking failed. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  // Handle passenger info change
  const handlePassengerChange = (idx, field, value) => {
    setPassengerInfo((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  if (!train) {
    return (
      <div className="user-tickets-placeholder" style={{ textAlign: "center", marginTop: 40 }}>
        <h2>No Train Selected</h2>
        <div style={{ color: '#888', fontStyle: 'italic' }}>
          Please go back and select a train from the HomePage to view and select seats.
        </div>
      </div>
    );
  }

  return (
    <div className="user-tickets-placeholder">
      <h2>Seat Blueprint & Selection</h2>
      <div style={{
        background: '#f1f5f9',
        padding: 16,
        borderRadius: 10,
        marginBottom: 18,
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        fontSize: 16,
      }}>
        <strong>Train:</strong> {train.departure_station_name || train.departure_station_id} &rarr; {train.arrival_station_name || train.arrival_station_id}
        <span style={{ marginLeft: 18 }}><strong>Time:</strong> {train.departure_time} - {train.arrival_time}</span>
      </div>
      <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
        {coaches.map((coach, idx) => (
          <button
            key={coach.id}
            className={selectedCoach === idx ? "active" : ""}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: selectedCoach === idx ? "2px solid #6366f1" : "1px solid #ddd",
              background: selectedCoach === idx ? "#eef2ff" : "#fff",
              fontWeight: selectedCoach === idx ? 600 : 400,
              cursor: "pointer",
              marginBottom: 8,
            }}
            onClick={() => {
              setSelectedCoach(idx);
            }}
          >
            {coach.name}
          </button>
        ))}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${SEATS_PER_ROW}, 48px)`,
          gap: 12,
          margin: "0 auto 32px auto",
          width: "max-content",
          background: "#f8fafc",
          padding: 28,
          borderRadius: 16,
          boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
        }}
      >
        {coaches[selectedCoach]?.seats.map((seat) => {
          const isSelected = selectedSeats.some(s => s.coachIndex === selectedCoach && s.seatNumber === seat.seatNumber);
          return (
            <div
              key={seat.seatNumber}
              className={`seat ${seat.type} ${seat.booked ? "booked" : ""} ${isSelected ? "selected" : ""}`}
              style={{
                width: 48,
                height: 48,
                borderRadius: 8,
                background:
                  isSelected
                    ? "#6366f1"
                    : seat.booked
                      ? "#e5e7eb"
                      : seat.type === "window"
                        ? "#a5b4fc"
                        : seat.type === "aisle"
                          ? "#fbbf24"
                          : "#fca5a5",
                color:
                  isSelected
                    ? "#fff"
                    : seat.booked
                      ? "#bbb"
                      : "#222",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 20,
                border: seat.booked ? "1.5px solid #bbb" : isSelected ? "2px solid #1976d2" : "1.5px solid #d1d5db",
                cursor: seat.booked ? "not-allowed" : "pointer",
                boxShadow:
                  isSelected
                    ? "0 0 0 3px #6366f1"
                    : "none",
                transition: "all 0.15s",
              }}
              title={`Seat ${seat.seatNumber} (${seat.type})`}
              onClick={() => handleSeatClick(selectedCoach, seat)}
            >
              {seat.seatNumber}
            </div>
          );
        })}
      </div>
      {loadingBooked && <Loader message="Loading booked seats..." overlay="dim" variant="dots" />}
      {bookedError && (
        <div style={{ textAlign: "center", color: "#e53935", marginBottom: 8, fontWeight: 600 }}>{bookedError}</div>
      )}
      <div style={{ marginTop: 16, textAlign: "center" }}>
        <span style={{ marginRight: 18 }}>
          <span style={{ display: "inline-block", width: 18, height: 18, background: "#a5b4fc", borderRadius: 4, marginRight: 4, border: "1px solid #d1d5db" }}></span> Window
        </span>
        <span style={{ marginRight: 18 }}>
          <span style={{ display: "inline-block", width: 18, height: 18, background: "#fbbf24", borderRadius: 4, marginRight: 4, border: "1px solid #d1d5db" }}></span> Aisle
        </span>
        <span style={{ marginRight: 18 }}>
          <span style={{ display: "inline-block", width: 18, height: 18, background: "#fca5a5", borderRadius: 4, marginRight: 4, border: "1px solid #d1d5db" }}></span> Middle
        </span>
        <span>
          <span style={{ display: "inline-block", width: 18, height: 18, background: "#e5e7eb", borderRadius: 4, marginRight: 4, border: "1px solid #bbb" }}></span> Booked
        </span>
      </div>
      <div style={{ marginTop: 24, textAlign: "center", fontWeight: 500, fontSize: 16 }}>
        {selectedSeats.length > 0 ? (
          <span>
            Selected: {selectedSeats.map(s => `Coach ${s.coachIndex + 1} - Seat ${s.seatNumber}`).join(', ')}
          </span>
        ) : (
          <span style={{ color: "#888" }}>Select seats above to continue</span>
        )}
      </div>
      <div style={{ marginTop: 30, textAlign: "center" }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ marginRight: 12, fontWeight: 500 }}>
            Journey Date: <span>{journeyDate}</span>
          </label>
          <label style={{ marginLeft: 18, fontWeight: 500 }}>
            Start Time: <span>{journeyStartAt}</span>
          </label>
        </div>
        <button
          onClick={handleBook}
          disabled={booking || selectedSeats.length === 0}
          style={{
            padding: "12px 38px",
            background: booking || selectedSeats.length === 0 ? "#bdbdbd" : "#1976d2",
            color: "#fff",
            fontWeight: 700,
            fontSize: 18,
            border: "none",
            borderRadius: 8,
            cursor: booking || selectedSeats.length === 0 ? "not-allowed" : "pointer",
            boxShadow: "0 2px 8px #1976d210",
            marginTop: 10
          }}
        >
          {booking ? "Booking..." : "Book Tickets"}
        </button>
        {bookingMsg && <div style={{ marginTop: 15, color: bookingMsg.includes('success') ? '#388e3c' : '#e53935', fontWeight: 600 }}>{bookingMsg}</div>}
      </div>
      {/* Passenger info modal/form */}
      {showPassengerForm && (
        <div style={{
          position: 'fixed', left: 0, top: 0, width: '100vw', height: '100vh', background: '#0008', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 14,
            padding: 0,
            minWidth: 340,
            maxWidth: 440,
            boxShadow: '0 8px 32px #3335',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '20px 28px 12px 28px',
              borderBottom: '1px solid #eee',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'linear-gradient(90deg,#6366f1 0%,#818cf8 100%)',
              color: '#fff',
              borderTopLeftRadius: 14,
              borderTopRightRadius: 14
            }}>
              <span style={{ fontWeight: 600, fontSize: 20 }}>Passenger Details</span>
              <button
                onClick={() => setShowPassengerForm(false)}
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22, fontWeight: 700, cursor: 'pointer', marginLeft: 8 }}
                title="Close"
              >×</button>
            </div>
            <div style={{
              maxHeight: 350,
              overflowY: 'auto',
              padding: '18px 28px 0 28px',
              background: '#fafbfc',
              borderBottomLeftRadius: 14,
              borderBottomRightRadius: 14
            }}>
              {selectedSeats.map((sel, idx) => (
                <div key={idx} style={{ marginBottom: 18, borderBottom: '1px solid #eee', paddingBottom: 12 }}>
                  <div style={{ marginBottom: 6, fontWeight: 500 }}>
                    <span style={{ color: '#6366f1' }}>Coach {sel.coachIndex + 1} - Seat {sel.seatNumber}</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Name"
                    value={passengerInfo[idx]?.name || ''}
                    onChange={e => handlePassengerChange(idx, 'name', e.target.value)}
                    style={{ margin: '6px 8px 6px 0', padding: 8, borderRadius: 5, border: '1px solid #c7d2fe', width: 120, fontSize: 15 }}
                  />
                  <input
                    type="number"
                    placeholder="Age"
                    value={passengerInfo[idx]?.age || ''}
                    min={0}
                    onChange={e => handlePassengerChange(idx, 'age', e.target.value)}
                    style={{ margin: '6px 8px 6px 0', padding: 8, borderRadius: 5, border: '1px solid #c7d2fe', width: 70, fontSize: 15 }}
                  />
                  <select
                    value={passengerInfo[idx]?.gender || ''}
                    onChange={e => handlePassengerChange(idx, 'gender', e.target.value)}
                    style={{ margin: '6px 8px 6px 0', padding: 8, borderRadius: 5, border: '1px solid #c7d2fe', width: 90, fontSize: 15 }}
                  >
                    <option value="">Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              ))}
            </div>
            <div style={{
              display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 28px 18px 28px', background: '#fafbfc', borderBottomLeftRadius: 14, borderBottomRightRadius: 14
            }}>
              <button
                onClick={() => setShowPassengerForm(false)}
                style={{ padding: '8px 18px', borderRadius: 6, background: '#eee', color: '#222', border: 'none', fontWeight: 600 }}
              >Cancel</button>
              <button
                onClick={handlePassengerSubmit}
                disabled={passengerInfo.some(p => !p.name || !p.age || !p.gender)}
                style={{ padding: '8px 18px', borderRadius: 6, background: '#1976d2', color: '#fff', border: 'none', fontWeight: 600, opacity: passengerInfo.some(p => !p.name || !p.age || !p.gender) ? 0.6 : 1 }}
              >Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserTicketsPlaceholder;
