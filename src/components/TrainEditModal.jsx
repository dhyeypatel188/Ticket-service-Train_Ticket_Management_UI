import React, { useState } from 'react';

const TrainEditModal = ({ train, onClose, onSave, loading }) => {
  const [form, setForm] = useState({
    train_name: train.train_name || '',
    total_seats: train.total_seats || '',
    seats_per_coach: train.seats_per_coach || '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Only train name is editable; seat fields are fixed and not editable by admin
    if (!form.train_name) {
      setError('Train name is required');
      return;
    }
    setError('');
    onSave(form);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Edit Train</h3>
        <form onSubmit={handleSubmit} className="add-train-form">
          <label>Train Name
            <input type="text" name="train_name" value={form.train_name} onChange={handleChange} required />
          </label>
          <label>Total Seats (fixed)
            <input type="number" name="total_seats" value={form.total_seats} onChange={handleChange} min="1" disabled readOnly />
          </label>
          <label>Seats per Coach (fixed)
            <input type="number" name="seats_per_coach" value={form.seats_per_coach} onChange={handleChange} min="1" disabled readOnly />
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

export default TrainEditModal;
