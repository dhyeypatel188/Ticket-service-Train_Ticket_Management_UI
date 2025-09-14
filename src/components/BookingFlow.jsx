import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import CoachSeatSelector from './CoachSeatSelector';
import API_URLS from '../utils/apiUrls';

const BookingFlow = () => {
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [travelDate, setTravelDate] = useState(""); // YYYY-MM-DD
  const [selectedTrainId, setSelectedTrainId] = useState(null);
  const [fetchError, setFetchError] = useState("");
  
  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  // Prefill train and date if provided via navigation state
  useEffect(() => {
    const st = location.state;
    if (st?.journeyDate) setTravelDate(st.journeyDate);
    if (st?.train?.train_id) setSelectedTrainId(st.train.train_id);
  }, [location.state]);

  // Call backend to fetch booked seat numbers for a given coach
  const fetchBookedSeats = async (trainId, coachId) => {
    try {
      setFetchError("");
      if (!trainId || !travelDate) return [];
      const res = await fetch(API_URLS.TICKET_GET, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ train_id: trainId, date: travelDate }),
      });
      if (!res.ok) throw new Error("Failed to fetch booked seats");
      const json = await res.json();
      const list = (json && json.responseObject && json.responseObject.data) || [];

      // coachId is like 'C1', extract number
      const coachMatch = String(coachId).match(/^C(\d+)$/i);
      const targetCoachNum = coachMatch ? parseInt(coachMatch[1], 10) : NaN;
      if (!Number.isFinite(targetCoachNum)) return [];

      // Return seat numbers matching this coach
      const seatNums = [];
      for (const item of list) {
        const seatNo = item.seat_no || ""; // e.g., C1_100_M
        const parts = seatNo.split('_');
        const cMatch = parts[0] && parts[0].match(/^C(\d+)$/i);
        const cNum = cMatch ? parseInt(cMatch[1], 10) : NaN;
        const sNum = parseInt(parts[1], 10);
        if (Number.isFinite(cNum) && Number.isFinite(sNum) && cNum === targetCoachNum) {
          seatNums.push(sNum);
        }
      }
      return seatNums;
    } catch (e) {
      setFetchError("Unable to load booked seats.");
      return [];
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Book Your Train Ticket</h1>
        <div className="flex justify-between mt-6">
          {['Route', 'Train', 'Seats', 'Details', 'Payment'].map((label, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step > index + 1 ? 'bg-green-500' : step === index + 1 ? 'bg-indigo-600' : 'bg-gray-300'} text-white font-bold`}>
                {step > index + 1 ? '✓' : index + 1}
              </div>
              <span className={`mt-2 text-sm font-medium ${step === index + 1 ? 'text-indigo-600' : 'text-gray-500'}`}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Select Your Route</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                  <option>Select departure station</option>
                  <option>New York</option>
                  <option>Chicago</option>
                  <option>Los Angeles</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                  <option>Select arrival station</option>
                  <option>Boston</option>
                  <option>Washington D.C.</option>
                  <option>Miami</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Departure Date</label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Passengers</label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                  <option>1 Passenger</option>
                  <option>2 Passengers</option>
                  <option>3 Passengers</option>
                  <option>4 Passengers</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Available Trains</h2>
            <div className="space-y-4">
              {[1, 2, 3].map(train => (
                <div key={train} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-lg">Express Train #{train}</h3>
                      <p className="text-gray-600">New York → Boston</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-xl">$79.99</p>
                      <p className="text-gray-600">4h 30m</p>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-between text-sm">
                    <span>Departure: 08:30 AM</span>
                    <span>Arrival: 01:00 PM</span>
                  </div>
                  <button
                    onClick={() => { setSelectedTrainId(train); nextStep(); }}
                    className="mt-4 w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-2 px-4 rounded-lg shadow hover:from-indigo-700 hover:to-purple-700 transition-all duration-300"
                  >
                    Select Train
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Select Your Seat</h2>
            {!travelDate || !selectedTrainId ? (
              <div className="text-red-600 mb-4">Please select a departure date and train first.</div>
            ) : null}
            <CoachSeatSelector
              trainId={selectedTrainId}
              coaches={Array.from({ length: 5 }, (_, i) => ({ coach_id: `C${i + 1}`, coach_name: `Coach ${i + 1}` }))}
              fetchBookedSeats={fetchBookedSeats}
              onSelect={({ coachId, seats }) => {
                // Selected seats is an array of numbers for the given coach
                console.log("Selected:", { coachId, seats });
              }}
            />
            {fetchError && <div className="text-red-600 mt-2">{fetchError}</div>}
          </div>
        )}
      </div>

      <div className="flex justify-between">
        {step > 1 && (
          <button 
            onClick={prevStep}
            className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors duration-300"
          >
            Back
          </button>
        )}
        <button 
          onClick={nextStep}
          className="ml-auto bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-2 px-6 rounded-lg shadow hover:from-indigo-700 hover:to-purple-700 transition-all duration-300"
        >
          {step === 5 ? 'Confirm & Pay' : 'Continue'}
        </button>
      </div>
    </div>
  );
};

export default BookingFlow;
