import React, { useEffect, useState } from 'react';
import { getAuth } from '../utils/Auth';
import Loader from './Loader';
import '../styles/trainList.css';
import { FaTrainSubway } from 'react-icons/fa6';
import EllipsisMenu from './EllipsisMenu';
import '../styles/ellipsisMenu.css';
import TrainEditModal from './TrainEditModal';
import TrainSchedule from './TrainSchedule';
import { handleJwtExpire } from '../utils/handleJwtExpire';
import ConfirmModal from './ConfirmModal';
import { toast } from 'react-toastify';

const TrainList = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [showAddModal, setShowAddModal] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [addForm, setAddForm] = useState({ train_name: '', total_seats: 510, seats_per_coach: 102 });
  const [trains, setTrains] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;
  // All modal and edit hooks at the top
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState({ open: false, train: null });

  useEffect(() => {
    const fetchTrains = async () => {
      setLoading(true);
      setError('');
      try {
        const auth = getAuth();
        const response = await fetch(`${API_BASE_URL}/train/list?page=${page}&limit=${limit}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth?.token}`
          }
        });
        const data = await response.json();
        if (handleJwtExpire(data)) return;
        if (data.responseStatusList.statusList[0].statusCode === 200) {
          setTrains(data.responseObject.data);
          setPagination(data.responseObject.pagination);
        } else {
          setError(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch trains');
        }
      } catch (err) {
        setError('Error fetching trains');
      } finally {
        setLoading(false);
      }
    };
    fetchTrains();
  }, [page]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  // Add Train Modal handlers
  const handleAddChange = (e) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleAddTrain = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddError('');
    try {
      const auth = getAuth();
      const response = await fetch(`${API_BASE_URL}/train`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth?.token}`
        },
        body: JSON.stringify({
          train_name: addForm.train_name,
          // Enforce fixed seat values
          total_seats: 510,
          seats_per_coach: 102
        })
      });
      const data = await response.json();
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        setShowAddModal(false);
        // Reset keeping fixed values for future additions
        setAddForm({ train_name: '', total_seats: 510, seats_per_coach: 102 });
        setPage(1); // Optionally reset to first page
        toast.success('Train added successfully!', { position: 'top-right' });
        // Refetch trains
        const fetchTrains = async () => {
          setLoading(true);
          setError('');
          try {
            const auth = getAuth();
            const response = await fetch(`${API_BASE_URL}/train/list?page=1&limit=${limit}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${auth?.token}`
              }
            });
            const data = await response.json();
            if (handleJwtExpire(data)) return;
            if (data.responseStatusList.statusList[0].statusCode === 200) {
              setTrains(data.responseObject.data);
              setPagination(data.responseObject.pagination);
            } else {
              setError(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch trains');
              toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to fetch trains', { position: 'top-right' });
            }
          } catch (err) {
            setError('Error fetching trains');
            toast.error('Error fetching trains', { position: 'top-right' });
          } finally {
            setLoading(false);
          }
        };
        fetchTrains();
      } else {
        setAddError(data.responseStatusList.statusList[0].statusDesc || 'Failed to add train');
        toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to add train', { position: 'top-right' });
      }
    } catch (err) {
      setAddError('Error adding train');
      toast.error('Error adding train', { position: 'top-right' });
    } finally {
      setAddLoading(false);
    }
  };

  // State for schedule modal
  const [selectedTrain, setSelectedTrain] = useState(null);

  // Handle train row click
  const handleTrainClick = (train) => {
    setSelectedTrain(train);
  };

  // Handler for edit
  const handleEditTrain = (train) => {
    setEditTarget(train);
    setEditModalOpen(true);
    setEditError("");
  };

  // Save edit
  const handleSaveEdit = async (form) => {
    setEditLoading(true);
    setEditError("");
    try {
      const auth = getAuth();
      const response = await fetch(`${API_BASE_URL}/train/${editTarget.train_id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${auth?.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          train_name: form.train_name,
          // Keep seat values unchanged (not editable by admin)
          total_seats: Number(editTarget.total_seats),
          seats_per_coach: Number(editTarget.seats_per_coach)
        })
      });
      const data = await response.json();
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        setEditModalOpen(false);
        setEditTarget(null);
        toast.success('Train updated successfully!', { position: 'top-right' });
        // Refetch trains
        setLoading(true);
        const refreshed = await fetch(`${API_BASE_URL}/train/list?page=${page}&limit=${limit}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth?.token}`
          }
        });
        const refreshedData = await refreshed.json();
        setTrains(refreshedData.responseObject.data);
        setPagination(refreshedData.responseObject.pagination);
        setLoading(false);
      } else {
        setEditError(data.responseStatusList.statusList[0].statusDesc || 'Failed to edit train');
        toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to edit train', { position: 'top-right' });
      }
    } catch (err) {
      setEditError('Error editing train');
      toast.error('Error editing train', { position: 'top-right' });
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteTrain = (train) => {
    setConfirmDelete({ open: true, train });
  };

  const confirmDeleteTrain = async () => {
    const train = confirmDelete.train;
    setConfirmDelete({ open: false, train: null });
    setLoading(true);
    setError("");
    try {
      const auth = getAuth();
      const response = await fetch(`${API_BASE_URL}/train/${train.train_id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${auth?.token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        // Refetch trains
        const refreshed = await fetch(`${API_BASE_URL}/train/list?page=${page}&limit=${limit}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth?.token}`
          }
        });
        const refreshedData = await refreshed.json();
        setTrains(refreshedData.responseObject.data);
        setPagination(refreshedData.responseObject.pagination);
        toast.error(`Train "${train.train_name}" deleted successfully!`, { position: 'top-right' });
      } else {
        setError(data.responseStatusList.statusList[0].statusDesc || 'Failed to delete train');
        toast.error(data.responseStatusList.statusList[0].statusDesc || 'Failed to delete train', { position: 'top-right' });
      }
    } catch (err) {
      setError('Error deleting train');
      toast.error('Error deleting train', { position: 'top-right' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="train-list-container">
      {editModalOpen && editTarget && (
        <TrainEditModal
          train={editTarget}
          onClose={() => { setEditModalOpen(false); setEditTarget(null); }}
          onSave={handleSaveEdit}
          loading={editLoading}
        />
      )}
      {loading ? (
        <Loader fullscreen={true} overlay="none" />
      ) : error && toast.error(error, { position: 'top-right' })}
      {!loading && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>All Trains</h2>
            <button className="add-train-btn" onClick={() => setShowAddModal(true)}>+ Add Train</button>
          </div>

          {/* Add Train Modal */}
          {showAddModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h3>Add New Train</h3>
                <form onSubmit={handleAddTrain} className="add-train-form">
                  <label>Train Name
                    <input type="text" name="train_name" value={addForm.train_name} onChange={handleAddChange} required />
                  </label>
                  <label>Total Seats (fixed)
                    <input type="number" name="total_seats" value={addForm.total_seats} onChange={handleAddChange} min="1" disabled readOnly />
                  </label>
                  <label>Seats per Coach (fixed)
                    <input type="number" name="seats_per_coach" value={addForm.seats_per_coach} onChange={handleAddChange} min="1" disabled readOnly />
                  </label>
                  {addError && <div className="error-message">{addError}</div>}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                    <button type="button" onClick={() => setShowAddModal(false)} disabled={addLoading}>Cancel</button>
                    <button type="submit" disabled={addLoading}>{addLoading ? 'Adding...' : 'Add Train'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="train-cards">
            {trains.map((train, idx) => (
              <div className="train-card" key={train.train_id} onClick={() => handleTrainClick(train)} style={{ position: 'relative', cursor: 'pointer', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <FaTrainSubway size={32} style={{ color: '#1976d2' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{train.train_name}</div>
                    <div style={{ color: '#555', fontSize: 14, lineHeight: '1.3' }}>
                      <div>Total Seats: {train.total_seats}</div>
                      <div>Seats/Coach: {train.seats_per_coach}</div>
                    </div>
                  </div>
                  <EllipsisMenu
                    onEdit={() => handleEditTrain(train)}
                    onDelete={() => handleDeleteTrain(train)}
                  />
                </div>
              </div>
            ))}
          </div>
          {/* Pagination Controls */}
          {pagination && (
            <div className="pagination">
              <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1}>Prev</button>
              <span>Page {pagination.currentPage || page} of {pagination.totalPages}</span>
              <button onClick={() => handlePageChange(page + 1)} disabled={page >= pagination.totalPages}>Next</button>
            </div>
          )}
          <ConfirmModal
            open={confirmDelete.open}
            title="Delete Train"
            message={confirmDelete.train ? `Are you sure you want to delete train "${confirmDelete.train.train_name}"?` : ''}
            onConfirm={confirmDeleteTrain}
            onCancel={() => setConfirmDelete({ open: false, train: null })}
          />
        {/* Train Schedule Modal */}
        {selectedTrain && (
          <div className="modal-overlay" style={{ zIndex: 1000 }}>
            <div className="modal-content" style={{ minWidth: 665, background: '#fff', padding: 24, borderRadius: 8, position: 'relative' }}>
              <div style={{ position: 'absolute', top: 12, right: 12, fontSize: 18, cursor: 'pointer' }}
                onMouseEnter={e => e.target.style.fontWeight = 'bold'}
                onMouseLeave={e => e.target.style.fontWeight = 'normal'}
                onClick={() => setSelectedTrain(null)}
              >
                &times;
              </div>
              <TrainSchedule trainId={selectedTrain.train_id} onClose={() => setSelectedTrain(null)} />
            </div>
          </div>
        )}
        </>
      )}
  </div>
  );
};

export default TrainList;
