import React from "react";
import { X } from 'lucide-react';

export default function Modal({ title, children, onClose, wide = false, className = '' }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className={`modal-card ${wide ? 'wide' : ''} ${className}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children, full }) {
  return <label className={full ? "field full" : "field"}><span>{label}</span>{children}</label>;
}
