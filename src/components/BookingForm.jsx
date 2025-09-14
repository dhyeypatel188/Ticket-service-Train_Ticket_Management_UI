import React, { useState } from 'react';
import Select from 'react-select';
import '../styles/booking.css';

const stationOptions = [
  { value: 'delhi', label: 'Delhi' },
  { value: 'mumbai', label: 'Mumbai' },
  { value: 'chennai', label: 'Chennai' },
  { value: 'kolkata', label: 'Kolkata' }
];

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' }
];

export default function BookingForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    source: '',
    destination: '',
    date: '',
    train: '',
    seatType: '',
    passengers: []
  });

  const handleNext = () => {
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name, selectedOption) => {
    setFormData(prev => ({
      ...prev,
      [name]: selectedOption.value
    }));
  };

  const handleAddPassenger = () => {
    setFormData(prev => ({
      ...prev,
      passengers: [...prev.passengers, { name: '', age: '', gender: '' }]
    }));
  };

  const handlePassengerChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      passengers: prev.passengers.map((passenger, i) =>
        i === index ? { ...passenger, [field]: value } : passenger
      )
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle booking submission
    console.log('Booking data:', formData);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="booking-step">
            <h3>Select Source and Destination</h3>
            <div className="form-group">
              <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              <Select
                id="source"
                name="source"
                options={stationOptions}
                value={stationOptions.find(option => option.value === formData.source)}
                onChange={(selectedOption) => handleSelectChange('source', selectedOption)}
                className="react-select-container"
                classNamePrefix="react-select"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
              <Select
                id="destination"
                name="destination"
                options={stationOptions}
                value={stationOptions.find(option => option.value === formData.destination)}
                onChange={(selectedOption) => handleSelectChange('destination', selectedOption)}
                className="react-select-container"
                classNamePrefix="react-select"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Travel Date</label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="booking-step">
            <h3>Choose Your Train</h3>
            <div className="train-list">
              <div className="train-card">
                <h4>Superfast Express</h4>
                <p>Departure: 10:30 AM</p>
                <p>Duration: 8h 30m</p>
                <button
                  onClick={() => setFormData(prev => ({ ...prev, train: 'superfast' }))}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Select Train
                </button>
              </div>
              <div className="train-card">
                <h4>Shatabdi Express</h4>
                <p>Departure: 12:00 PM</p>
                <p>Duration: 7h 45m</p>
                <button
                  onClick={() => setFormData(prev => ({ ...prev, train: 'shatabdi' }))}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Select Train
                </button>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="booking-step">
            <h3>Select Seat Type</h3>
            <div className="seat-types">
              <div className="seat-type-card">
                <h4>AC First Class</h4>
                <p>Price: ₹2,500</p>
                <p>Available Seats: 10</p>
                <button
                  onClick={() => setFormData(prev => ({ ...prev, seatType: 'ac-first' }))}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Select
                </button>
              </div>
              <div className="seat-type-card">
                <h4>Sleeper Class</h4>
                <p>Price: ₹1,200</p>
                <p>Available Seats: 20</p>
                <button
                  onClick={() => setFormData(prev => ({ ...prev, seatType: 'sleeper' }))}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Select
                </button>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="booking-step">
            <h3>Passenger Details</h3>
            {formData.passengers.map((passenger, index) => (
              <div key={index} className="passenger-form">
                <h4>Passenger {index + 1}</h4>
                <div className="form-group">
                  <label htmlFor={`name-${index}`}>Name</label>
                  <input
                    type="text"
                    id={`name-${index}`}
                    value={passenger.name}
                    onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor={`age-${index}`}>Age</label>
                  <input
                    type="number"
                    id={`age-${index}`}
                    value={passenger.age}
                    onChange={(e) => handlePassengerChange(index, 'age', e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor={`gender-${index}`}>Gender</label>
                  <Select
                    id={`gender-${index}`}
                    options={genderOptions}
                    value={genderOptions.find(option => option.value === passenger.gender)}
                    onChange={(selectedOption) => handlePassengerChange(index, 'gender', selectedOption.value)}
                    className="react-select-container"
                    classNamePrefix="react-select"
                    required
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddPassenger}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              + Add Another Passenger
            </button>
          </div>
        );
      case 5:
        return (
          <div className="booking-step">
            <h3>Payment</h3>
            <div className="payment-summary">
              <h4>Booking Summary</h4>
              <p>Train: {formData.train}</p>
              <p>Seat Type: {formData.seatType}</p>
              <p>Passengers: {formData.passengers.length}</p>
              <p>Total Amount: ₹{formData.passengers.length * 1200}</p>
            </div>
            <form onSubmit={handleSubmit} className="payment-form">
              <div className="form-group">
                <label htmlFor="cardNumber">Card Number</label>
                <input
                  type="text"
                  id="cardNumber"
                  name="cardNumber"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="form-group">
                <label htmlFor="expiry">Expiry Date</label>
                <input
                  type="text"
                  id="expiry"
                  name="expiry"
                  placeholder="MM/YY"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="form-group">
                <label htmlFor="cvv">CVV</label>
                <input
                  type="password"
                  id="cvv"
                  name="cvv"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                Pay Now
              </button>
            </form>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="booking-container">
      <div className="booking-card">
        <h2>Book Your Train Ticket</h2>
        {renderStep()}
        <div className="navigation-buttons">
          {step > 1 && (
            <button onClick={handleBack} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Back
            </button>
          )}
          {step < 5 ? (
            <button onClick={handleNext} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Next
            </button>
          ) : (
            <button onClick={handleSubmit} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Confirm Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
