import React, { useState, useRef, useEffect } from 'react';
import { FiMoreVertical } from 'react-icons/fi';
import '../styles/ellipsisMenu.css';

const EllipsisMenu = ({ onEdit, onDelete }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="ellipsis-menu-wrapper" ref={menuRef}>
      <button className="ellipsis-btn" onClick={e => { e.stopPropagation(); setOpen(v => !v); }}>
        <FiMoreVertical size={22} />
      </button>
      {open && (
        <div className="ellipsis-dropdown">
          <button className="ellipsis-action" onClick={e => { e.stopPropagation(); setOpen(false); onEdit && onEdit(); }}>Edit</button>
          <button className="ellipsis-action delete" onClick={e => { e.stopPropagation(); setOpen(false); onDelete && onDelete(); }}>Delete</button>
        </div>
      )}
    </div>
  );
};

export default EllipsisMenu;
