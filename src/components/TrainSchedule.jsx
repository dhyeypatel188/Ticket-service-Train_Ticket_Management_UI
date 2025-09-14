import React, { useEffect, useState } from 'react';
import API_URLS from '../utils/apiUrls';
import Loader from './Loader';

// Dropdown component for station selection
function StationDropdown({ stationList, selectedStation, setSelectedStation }) {
  return (
    <div style={{ margin: '16px 0' }}>
      <label htmlFor="station-select">Select Station:</label>
      <select
        id="station-select"
        style={{ marginLeft: 8, padding: 4, minWidth: 180 }}
        onChange={e => {
          const stationId = e.target.value;
          // Normalize to string to avoid number vs string ID mismatch
          const station = stationList.find(s => String(s.station_id) === String(stationId));
          setSelectedStation(station || null);
        }}
        value={selectedStation ? String(selectedStation.station_id) : ''}
      >
        <option value="" disabled>Select a station</option>
        {stationList.map(station => (
          <option key={station.station_id} value={String(station.station_id)}>
            {station.station_location}
          </option>
        ))}
      </select>
      {/* {selectedStation && (
        <div style={{ marginTop: 8, color: '#555' }}>
          Selected: <b>{selectedStation.station_location}</b>
        </div>
      )} */}
    </div>
  );
}

import { getAuth } from '../utils/Auth';
import { toast } from 'react-toastify';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

import ConfirmModal from './ConfirmModal';

