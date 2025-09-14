import React, { useEffect, useState } from 'react';
import API_URLS from '../utils/apiUrls';
import { getAuth } from '../utils/Auth';
import '../styles/trainList.css';
import EllipsisMenu from './EllipsisMenu';
import '../styles/ellipsisMenu.css';
import StationEditModal from './StationEditModal';
import ConfirmModal from './ConfirmModal';
import { toast } from 'react-toastify';
import Loader from './Loader';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const StationList = () => {
  const [stations, setStations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Add modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [addForm, setAddForm] = useState({ station_name: '', station_location: '', total_platform: '' });

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  useEffect(() => {
    const fetchStations = async () => {
      setLoading(true);
      setError('');
      try {
        const auth = getAuth();
        const response = await fetch(`${API_BASE_URL}/station/list?page=${page}&limit=${limit}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth?.token}`
          },
          body: JSON.stringify({ page, limit })
        });
        const data = await response.json();
        if (data.responseStatusList.statusList[0].statusCode === 200) {
          setStations(data.responseObject.data);
          setPagination(data.responseObject.pagination);
        } else {
          setError(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch stations');
        }
      } catch (err) {
        setError('Error fetching stations');
      } finally {
        setLoading(false);
      }
    };
    fetchStations();
  }, [page]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  // Add station modal handlers
  const handleAddChange = (e) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleAddStation = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddError('');
    try {
      const auth = getAuth();
      const response = await fetch(`${API_BASE_URL}/station`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth?.token}`
        },
        body: JSON.stringify({
          station_name: addForm.station_name,
          station_location: addForm.station_location,
          total_platform: Number(addForm.total_platform)
        })
      });
      const data = await response.json();
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        setShowAddModal(false);
        setAddForm({ station_name: '', station_location: '', total_platform: '' });
        setPage(1);
        toast.success('Station added successfully!', { position: 'top-right' });
        // Refetch stations
        setLoading(true);
        setError('');
        const auth = getAuth();
        const response = await fetch(`${API_BASE_URL}/station/list?page=1&limit=${limit}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth?.token}`
          },
          body: JSON.stringify({ page: 1, limit })
        });
        const data = await response.json();
        if (data.responseStatusList.statusList[0].statusCode === 200) {
          setStations(data.responseObject.data);
          setPagination(data.responseObject.pagination);
        } else {
          setError(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch stations');
        }
        setLoading(false);
      } else {
        setAddError(data.responseStatusList.statusList[0].statusDesc || 'Failed to add station');
        toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to add station', { position: 'top-right' });
      }
    } catch (err) {
      setAddError('Error adding station');
    } finally {
      setAddLoading(false);
    }
  };

  // Handler for edit
  const handleEditStation = (station) => {
    setEditTarget(station);
    setShowEditModal(true);
    setEditError('');
  };

  // Handler to close edit modal
  const handleCloseEdit = () => {
    setShowEditModal(false);
    setEditTarget(null);
    setEditError('');
  };

  // Handler to save edit
  const handleSaveEdit = async (form) => {
    setEditLoading(true);
    setEditError('');
    try {
      const auth = getAuth();
      const response = await fetch(API_URLS.STATION(editTarget.station_id), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${auth?.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          station_name: form.station_name,
          station_location: form.station_location,
          total_platform: Number(form.total_platform)
        })
      });
      const data = await response.json();
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        setShowEditModal(false);
        setEditTarget(null);
        // Refetch stations
        setLoading(true);
        setError('');
        const auth = getAuth();
        const refreshed = await fetch(`${API_BASE_URL}/station/list?page=${page}&limit=${limit}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth?.token}`
          },
          body: JSON.stringify({ page, limit })
        });
        const refreshedData = await refreshed.json();
        if (refreshedData.responseStatusList.statusList[0].statusCode === 200) {
          setStations(refreshedData.responseObject.data);
          setPagination(refreshedData.responseObject.pagination);
        }
        setLoading(false);
        // Show toast if available
        toast.success('Station updated successfully', { position: 'top-right' });
      } else {
        setEditError(data.responseStatusList.statusList[0].statusDesc || 'Failed to edit station');
        toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to edit station', { position: 'top-right' });
      }
    } catch (err) {
      setEditError('Error editing station');
      toast.error('Error editing station', { position: 'top-right' });
    } finally {
      setEditLoading(false);
    }
  };

  // State for confirm modal
  const [confirmDelete, setConfirmDelete] = useState({ open: false, station: null });

  // Handler to open confirm modal
  const handleDeleteStation = (station) => {
    setConfirmDelete({ open: true, station });
  };

  // Handler to confirm deletion
  const confirmDeleteStation = async () => {
    const station = confirmDelete.station;
    setConfirmDelete({ open: false, station: null });
    setLoading(true);
    setError("");
    try {
      const auth = getAuth();
      const response = await fetch(API_URLS.STATION(station.station_id), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${auth?.token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        // Refetch stations
        const refreshed = await fetch(`${API_BASE_URL}/station/list?page=${page}&limit=${limit}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth?.token}`
          },
          body: JSON.stringify({ page, limit })
        });
        const refreshedData = await refreshed.json();
        if (refreshedData.responseStatusList.statusList[0].statusCode === 200) {
          setStations(refreshedData.responseObject.data);
          setPagination(refreshedData.responseObject.pagination);
        }
        toast.error(`Station "${station.station_name}" deleted successfully!`, { position: 'top-right' });
      } else {
        setError(data.responseStatusList.statusList[0].statusDesc || 'Failed to delete station');
        toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to delete station', { position: 'top-right' });
      }
    } catch (err) {
      setError('Error deleting station');
      toast.error('Error deleting station', { position: 'top-right' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="train-list-container">
      {loading ? (
        <Loader fullscreen={true} overlay="none" />
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>All Stations</h2>
            <button className="add-train-btn" onClick={() => setShowAddModal(true)}>+ Add Station</button>
          </div>
          {/* Add Station Modal */}
          {showAddModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h3>Add New Station</h3>
                <form onSubmit={handleAddStation} className="add-train-form">
                  <label>Station Name
                    <input type="text" name="station_name" value={addForm.station_name} onChange={handleAddChange} required />
                  </label>
                  <label>Location
                    <input type="text" name="station_location" value={addForm.station_location} onChange={handleAddChange} required />
                  </label>
                  <label>Total Platforms
                    <input type="number" name="total_platform" value={addForm.total_platform} onChange={handleAddChange} required min="1" />
                  </label>
                  {addError && <div className="error-message">{addError}</div>}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                    <button type="button" onClick={() => setShowAddModal(false)} disabled={addLoading}>Cancel</button>
                    <button type="submit" disabled={addLoading}>{addLoading ? 'Adding...' : 'Add Station'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {/* Edit Station Modal */}
          {showEditModal && editTarget && (
            <StationEditModal
              station={editTarget}
              onClose={handleCloseEdit}
              onSave={handleSaveEdit}
              loading={editLoading}
            />
          )}
          <div className="train-cards">
            {stations.map(station => (
              <div className="train-card" key={station.station_id} style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 2 }} onClick={e => e.stopPropagation()}>
                  <EllipsisMenu onEdit={() => handleEditStation(station)} onDelete={() => handleDeleteStation(station)} />
                </div>
                <div className="train-logo">
                  {/* You can use a station icon here if desired */}
                  <span role="img" aria-label="station" style={{ fontSize: '2rem' }}>🚉</span>
                </div>
                <div className="train-details">
                  <div className="train-name">{station.station_name}</div>
                  <div className="train-meta">
                    <span>Location: {station.station_location}</span>
                  </div>
                  <div className="train-meta">
                    <span>Total Platforms: {station.total_platform}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {pagination && (
            <div className="pagination">
              <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1}>Prev</button>
              <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
              <button onClick={() => handlePageChange(page + 1)} disabled={page >= pagination.totalPages}>Next</button>
            </div>
          )}
        </>
      )}
      {confirmDelete.open && (
        <ConfirmModal
          open={confirmDelete.open}
          title="Delete Station"
          message={confirmDelete.station ? `Are you sure you want to delete station \"${confirmDelete.station.station_name}\"?` : ''}
          onConfirm={confirmDeleteStation}
          onCancel={() => setConfirmDelete({ open: false, station: null })}
        />
      )}
    </div>
  );
};

export default StationList;
