// src/features/immigration/FileDetail.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TaskRunner from './TaskRunner';
import DocumentChecklist from './DocumentChecklist';
import SpousalPdfForms from './SpousalPdfForms';
import { getAnswers, isFieldVisible } from './formRules';
import { ImmigrationFile, Task, Document, FileStatus, ClientForm, FormField } from './types';
import './immigration.css';
import { MONTH_YEAR_FIELDS, formatDateForAdmin } from './dateFormat';

export const adminDisplayValue = (field: FormField, answer: any): any => {
  if (typeof answer !== 'string' || answer.trim() === '') return answer;
  if (field.type !== 'date' && !MONTH_YEAR_FIELDS.has(field.id)) return answer;
  return formatDateForAdmin(answer) || answer;
};

const CopyableAnswer: React.FC<{ answer: string | boolean | any[] | null }> = ({ answer }) => {
  const [copied, setCopied] = useState(false);

  const isAnswered =
    answer !== null &&
    answer !== undefined &&
    answer !== '' &&
    !(Array.isArray(answer) && answer.length === 0);

  // Format the display text: false is a valid boolean answer, not "Not answered".
  const displayValue = !isAnswered
    ? 'Not answered'
    : typeof answer === 'boolean'
      ? (answer ? 'Yes' : 'No')
      : Array.isArray(answer)
        ? answer.join(', ')
        : answer.toString();

  const handleCopy = () => {
    if (!isAnswered) return;
    navigator.clipboard.writeText(displayValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 1000);
  };

  return (
    <div className="copyable-wrapper">
      <button 
        className={`copyable-answer-btn ${!isAnswered ? 'empty' : ''}`}
        onClick={handleCopy}
        disabled={!isAnswered}
        title={isAnswered ? "Click to copy" : ""}
      >
        {displayValue}
      </button>
      {copied && <span className="copied-tooltip">(copied)</span>}
    </div>
  );
};

const FileDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [file, setFile] = useState<ImmigrationFile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientForm, setClientForm] = useState<ClientForm | null>(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const fetchFullFileData = async () => {
      try {
        const response = await fetch(`/.netlify/functions/get-file-detail?id=${id}`);
        let data: any = null;
        try {
          data = await response.json();
        } catch {
          data = null;
        }
        if (!response.ok) {
          throw new Error(data?.error || `Failed to load file (HTTP ${response.status}).`);
        }
        if (!data) throw new Error('Server returned an invalid response.');
        if (data.file) setFile(data.file);
        if (data.tasks) setTasks(data.tasks);
        if (data.documents) setDocs(data.documents);
        if (data.clientForm) setClientForm(data.clientForm);
      } catch (err: any) {
        console.error("Error loading file detail:", err);
        setLoadError(err?.message || 'Failed to load file.');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchFullFileData();
  }, [id]);

  const toggleFormSection = async (sectionId: string, currentStatus: boolean) => {
    if (!clientForm) return;

    const updatedSections = clientForm.sections.map(sec => 
      sec.id === sectionId ? { ...sec, is_active: !currentStatus } : sec
    );

    // Optimistic UI update
    setClientForm({ ...clientForm, sections: updatedSections });

    try {
      const res = await fetch('/.netlify/functions/update-form-sections', {
        method: 'POST',
        body: JSON.stringify({ form_id: clientForm.id, sections: updatedSections })
      });
      if (!res.ok) throw new Error('Failed to update sections.');
    } catch (err) {
      console.error("Failed to update sections:", err);
      alert("Failed to update sections. Please try again.");
      // Rollback on fail
      setClientForm({ ...clientForm, sections: clientForm.sections });
    }
  };

  const handleTaskComplete = async (taskId: string, newStatus: boolean) => {
    // Netlify call to update DB
    const res = await fetch('/.netlify/functions/update-task', {
      method: 'POST',
      body: JSON.stringify({ id: taskId, is_completed: newStatus })
    });
    if (!res.ok) {
      alert('Failed to update task. Please try again.');
      return;
    }
    // Keep parent state in sync with the new completed state.
    setTasks(prev => prev.map(t => (t.id === taskId ? { ...t, is_completed: newStatus } : t)));
  };

   const renderFields = (fields: FormField[], sectionId: string) => {
    const answers = clientForm ? getAnswers(clientForm.sections) : {};
    return fields.map((field) => {
      if (!isFieldVisible(sectionId, field, answers)) return null;
      if (field.type === 'repeater') {
        return (
          Array.isArray(field.answer) ? field.answer : []
        ).map((item, index) => (
          <div key={index} className="repeater-item">
            <span className="field-label">{field.label} #{index + 1}</span>
            {field.subFields?.map(subField => (
              <div key={subField.id} className="form-group">
                <label>{subField.label}</label>
                <CopyableAnswer answer={adminDisplayValue(subField, item[subField.id])} />
              </div>
            ))}
          </div>
        )).reverse();
      } else {
        return (
          <div key={field.id} className="answer-field">
            <span className="field-label">{field.label}</span>
            <CopyableAnswer answer={adminDisplayValue(field, field.answer)} />
          </div>
        );
      }
    });
  };

  if (loading) return <div className="loading-state">Accessing file...</div>;
  if (loadError) return (
    <div className="immigration-page">
      <div className="error-state" role="alert">
        <h3>Could not load file</h3>
        <p>{loadError}</p>
        <button className="btn-primary" onClick={() => window.location.reload()}>Retry</button>
      </div>
    </div>
  );
  if (!file) return <div>File not found.</div>;

  const handleStatusChange = async (newStatus: FileStatus) => {
  if (!file) return;
  
  // Optimistic UI
  const oldStatus = file.status;
  setFile({ ...file, status: newStatus });

  try {
        const res = await fetch('/.netlify/functions/update-file-status', {
        method: 'POST',
        body: JSON.stringify({ id: file.id, status: newStatus })
        });
        if (!res.ok) throw new Error('Status update failed.');
    } catch (err) {
        setFile({ ...file, status: oldStatus }); // Rollback
        console.error("Status update failed", err);
        alert("Failed to update file status. Please try again.");
    }
    };

  return (
    <div className="immigration-page detail-view">
      <button className="btn-back" onClick={() => navigate(-1)}>← Back to Dashboard</button>
      
      <header className="file-header">
        <div>
          <h1>{file.name}</h1>
          <span className="file-type-tag">{file.type}</span>
        </div>
        <div className={`status-pill status-${file.status.toLowerCase().replace(/ /g, '-')}`}>
          {file.status}
        </div>
      </header>

      <select 
        className={`status-selector status-${file.status.toLowerCase().replace(/ /g, '-')}`}
        value={file.status}
        onChange={(e) => handleStatusChange(e.target.value as FileStatus)}
        >
        <option value="Initiated">Initiated</option>
        <option value="Retainer Signed">Retainer Signed</option>
        <option value="Pendency Sent">Pendency Sent</option>
        <option value="Waiting for Signatures">Waiting for Signatures</option>
        <option value="Filed">Filed</option>
        <option value="Archived">Archived</option>
      </select>

      <section className="detail-section">
        <h3 className="section-label">Active Workflow</h3>
        <TaskRunner initialTasks={tasks} onTaskToggle={handleTaskComplete} />
      </section>

      <SpousalPdfForms fileType={file.type} sections={clientForm?.sections || []} fileName={file.name} />

      {clientForm && (
        <section className="detail-section form-manager-section">
          <h3 className="section-label">Client Intake Form</h3>
          
          <div className="share-link-box">
            <span className="link-label">Secure Client Link:</span>
            <input 
              type="text" 
              readOnly 
              value={`${window.location.origin}/intake/${clientForm.share_token}`} 
            />
            <button 
              className="btn-secondary"
              onClick={() => navigator.clipboard.writeText(`${window.location.origin}/intake/${clientForm.share_token}`)}
            >
              Copy Link
            </button>
          </div>

          <div className="form-sections-list">
            <h4 className="section-label form-sections-label">Manage Form Sections</h4>
            {clientForm.sections.map(section => (
              <div key={section.id} className={`form-section-item ${section.is_active ? 'active' : 'inactive'}`}>
                <div className="section-info">
                  <strong>{section.title}</strong>
                  <span className="field-count">{section.fields.length} questions</span>
                  <button 
                    className={section.is_active ? 'btn-remove' : 'btn-add'}
                    onClick={() => toggleFormSection(section.id, section.is_active)}
                  >
                    {section.is_active ? 'Remove' : 'Add Section'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="client-answers-view">
            <h4 className="answers-title">Review Client Answers</h4>
            
            {clientForm.sections.filter(s => s.is_active).map(section => (
              <div key={section.id} className="answer-section">
                <h5>{section.title}</h5>
                <div className="answer-grid">
                  {renderFields(section.fields, section.id)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="detail-section">
        <h3 className="section-label">Document Tracking</h3>
        <DocumentChecklist fileId={file.id} initialDocs={docs} sections={clientForm?.sections || []} />
      </section>
    </div>
  );
};

export default FileDetail;