const TrainSchedule = ({ trainId, onClose }) => {
  const [editTarget, setEditTarget] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, scheduleId: null });
  const [editForm, setEditForm] = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete handler
  const handleDeleteSchedule = (scheduleId) => {
    setDeleteConfirm({ open: true, scheduleId });
  };

  const confirmDelete = async () => {
    const scheduleId = deleteConfirm.scheduleId;
    setDeleteConfirm({ open: false, scheduleId: null });
    try {
      const auth = getAuth();
      const response = await fetch(API_URLS.SCHEDULE(scheduleId), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${auth?.token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (data.responseStatusList?.statusList?.[0]?.statusCode === 200) {
        toast.success('Schedule deleted!', { position: 'top-right' });
        setSchedules((prev) => prev.filter(s => s.schedule_id !== scheduleId));
      setDeleteConfirm({ open: false, scheduleId: null });
      } else {
        toast.error(data.responseStatusList?.statusList?.[0]?.statusDesc || 'Failed to delete schedule', { position: 'top-right' });
      }
    } catch (err) {
      toast.error('Error deleting schedule', { position: 'top-right' });
    }
  };

  // Edit handler
  const handleEditSchedule = (sch) => {
    setEditTarget(sch);
    setEditForm({
      stop_number: sch.stop_number,
      platformnumber: sch.platformnumber,
      arrival_time: sch.arrival_time,
      departure_time: sch.departure_time,
      day_offset: sch.day_offset,
      is_start: sch.is_start,
      is_end: sch.is_end,
    });
  };

  const handleEditFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleEditSave = async () => {
    setEditLoading(true);
    setEditError('');
    try {
      const auth = getAuth();
      const formatTime = t => t && /^\d{2}:\d{2}$/.test(t) ? `${t}:00` : t;
      const payload = {
        stop_number: Number(editForm.stop_number),
        platformnumber: Number(editForm.platformnumber),
        arrival_time: formatTime(editForm.arrival_time),
        departure_time: formatTime(editForm.departure_time),
        day_offset: Number(editForm.day_offset),
        is_start: editForm.is_start,
        is_end: editForm.is_end,
      };
      const response = await fetch(API_URLS.SCHEDULE(editTarget.schedule_id), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${auth?.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (data.responseStatusList?.statusList?.[0]?.statusCode === 200) {
        toast.success('Schedule updated!', { position: 'top-right' });
        setSchedules((prev) => prev.map(s => s.schedule_id === editTarget.schedule_id ? { ...s, ...payload } : s));
        setEditTarget(null);
      } else {
        setEditError(data.responseStatusList?.statusList?.[0]?.statusDesc || 'Failed to update schedule');
        toast.error(data.responseStatusList?.statusList?.[0]?.statusDesc || 'Failed to update schedule', { position: 'top-right' });
      }
    } catch (err) {
      setEditError('Error updating schedule');
      toast.error('Error updating schedule', { position: 'top-right' });
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditCancel = () => setEditTarget(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- Add Schedule Modal State ---
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [stationList, setStationList] = useState([]);
  const [stationLoading, setStationLoading] = useState(false);
  const [stationError, setStationError] = useState('');
  const [selectedStation, setSelectedStation] = useState(null);
  const [addScheduleForm, setAddScheduleForm] = useState({
    stopNumber: '',
    platformNumber: '',
    arrivalTime: '',
    departureTime: '',
    dayOffset: '',
    isStart: false,
    isEnd: false,
  });
  const [addScheduleLoading, setAddScheduleLoading] = useState(false);
  const [addScheduleError, setAddScheduleError] = useState('');

  // Handle form changes
  const handleAddScheduleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAddScheduleForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle form submit
  const handleAddSchedule = async (e) => {
    e.preventDefault();
    setAddScheduleLoading(true);
    setAddScheduleError('');
    if (!selectedStation) {
      setAddScheduleError('Please select a station.');
      setAddScheduleLoading(false);
      return;
    }
    try {
      const auth = getAuth();
      const payload = {
        trainId: trainId,
        stationId: selectedStation.station_id,
        station_name: selectedStation.station_location,
        stopNumber: Number(addScheduleForm.stopNumber),
        platformNumber: Number(addScheduleForm.platformNumber),
        arrivalTime: addScheduleForm.arrivalTime.replace('T', ' '),
        departureTime: addScheduleForm.departureTime.replace('T', ' '),
        dayOffset: Number(addScheduleForm.dayOffset),
        isStart: addScheduleForm.isStart,
        isEnd: addScheduleForm.isEnd,
      };
      const response = await fetch(`${API_BASE_URL}/schedule`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${auth?.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        toast.success('Schedule added successfully!', { position: 'top-right' });
        setShowAddSchedule(false);
        setAddScheduleForm({
          stopNumber: '',
          platformNumber: '',
          arrivalTime: '',
          departureTime: '',
          dayOffset: '',
          isStart: false,
          isEnd: false,
        });
        setSelectedStation(null);
        // Refresh schedules
        const fetchSchedules = async () => {
          setLoading(true);
          setError('');
          try {
            const auth = getAuth();
            const response = await fetch(`${API_BASE_URL}/schedule/train/${trainId}`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${auth?.token}`,
                'Content-Type': 'application/json',
              },
            });
            const data = await response.json();
            if (data.responseStatusList.statusList[0].statusCode === 200) {
              // Sort by stop_number
              const sorted = [...data.responseObject.data].sort((a, b) => a.stop_number - b.stop_number);
              setSchedules(sorted);
            } else {
              setError(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch schedules');
              toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch schedules', { position: 'top-right' });
            }
          } catch (err) {
            setError('Error fetching schedules');
            toast.error('Error fetching schedules', { position: 'top-right' });
          } finally {
            setLoading(false);
          }
        };
        fetchSchedules();
      } else {
        setAddScheduleError(data.responseStatusList.statusList[0].statusDesc || 'Failed to add schedule');
      }
    } catch (err) {
      setAddScheduleError('Error adding schedule');
    } finally {
      setAddScheduleLoading(false);
    }
  };

  // const [schedules, setSchedules] = useState([]);
  // const [loading, setLoading] = useState(true);
  // const [error, setError] = useState('');

  // // --- Add Schedule Modal State ---
  // const [showAddSchedule, setShowAddSchedule] = useState(false);
  // const [stationList, setStationList] = useState([]);
  // const [stationLoading, setStationLoading] = useState(false);
  // const [stationError, setStationError] = useState('');
  // const [selectedStation, setSelectedStation] = useState(null);

  // Fetch stations when Add Schedule modal opens
  useEffect(() => {
    if (showAddSchedule) {
      const fetchStations = async () => {
        setStationLoading(true);
        setStationError('');
        try {
          const auth = getAuth();
          const response = await fetch(`${API_BASE_URL}/station/list/needAllData`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${auth?.token}`,
              'Content-Type': 'application/json',
            },
          });
          const data = await response.json();
          if (data.responseStatusList.statusList[0].statusCode === 200) {
            setStationList(data.responseObject.data);
          } else {
            setStationError(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch stations');
            toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch stations', { position: 'top-right' });
          }
        } catch (err) {
          setStationError('Error fetching stations');
          toast.error('Error fetching stations', { position: 'top-right' });
        } finally {
          setStationLoading(false);
        }
      };
      fetchStations();
    }
  }, [showAddSchedule]);

  useEffect(() => {
    const fetchSchedules = async () => {
      setLoading(true);
      setError('');
      try {
        const auth = getAuth();
        const response = await fetch(`${API_BASE_URL}/schedule/train/${trainId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${auth?.token}`,
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
        if (data.responseStatusList.statusList[0].statusCode === 200) {
          // Sort by stop_number
          const sorted = [...data.responseObject.data].sort((a, b) => a.stop_number - b.stop_number);
          setSchedules(sorted);
        } else {
          setError(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch schedules');
          toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch schedules', { position: 'top-right' });
        }
      } catch (err) {
        setError('Error fetching schedules');
        toast.error('Error fetching schedules', { position: 'top-right' });
      } finally {
        setLoading(false);
      }
    };
    if (trainId) fetchSchedules();
  }, [trainId]);

  return (
    <div className="schedule-modal">
      <div className="schedule-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Add button only if not loading and no error */}
          {!loading && !error && (
            <button
              onClick={() => setShowAddSchedule(true)}
              style={{
                marginRight: 16,
                padding: '8px 24px',
                background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: 24,
                fontWeight: 700,
                fontSize: 17,
                boxShadow: '0 2px 8px #1976d233',
                cursor: 'pointer',
                transition: 'background 0.2s, transform 0.1s',
              }}
              onMouseOver={e => e.currentTarget.style.background = 'linear-gradient(90deg, #1565c0 0%, #1e88e5 100%)'}
              onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)'}
            >
              + Add
            </button>
          )}
          <h2>Train Schedules</h2>
        </div>
      </div>
      {showAddSchedule && (
        <div className="modal-overlay" style={{ zIndex: 2000, background: 'rgba(33, 33, 33, 0.25)', position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'auto' }}>
          <div className="modal-content" style={{ minWidth: 400, maxWidth: 540, background: '#f9fafc', padding: 32, borderRadius: 14, position: 'relative', boxShadow: '0 8px 32px #1976d222', margin: 12, overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
            <h3 style={{ marginBottom: 26, fontSize: 24, fontWeight: 700, color: '#1976d2', textAlign: 'center' }}>Add Train Schedule</h3>
            {stationLoading ? (
              <div style={{ textAlign: 'center', fontSize: 18, color: '#888' }}>Loading stations...</div>
            ) : stationError ? (
              <div style={{ color: 'red', textAlign: 'center', marginBottom: 16 }}>{stationError}</div>
            ) : (
              <form onSubmit={handleAddSchedule} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <StationDropdown stationList={stationList} selectedStation={selectedStation} setSelectedStation={setSelectedStation} />
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Stop Number</label>
                    <input type="number" name="stopNumber" value={addScheduleForm.stopNumber} onChange={handleAddScheduleChange} min="1" required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Platform Number</label>
                    <input type="number" name="platformNumber" value={addScheduleForm.platformNumber} onChange={handleAddScheduleChange} min="1" required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Arrival Time</label>
                    <input type="time" name="arrivalTime" value={addScheduleForm.arrivalTime || '01:00'} onChange={handleAddScheduleChange} required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} defaultValue="01:00" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Departure Time</label>
                    <input type="time" name="departureTime" value={addScheduleForm.departureTime || '13:00'} onChange={handleAddScheduleChange} required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} defaultValue="13:00" />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Day Offset</label>
                    <input type="number" name="dayOffset" value={addScheduleForm.dayOffset} onChange={handleAddScheduleChange} min="0" required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} />
                  </div>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 18, marginTop: 28 }}>
                    <label style={{ fontWeight: 500, color: '#1976d2', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input type="checkbox" name="isStart" checked={addScheduleForm.isStart} onChange={handleAddScheduleChange} style={{ accentColor: '#4caf50', width: 18, height: 18 }} /> Is Start
                    </label>
                    <label style={{ fontWeight: 500, color: '#f44336', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input type="checkbox" name="isEnd" checked={addScheduleForm.isEnd} onChange={handleAddScheduleChange} style={{ accentColor: '#f44336', width: 18, height: 18 }} /> Is End
                    </label>
                  </div>
                </div>
                {addScheduleError && <div style={{ color: 'red', marginTop: 4, marginBottom: 2, textAlign: 'center' }}>{addScheduleError}</div>}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 14, marginTop: 6 }}>
                  <button type="button" onClick={() => setShowAddSchedule(false)} disabled={addScheduleLoading} style={{
                    background: '#fff',
                    color: '#1976d2',
                    border: '1.5px solid #1976d2',
                    borderRadius: 22,
                    padding: '8px 28px',
                    fontWeight: 700,
                    fontSize: 16,
                    cursor: 'pointer',
                    transition: 'background 0.2s, color 0.2s',
                  }}
                  >Cancel</button>
                  <button type="submit" disabled={addScheduleLoading || !selectedStation} style={{
                    background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 22,
                    padding: '8px 28px',
                    fontWeight: 700,
                    fontSize: 16,
                    boxShadow: '0 2px 8px #1976d233',
                    cursor: addScheduleLoading || !selectedStation ? 'not-allowed' : 'pointer',
                    transition: 'background 0.2s, transform 0.1s',
                  }}
                  >{addScheduleLoading ? 'Adding...' : 'Add Schedule'}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {editTarget && (
        <div className="modal-overlay" style={{ zIndex: 2000, background: 'rgba(33,33,33,0.25)', position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'auto' }}>
          <div className="modal-content" style={{ minWidth: 400, maxWidth: 540, background: '#f9fafc', padding: 32, borderRadius: 14, position: 'relative', boxShadow: '0 8px 32px #1976d222', margin: 12, overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
            <h3 style={{ marginBottom: 26, fontSize: 24, fontWeight: 700, color: '#1976d2', textAlign: 'center' }}>Edit Schedule</h3>
            <form style={{ display: 'flex', flexDirection: 'column', gap: 18 }} onSubmit={e => { e.preventDefault(); handleEditSave(); }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Stop Number</label>
                  <input type="number" name="stop_number" value={editForm.stop_number} onChange={handleEditFormChange} min="1" required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Platform Number</label>
                  <input type="number" name="platformnumber" value={editForm.platformnumber} onChange={handleEditFormChange} min="1" required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Arrival Time</label>
                  <input type="time" name="arrival_time" value={editForm.arrival_time && /^\d{2}:\d{2}/.test(editForm.arrival_time) ? editForm.arrival_time.substring(0,5) : '01:00'} onChange={e => setEditForm(prev => ({ ...prev, arrival_time: e.target.value }))} required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} defaultValue="01:00" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Departure Time</label>
                  <input type="time" name="departure_time" value={editForm.departure_time && /^\d{2}:\d{2}/.test(editForm.departure_time) ? editForm.departure_time.substring(0,5) : '13:00'} onChange={e => setEditForm(prev => ({ ...prev, departure_time: e.target.value }))} required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} defaultValue="13:00" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontWeight: 600, color: '#333', marginBottom: 4, display: 'block' }}>Day Offset</label>
                  <input type="number" name="day_offset" value={editForm.day_offset} onChange={handleEditFormChange} min="0" required style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #bdbdbd', fontSize: 15 }} />
                </div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 18, marginTop: 28 }}>
                  <label style={{ fontWeight: 500, color: '#4caf50', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="checkbox" name="is_start" checked={!!editForm.is_start} onChange={handleEditFormChange} style={{ accentColor: '#4caf50', width: 18, height: 18 }} /> Is Start
                  </label>
                  <label style={{ fontWeight: 500, color: '#f44336', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="checkbox" name="is_end" checked={!!editForm.is_end} onChange={handleEditFormChange} style={{ accentColor: '#f44336', width: 18, height: 18 }} /> Is End
                  </label>
                </div>
              </div>
              {editError && <div style={{ color: 'red', marginTop: 4, marginBottom: 2, textAlign: 'center' }}>{editError}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 14, marginTop: 6 }}>
                <button type="button" onClick={handleEditCancel} disabled={editLoading} style={{
                  background: '#fff',
                  color: '#1976d2',
                  border: '1.5px solid #1976d2',
                  borderRadius: 22,
                  padding: '8px 28px',
                  fontWeight: 700,
                  fontSize: 16,
                  cursor: 'pointer',
                  transition: 'background 0.2s, color 0.2s',
                }}
                >Cancel</button>
                <button type="submit" disabled={editLoading} style={{
                  background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 22,
                  padding: '8px 28px',
                  fontWeight: 700,
                  fontSize: 16,
                  boxShadow: '0 2px 8px #1976d233',
                  cursor: editLoading ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s, transform 0.1s',
                }}
                >{editLoading ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {loading ? <Loader /> : error ? (
        <div style={{ color: 'red' }}>{error}</div>
      ) : schedules.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#888', marginTop: 40 }}>
          No schedule found for this train.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 40, width: '100%' }}>
          <div style={{ maxHeight: 340, overflowY: 'auto', width: '100%' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: 8, boxShadow: '0 2px 12px #0001', overflow: 'hidden' }}>
              <thead style={{ background: '#1976d2', color: '#fff' }}>
                <tr>
                <th style={{ padding: '12px 8px' }}>#</th>
                <th style={{ padding: '12px 8px', maxWidth: 120, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Station Name</th>
                <th style={{ padding: '12px 8px' }}>Arrival Time</th>
                <th style={{ padding: '12px 8px' }}>Departure Time</th>
                <th style={{ padding: '12px 8px' }}>Day Offset</th>
                <th style={{ padding: '12px 8px' }}>Stop Number</th>
                <th style={{ padding: '12px 8px' }}>Start</th>
                <th style={{ padding: '12px 8px' }}>End</th>
                <th style={{ padding: '12px 8px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((sch, idx) => (
                <tr key={sch.schedule_id} style={{ background: idx % 2 === 0 ? '#f8f9fa' : '#fff' }}>
                  <td style={{ textAlign: 'center', padding: '10px 6px', fontWeight: 600 }}>{sch.stop_number}</td>
                  <td style={{ padding: '10px 6px', fontWeight: 500, maxWidth: 120, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={sch.station_name}>{sch.station_name}</td>
                  <td style={{ padding: '10px 6px' }}>{sch.arrival_time || '--'}</td>
                  <td style={{ padding: '10px 6px' }}>{sch.departure_time || '--'}</td>
                  <td style={{ textAlign: 'center', padding: '10px 6px' }}>{sch.day_offset}</td>
                  <td style={{ textAlign: 'center', padding: '10px 6px' }}>{sch.stop_number}</td>
                  <td style={{ textAlign: 'center', padding: '10px 6px' }}>{sch.is_start ? <span style={{ color: '#4caf50', fontWeight: 700 }}>S</span> : ''}</td>
                  <td style={{ textAlign: 'center', padding: '10px 6px' }}>{sch.is_end ? <span style={{ color: '#f44336', fontWeight: 700 }}>E</span> : ''}</td>
                  <td style={{ textAlign: 'center', padding: '10px 6px' }}>
                    <button
                      style={{ marginRight: 8, color: '#1976d2', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600 }}
                      onClick={() => handleEditSchedule(sch)}
                    >Edit</button>
                    <button
                      style={{ color: '#e53935', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600 }}
                      onClick={() => handleDeleteSchedule(sch.schedule_id)}
                    >Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <div style={{ marginTop: 18, fontSize: 15, color: '#888', fontWeight: 500, textAlign: 'center' }}>
            <span style={{ color: '#4caf50', fontWeight: 700 }}>S</span>: Start &nbsp; | &nbsp; <span style={{ color: '#f44336', fontWeight: 700 }}>E</span>: End
          </div>
        </div>
      )}
      <ConfirmModal
        open={deleteConfirm.open}
        title="Delete Schedule"
        message="Are you sure you want to delete this schedule? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ open: false, scheduleId: null })}
      />
    </div>
  );
};

export default TrainSchedule;
