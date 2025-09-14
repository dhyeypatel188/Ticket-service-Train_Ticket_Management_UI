import React, { useEffect, useState } from 'react';
import API_URLS from '../utils/apiUrls';
import { del } from '../utils/api';
import ConfirmModal from './ConfirmModal';
import { toast } from 'react-toastify';
import Loader from './Loader';

const groupTickets = (tickets) => {
  // Group by group_id; null group_id are their own group
  const groups = {};
  tickets.forEach(ticket => {
    const key = ticket.group_id || `${ticket.seat_no}_${ticket.booked_at}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(ticket);
  });
  // Convert to array of groups
  return Object.values(groups);
};

const UserBookedTickets = () => {
  const [editTicket, setEditTicket] = useState(null); // ticket being edited
  const [editForm, setEditForm] = useState({ name: '', age: '', gender: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Edit button handler
  const handleEdit = (ticket) => {
    setEditTicket(ticket);
    setEditForm({
      name: ticket.passenger_name || '',
      age: ticket.passenger_age || '',
      gender: ticket.passenger_gender || '',
    });
    setEditError('');
  };

  // Edit form change handler
  const handleEditFormChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  // Submit PATCH request
  const handleEditSubmit = async () => {
    if (!editTicket) return;
    setEditLoading(true);
    setEditError('');
    try {
      const res = await fetch(`http://localhost/api/ticket/${editTicket.ticket_id || editTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passenger_name: editForm.name,
          passenger_age: parseInt(editForm.age, 10),
          passenger_gender: editForm.gender,
        }),
      });
      if (!res.ok) throw new Error('Failed to update ticket');
      // Update UI
      setTickets((prev) => prev.map((t) =>
        (t.ticket_id === editTicket.ticket_id ? {
          ...t,
          passenger_name: editForm.name,
          passenger_age: parseInt(editForm.age, 10),
          passenger_gender: editForm.gender,
        } : t)
      ));
      setEditTicket(null);
      setEditLoading(false);
      toast.success('Ticket updated!', { position: 'top-right' });
    } catch (e) {
      setEditError('Failed to update ticket.');
      setEditLoading(false);
    }
  };

  // Cancel edit
  const handleEditCancel = () => {
    setEditTicket(null);
    setEditError('');
  };

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, ticketId: null, group: null });

  // Show ConfirmModal for single ticket
  const handleDelete = (ticketId) => {
    console.log('Delete button clicked for ticket:', ticketId);
    if (!ticketId) return;
    setDeleteConfirm({ open: true, ticketId, group: null });
    console.log('Delete modal opened for ticket:', ticketId);
  };

  // Show ConfirmModal for group
  const handleDeleteGroup = (group) => {
    console.log('Delete Group button clicked for group:', group);
    if (!group || !group.length) return;
    setDeleteConfirm({ open: true, ticketId: null, group });
    console.log('Delete modal opened for group:', group);
  };

  // ConfirmModal: Cancel
  const cancelDelete = () => {
    console.log('Delete modal cancelled');
    setDeleteConfirm({ open: false, ticketId: null, group: null });
  };

  // ConfirmModal: Confirm
  const confirmDelete = async () => {
    console.log('Delete confirmed:', deleteConfirm);
    if (deleteConfirm.ticketId) {
      const ticketId = deleteConfirm.ticketId;
      setDeleting((prev) => ({ ...prev, [ticketId]: true }));
      try {
        await del(`${API_URLS.TICKET}/${ticketId}`);
        setTickets((prev) => prev.filter((t) => t.ticket_id !== ticketId));
        toast.error('Ticket deleted!', { position: 'top-right' });
        console.log('Ticket deleted:', ticketId);
      } catch (e) {
        toast.error('Failed to delete ticket.', { position: 'top-right' });
        console.error('Failed to delete ticket:', ticketId, e);
      }
      setDeleting((prev) => ({ ...prev, [ticketId]: false }));
    } else if (deleteConfirm.group) {
      const ids = deleteConfirm.group.map((t) => t.ticket_id).filter(Boolean);
      setDeleting((prev) => ({ ...prev, ...Object.fromEntries(ids.map(id => [id, true])) }));
      let allSuccess = true;
      for (const ticket of deleteConfirm.group) {
        if (!ticket.ticket_id) continue;
        try {
          await del(`${API_URLS.TICKET}/${ticket.ticket_id}`);
          console.log('Ticket deleted in group:', ticket.ticket_id);
        } catch (e) {
          allSuccess = false;
          console.error('Failed to delete ticket in group:', ticket.ticket_id, e);
        }
      }
      setTickets((prev) => prev.filter((t) => !ids.includes(t.ticket_id)));
      setDeleting((prev) => ({ ...prev, ...Object.fromEntries(ids.map(id => [id, false])) }));
      if (allSuccess) {
        toast.error('All tickets in group deleted!', { position: 'top-right' });
      } else {
        toast.error('Some tickets in group failed to delete.', { position: 'top-right' });
      }
    }
    setDeleteConfirm({ open: false, ticketId: null, group: null });
    console.log('Delete modal closed');
  };



  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      setError('User not logged in.');
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(API_URLS.USER_TICKETS(userId))
      .then(res => res.json())
      .then(json => {
        const data = (json && json.responseObject && json.responseObject.data) || [];
        setTickets(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to fetch tickets.');
        setLoading(false);
      });
  }, []);

  const groups = groupTickets(tickets);

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 32 }}>
      <h2 style={{ marginBottom: 24 }}>My Booked Tickets</h2>
      {/* Show a visible message if any delete is in progress */}
      {Object.values(deleting).some(Boolean) && (
        <div style={{background:'#fffbe6',color:'#b26a00',padding:'10px 18px',borderRadius:8,marginBottom:16,border:'1.5px solid #ffe082',fontWeight:600}}>
          Deleting ticket(s)...
        </div>
      )}

      {loading && <Loader message="Loading your tickets..." overlay="dim" />}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {!loading && !error && groups.length === 0 && (
        <div style={{ color: '#888' }}>No tickets found.</div>
      )}
      {!loading && !error && groups.map((group, i) => (
        <div key={i} style={{
          marginBottom: 32,
          border: '1px solid #e5e7eb',
          borderRadius: 10,
          background: '#f8fafc',
          boxShadow: '0 2px 8px #6366f110',
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'inherit' }}>
            <thead>
              <tr style={{ background: '#e0e7ef' }}>
                <th style={{ padding: 8, textAlign: 'left' }}>Seat No</th>
                <th style={{ padding: 8, textAlign: 'left' }}>Passenger</th>
                <th style={{ padding: 8, textAlign: 'left' }}>Age</th>
                <th style={{ padding: 8, textAlign: 'left' }}>Gender</th>
                <th style={{ padding: 8, textAlign: 'left' }}>Train</th>
                <th style={{ padding: 8, textAlign: 'left' }}>Journey Start</th>
                <th style={{ padding: 8, textAlign: 'left' }}>Booked At</th>
                              </tr>
            </thead>
            <tbody>
              {group.map((ticket, j) => (
  editTicket && editTicket.ticket_id === ticket.ticket_id ? (
    <tr key={j} style={{ borderBottom: '1px solid #f1f5f9', background: '#eef2ff' }}>
      <td style={{ padding: 8 }}>{ticket.seat_no}</td>
      <td style={{ padding: 8 }}>
        <input
          type="text"
          value={editForm.name}
          onChange={e => handleEditFormChange('name', e.target.value)}
          style={{ width: 90, padding: 4, borderRadius: 4, border: '1px solid #c7d2fe' }}
        />
      </td>
      <td style={{ padding: 8 }}>
        <input
          type="number"
          value={editForm.age}
          onChange={e => handleEditFormChange('age', e.target.value)}
          style={{ width: 50, padding: 4, borderRadius: 4, border: '1px solid #c7d2fe' }}
        />
      </td>
      <td style={{ padding: 8 }}>
        <select
          value={editForm.gender}
          onChange={e => handleEditFormChange('gender', e.target.value)}
          style={{ width: 80, padding: 4, borderRadius: 4, border: '1px solid #c7d2fe' }}
        >
          <option value="">Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </td>
      <td style={{ padding: 8 }}>{ticket.train_name}</td>
      <td style={{ padding: 8 }}>{ticket.journey_start_at}</td>
      <td style={{ padding: 8 }}>{new Date(ticket.booked_at).toLocaleString()}</td>
      <td style={{ padding: 8 }}>
        <button
          style={{ background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', marginRight: 6, cursor: 'pointer' }}
          onClick={handleEditSubmit}
          disabled={editLoading || !editForm.name || !editForm.age || !editForm.gender}
        >{editLoading ? 'Saving...' : 'Save'}</button>
        <button
          style={{ background: '#eee', color: '#222', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}
          onClick={handleEditCancel}
          disabled={editLoading}
        >Cancel</button>
        {editError && <div style={{ color: 'red', marginTop: 4 }}>{editError}</div>}
      </td>
    </tr>
  ) : (
    <tr key={j} style={{ borderBottom: '1px solid #f1f5f9' }}>
      <td style={{ padding: 8 }}>{ticket.seat_no}</td>
      <td style={{ padding: 8 }}>{ticket.passenger_name}</td>
      <td style={{ padding: 8 }}>{ticket.passenger_age}</td>
      <td style={{ padding: 8 }}>{ticket.passenger_gender}</td>
      <td style={{ padding: 8 }}>{ticket.train_name}</td>
      <td style={{ padding: 8 }}>{ticket.journey_start_at}</td>
      <td style={{ padding: 8 }}>{new Date(ticket.booked_at).toLocaleString()}</td>
      <td style={{ padding: 8 }}>
        <button
          style={{ background: '#6366f1', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', marginRight: 8 }}
          onClick={() => handleEdit(ticket)}
        >Edit</button>
        <button
          style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}
          onClick={() => handleDelete(ticket.ticket_id)}
          disabled={deleting[ticket.ticket_id]}
        >{deleting[ticket.ticket_id] ? 'Deleting...' : 'Delete'}</button>
      </td>
    </tr>
  )
))}
            </tbody>
          </table>
          {group.length > 1 && (
            <div style={{ display: 'flex', gap: 12, margin: '12px 0 0 8px' }}>
              <button
                style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 16px', cursor: 'pointer' }}
                onClick={() => handleDeleteGroup(group)}
                disabled={group.some(ticket => deleting[ticket.ticket_id])}
              >{group.some(ticket => deleting[ticket.ticket_id]) ? 'Deleting...' : 'Delete Group'}</button>
            </div>
          )}
        </div>
      ))}
    {/* ConfirmModal for delete */}
    <ConfirmModal
      open={deleteConfirm.open}
      title={deleteConfirm.group ? "Delete Ticket Group" : "Delete Ticket"}
      message={deleteConfirm.group ? "Are you sure you want to delete all tickets in this group? This action cannot be undone." : "Are you sure you want to delete this ticket? This action cannot be undone."}
      onConfirm={confirmDelete}
      onCancel={cancelDelete}
    />
  </div>
  );
};

export default UserBookedTickets;
