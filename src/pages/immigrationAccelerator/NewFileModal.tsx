// src/features/immigration/NewFileModal.tsx
import React, { useState } from 'react';
import { FileType, FileStatus } from './types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (url:string) => void; // Callback to trigger after successful creation, returns new file's URL
}

const NewFileModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<FileType>('Spousal Sponsorship - Inland');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/.netlify/functions/create-file', {
        method: 'POST',
        body: JSON.stringify({ name, type, status: 'Initiated' as FileStatus }),
      });

      let result: any = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (!response.ok) {
        throw new Error(result?.error || `Failed to create file (HTTP ${response.status}).`);
      }
      if (!result?.id) {
        throw new Error('Server did not return a file id.');
      }
      onSuccess(result.id);
      onClose();
      setName('');
    } catch (err: any) {
      console.error("Creation failed", err);
      setError(err?.message || 'Failed to create file. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Create New Client File</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Client Name</label>
            <input 
              required 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="e.g. John Doe"
            />
          </div>
          
          <div className="form-group">
            <label>Application Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as FileType)}>
              <option value="PGWP">PGWP</option>
              <option value="Study Permit">Study Permit</option>
              <option value="Visitor Visa">Visitor Visa</option>
              <option value="Super Visa">Super Visa</option>
              <option value="Spousal Sponsorship - Inland">Spousal Sponsorship (Inland)</option>
              <option value="Spousal Sponsorship - Outland">Spousal Sponsorship (Outland)</option>
              <option value="Express Entry">Express Entry</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {error && <div className="modal-error" role="alert">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create File'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewFileModal;