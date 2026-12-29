// src/features/immigration/ImmigrationDashboard.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { ImmigrationFile } from './types';
import NewFileModal from './NewFileModal';
import { useNavigate } from 'react-router-dom';
import './immigration.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRefresh, faPlus } from '@fortawesome/free-solid-svg-icons';

const ImmigrationDashboard: React.FC = () => {
  const [files, setFiles] = useState<ImmigrationFile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchFiles();
  }, []);

  const BASEURL = '/immigrationaccelerator';

  const fetchFiles = async () => {
  setLoading(true);
  setFetchError('');
  try {
    const response = await fetch('/.netlify/functions/get-files');
    let data: any = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    if (!response.ok) {
      throw new Error(data?.error || `Failed to load files (HTTP ${response.status}).`);
    }
    setFiles(data as ImmigrationFile[]);
  } catch (error: any) {
    console.error('Error fetching files via Netlify:', error);
    setFetchError(error?.message || 'Failed to load files.');
  } finally {
    setLoading(false);
  }
};

  const sortedFiles = useMemo(() => {
    return [...files]
      .filter(f => (showArchived || f.status !== 'Archived') && f.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        // 1. Recently Edited (Descending) - Comparing ISO strings/Timestamps
        const dateA = new Date(a.last_edited).getTime();
        const dateB = new Date(b.last_edited).getTime();
        if (dateA !== dateB) return dateB - dateA;

        // 2. File Type
        if (a.type !== b.type) return a.type.localeCompare(b.type);

        // 3. Name
        return a.name.localeCompare(b.name);
      });
  }, [files, searchTerm, showArchived]);

  if (loading) return <div className="loading-state">Loading your files...</div>;

  const handleCreationSuccess = (url: string) => {
    navigate(`${BASEURL}/${url}`);
  };

  return (
    <div className="immigration-page">
      <header className="dashboard-header">
        <h1>Client Files</h1>
        <div className="header-controls">
          <input 
            type="text" 
            placeholder="Search by name..." 
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {/* Refresh button is handy for clerical apps */}
          <label className="archive-toggle">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            Show archived
          </label>
          <button onClick={fetchFiles} className="refresh-btn"><FontAwesomeIcon icon={faRefresh} /></button>
          <button 
            className="btn-primary main-cta" 
            onClick={() => setIsModalOpen(true)}
          >
            <div className="cta-Icon"><FontAwesomeIcon icon={faPlus} /></div>
          </button>
        </div>
      </header>
      {/* The Modal Logic */}
      <NewFileModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleCreationSuccess}
      />
      {fetchError && (
        <div className="error-state" role="alert">
          <strong>Could not load files:</strong> {fetchError}
          <button className="btn-secondary" onClick={fetchFiles}>Retry</button>
        </div>
      )}
      <div className="file-list-container">
        {sortedFiles.length > 0 ? (
          sortedFiles.map(file => (
            <div key={file.id} className="file-card" onClick={() => navigate(`${BASEURL}/${file.id}`)}>
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-type">{file.type}</span>
              </div>
              <div className={`status-badge status-${file.status.replace(/\s+/g, '-').toLowerCase()}`}>
                {file.status}
              </div>
            </div>
          ))
        ) :
        searchTerm.length > 0 ? <div className="empty-state">No files found matching "{searchTerm}"</div>
        : (
          <div></div>
      )}
      </div>
    </div>
  );
};

export default ImmigrationDashboard;