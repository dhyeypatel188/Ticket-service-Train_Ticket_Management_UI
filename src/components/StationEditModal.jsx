import React, { useState } from 'react';

const StationEditModal = ({ station, onClose, onSave, loading }) => {
  const [form, setForm] = useState({
    station_name: station.station_name || '',
    station_location: station.station_location || '',
    total_platform: station.total_platform || '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.station_name || !form.station_location || !form.total_platform) {
      setError('All fields are required');
      return;
    }
    setError('');
    onSave(form);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Edit Station</h3>
        <form onSubmit={handleSubmit} className="add-train-form">
          <label>
            Station Name
            <input type="text" name="station_name" value={form.station_name} onChange={handleChange} required />
          </label>
          <label>
            Location
            <input type="text" name="station_location" value={form.station_location} onChange={handleChange} required />
          </label>
          <label>
            Total Platforms
            <input type="number" name="total_platform" value={form.total_platform} onChange={handleChange} required min="1" />
          </label>
          {error && <div className="error-message">{error}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
            <button type="button" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StationEditModal;
