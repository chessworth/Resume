import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FormSection, Document, FormField } from './types';
import './immigration.css';
import ClientDocumentChecklist from './ClientDocumentChecklist';
import { MONTH_YEAR_FIELDS, parseFlexibleDate } from './dateFormat';
import {
  Issue,
  collectChronologyIssues,
  collectCrossFieldIssues,
  getAnswers,
  isAnswerPresent,
  isFieldRequired,
  isFieldVisible,
  normalizeDateAnswers,
} from './formRules';

const todayISO = () => new Date().toISOString().slice(0, 10);

// Validates a single answer against the field's validation rules (all rules are optional).
export const validateField = (field: FormField, value: unknown): string | null => {
  const v = field.validation;
  if (!v) return null;
  if (value === null || value === undefined || value === '') return null;
  if (Array.isArray(value)) return null;

  if (MONTH_YEAR_FIELDS.has(field.id)) {
    return parseFlexibleDate(value) ? null : v.message;
  }

  if (field.type === 'number') {
    const num = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(num)) return v.message;
    if (v.min !== undefined && num < v.min) return v.message;
    if (v.max !== undefined && num > v.max) return v.message;
    return null;
  }

  if (field.type === 'date') {
    const today = todayISO();
    const min = v.minDate === 'today' ? today : v.minDate;
    const max = v.maxDate === 'today' ? today : v.maxDate;
    if (min && String(value) < min) return v.message;
    if (max && String(value) > max) return v.message;
    return null;
  }

  if (v.pattern) {
    try {
      return new RegExp(v.pattern).test(String(value)) ? null : v.message;
    } catch {
      return null;
    }
  }
  return null;
};

export const collectIssues = (sections: FormSection[]): Issue[] => {
  const answers = getAnswers(sections);
  const issues: Issue[] = [];

  sections.filter((s) => s.is_active).forEach((section) => {
    section.fields.forEach((field) => {
      if (!isFieldVisible(section.id, field, answers)) return;
      const required = isFieldRequired(section.id, field, answers);

      if (field.type === 'repeater') {
        const items = Array.isArray(field.answer) ? field.answer : [];
        if (required && items.length === 0) {
          issues.push({
            sectionId: section.id,
            fieldId: field.id,
            label: field.label,
            message: 'Please add at least one entry.',
            inline: true,
          });
        }
        items.forEach((item: any, index: number) => {
          (field.subFields || []).forEach((subField) => {
            const value = item?.[subField.id];
            const err =
              validateField(subField, value) ||
              (required && !isAnswerPresent(value) ? 'This field is required.' : null);
            if (err) {
              issues.push({
                sectionId: section.id,
                fieldId: field.id,
                label: `${subField.label} (${field.label} #${index + 1})`,
                message: err,
              });
            }
          });
        });
      } else {
        const err =
          validateField(field, field.answer) ||
          (required && !isAnswerPresent(field.answer) ? 'This field is required.' : null);
        if (err) {
          issues.push({
            sectionId: section.id,
            fieldId: field.id,
            label: field.label,
            message: err,
          });
        }
      }
    });
  });

  issues.push(...collectChronologyIssues(sections));
  issues.push(...collectCrossFieldIssues(sections));
  return issues;
};

export const collectInvalidLabels = (sections: FormSection[]): string[] => {
  const labels = collectIssues(sections).map((issue) => issue.label);
  return Array.from(new Set(labels));
};

const ClientIntake: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [sections, setSections] = useState<FormSection[]>([]);
  const [initialDocuments, setInitialDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const latestSectionsRef = React.useRef(sections);
  React.useEffect(() => {
    latestSectionsRef.current = sections;
  }, [sections]);
  const [hasBeenFocused, setHasBeenFocused] = React.useState(false);
  const [isDirty, setIsDirty] = React.useState(false);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await fetch(`/.netlify/functions/get-public-form?token=${token}`);
        if (!res.ok) {
          let message = 'Invalid or expired link.';
          try {
            const data = await res.json();
            if (data?.error) message = data.error;
          } catch {
            // keep default message
          }
          throw new Error(message);
        }
        const data = await res.json();
        setSections(data.form);
        setInitialDocuments(data.documents);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchForm();
  }, [token]);

  const handleInputChange = async (sectionId: string, fieldId: string, value: string | boolean | any[]) => {
    setIsDirty(true);
    setSections(prev => prev.map(section => {
      if (section.id !== sectionId) return section;
      return {
        ...section,
        fields: section.fields.map(field =>
          field.id === fieldId ? { ...field, answer: value } : field
        )
      };
    }));
  };

  // --- REPEATER STATE HANDLERS ---

  const handleRepeaterAdd = (sectionId: string, fieldId: string) => {
    setIsDirty(true);
    setSections(prev => prev.map(section => {
      if (section.id !== sectionId) return section;
      return {
        ...section,
        fields: section.fields.map(field => {
          if (field.id !== fieldId) return field;
          const currentArray = Array.isArray(field.answer) ? field.answer : [];
          return { ...field, answer: [...currentArray, {}] };
        })
      };
    }));
  };

  const handleRepeaterRemove = (sectionId: string, fieldId: string, indexToRemove: number) => {
    setIsDirty(true);
    setSections(prev => prev.map(section => {
      if (section.id !== sectionId) return section;
      return {
        ...section,
        fields: section.fields.map(field => {
          if (field.id !== fieldId) return field;
          const currentArray = Array.isArray(field.answer) ? field.answer : [];
          return { ...field, answer: currentArray.filter((_, idx) => idx !== indexToRemove) };
        })
      };
    }));
  };

  const handleRepeaterChange = (sectionId: string, fieldId: string, index: number, subFieldId: string, value: any) => {
    setIsDirty(true);
    setSections(prev => prev.map(section => {
      if (section.id !== sectionId) return section;
      return {
        ...section,
        fields: section.fields.map(field => {
          if (field.id !== fieldId) return field;
          const currentArray = Array.isArray(field.answer) ? [...field.answer] : [];
          if (currentArray[index]) {
            currentArray[index] = { ...currentArray[index], [subFieldId]: value };
          }
          return { ...field, answer: currentArray };
        })
      };
    }));
  };

  // --- SAVE LOGIC ---

  const saveProgress = React.useCallback(async (event?: any, sectionsToSave?: FormSection[]): Promise<boolean> => {
    const payloadSections = sectionsToSave ?? sections;
    const validationIssues = collectIssues(payloadSections);
    if (validationIssues.length > 0) {
      const invalidLabels = Array.from(new Set(validationIssues.map(issue => issue.label)));
      if (event) {
        alert(`Please fix the following fields before saving:\n- ${invalidLabels.join('\n- ')}`);
      } else {
        console.warn('Autosave skipped because of invalid fields:', invalidLabels);
      }
      return false;
    }
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch('/.netlify/functions/update-public-form', {
        method: 'POST',
        body: JSON.stringify({ token, sections: normalizeDateAnswers(payloadSections) })
      });
      if (!res.ok) {
        let message = 'Failed to save progress. Please try again.';
        try {
          const data = await res.json();
          if (data?.error) message = data.error;
        } catch {
          // keep default
        }
        throw new Error(message);
      }
      setShowSuccess(true);
      setIsDirty(false);
      setLastSavedAt(new Date());
      setTimeout(() => setShowSuccess(false), 2000);
      return true;
    } catch (err: any) {
      const message = err?.message || 'Failed to save progress. Please try again.';
      setSaveError(message);
      if (event) alert(message);
      return false;
    } finally {
      setSaving(false);
    }
  }, [sections, token]);

  React.useEffect(() => {
    const handleGlobalFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        setHasBeenFocused(true);
      }
    };
    document.addEventListener('focusin', handleGlobalFocus);

    const AUTOSAVE_INTERVAL_MS = 60000; // 1 minute

    const interval = setInterval(async () => {
      if (hasBeenFocused && isDirty) {
        try {
          const saved = await saveProgress(undefined, latestSectionsRef.current);
          if (saved) setIsDirty(false);
        } catch (err) {
          console.error("Autosave failed:", err);
        }
      }
    }, AUTOSAVE_INTERVAL_MS);

    return () => {
      document.removeEventListener('focusin', handleGlobalFocus);
      clearInterval(interval);
    };
  }, [hasBeenFocused, isDirty, saveProgress]);

  const renderFieldControl = (
    field: FormField,
    value: any,
    onChange: (value: any) => void,
    compact = false,
    required = false
  ) => {
    const error =
      validateField(field, value) ||
      (required && !isAnswerPresent(value) ? 'This field is required.' : null);
    const inputStyle: React.CSSProperties | undefined = compact ? { width: '100%', padding: '8px' } : undefined;
    const cls = compact ? 'runner-input' : undefined;
    const effectiveType =
      field.type ||
      (field.id === 'ceremony_guests'
        ? 'number'
        : field.id === 'extra_friend_met_other'
          ? 'boolean'
          : 'text');
    let control: React.ReactNode = null;

    switch (effectiveType) {
      case 'text':
      case 'email':
        control = (
          <input
            type={effectiveType}
            className={cls}
            style={inputStyle}
            value={(value as string) || ''}
            placeholder={field.placeholder}
            pattern={MONTH_YEAR_FIELDS.has(field.id) ? undefined : field.validation?.pattern}
            title={field.validation?.message}
            aria-invalid={!!error}
            onChange={(e) => onChange(e.target.value)}
          />
        );
        break;
      case 'number':
        control = (
          <input
            type="number"
            className={cls}
            style={inputStyle}
            value={value ?? ''}
            placeholder={field.placeholder}
            min={field.validation?.min}
            max={field.validation?.max}
            title={field.validation?.message}
            aria-invalid={!!error}
            onChange={(e) => onChange(e.target.value)}
          />
        );
        break;
      case 'textarea':
        control = (
          <textarea
            className={cls}
            style={inputStyle}
            rows={4}
            value={(value as string) || ''}
            placeholder={field.placeholder}
            title={field.validation?.message}
            aria-invalid={!!error}
            onChange={(e) => onChange(e.target.value)}
          />
        );
        break;
      case 'date':
        control = (
          <input
            type="date"
            className={cls}
            style={inputStyle}
            value={(value as string) || ''}
            min={field.validation?.minDate === 'today' ? todayISO() : field.validation?.minDate}
            max={field.validation?.maxDate === 'today' ? todayISO() : field.validation?.maxDate}
            title={field.validation?.message}
            aria-invalid={!!error}
            onChange={(e) => onChange(e.target.value)}
          />
        );
        break;
      case 'boolean':
        control = (
          <select
            className="stylized-select"
            style={inputStyle}
            value={value === true ? 'true' : value === false ? 'false' : ''}
            aria-invalid={!!error}
            onChange={(e) => onChange(e.target.value === 'true')}
          >
            <option value="" disabled>Select Yes or No</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        );
        break;
      case 'select':
        control = (
          <select
            className="stylized-select"
            style={inputStyle}
            value={(value as string) || ''}
            aria-invalid={!!error}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="" disabled>Select an option</option>
            {field.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
        break;
      default:
        control = (
          <input
            type="text"
            className={cls}
            style={inputStyle}
            value={(value as string) || ''}
            placeholder={field.placeholder}
            aria-invalid={!!error}
            onChange={(e) => onChange(e.target.value)}
          />
        );
    }

    return (
      <>
        {control}
        {error && <span className="field-error">{error}</span>}
      </>
    );
  };

  if (loading) return <div className="immigration-page">Loading your form...</div>;
  if (error) return <div className="immigration-page"><h3>Error</h3><p>{error}</p></div>;

  const visibleSections = sections.filter((s) => s.is_active);
  const answers = getAnswers(sections);
  const issues = collectIssues(sections);
  const progressFields = visibleSections.flatMap((section) =>
    section.fields.filter((field) => isFieldVisible(section.id, field, answers))
  );
  const totalFields = progressFields.length;
  const answeredFields = progressFields.filter((field) => isAnswerPresent(field.answer)).length;
  const progressPct = totalFields > 0 ? Math.round((answeredFields / totalFields) * 100) : 0;
  const saveStatus = saving
    ? 'Saving...'
    : saveError
      ? 'Save failed'
      : isDirty
        ? 'Unsaved changes'
        : lastSavedAt
          ? `Last saved at ${lastSavedAt.toLocaleTimeString()}`
          : 'Not saved yet';

  return (
    <div className="immigration-page public-intake">
      <div className="intake-header">
        <h2>Client Information Questionnaire</h2>
        <p>Please fill out the sections below. Your data is saved securely.</p>
      </div>

      <div className="intake-status-panel">
        <div className="intake-status-row">
          <span>{answeredFields} of {totalFields} fields answered</span>
          <span className={isDirty ? 'save-status dirty' : saveError ? 'save-status error' : 'save-status'}>{saveStatus}</span>
        </div>
        <div className="intake-progress-track" aria-label="Form progress">
          <div className="intake-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {visibleSections.length > 0 && (
        <nav className="intake-section-nav" aria-label="Form sections">
          {visibleSections.map((section, index) => (
            <a key={section.id} href={`#section-${section.id}`}>{index + 1}. {section.title}</a>
          ))}
        </nav>
      )}

      {saveError && (
        <div className="intake-error-summary save-error" role="alert">
          <strong>Could not save:</strong> {saveError}
        </div>
      )}

      {issues.length > 0 && (
        <div className="intake-error-summary" role="alert">
          <h3>Please fix the following before saving</h3>
          <ul>
            {issues.map((issue, index) => (
              <li key={`${issue.sectionId}-${issue.fieldId}-${index}`}>
                <a href={`#field-${issue.sectionId}-${issue.fieldId}`}>
                  {issue.label}: {issue.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="client-intake-page">
        <div className="intake-form-container">
          {visibleSections.map(section => (
            <div key={section.id} id={`section-${section.id}`} className="intake-section">
              <h3>{section.title}</h3>
              <div className="fields-grid">
                {section.fields.filter(field => isFieldVisible(section.id, field, answers)).map(field => {
                  const required = isFieldRequired(section.id, field, answers);
                  const repeaterMessages = issues
                    .filter(issue =>
                      issue.sectionId === section.id &&
                      issue.fieldId === field.id &&
                      issue.inline
                    )
                    .map(issue => issue.message);
                  return (
                    <div key={field.id} id={`field-${section.id}-${field.id}`} className="form-group">
                      <label>
                        {field.label}
                        {required && <span className="required-mark"> *</span>}
                      </label>

                      {field.type === 'repeater' ? (
                        <div className="repeater-container">
                          {(Array.isArray(field.answer) ? field.answer : []).map((item: any, index: number) => (
                            <div key={index} className="repeater-item">
                              <div className="repeater-header">
                                <h4>Entry #{index + 1}</h4>
                                <button
                                  type="button"
                                  className="btn-remove-repeater"
                                  onClick={() => handleRepeaterRemove(section.id, field.id, index)}
                                >
                                  Remove
                                </button>
                              </div>
                              {field.subFields?.map(subField => (
                                <div key={subField.id} className="form-group" style={{ marginBottom: '10px' }}>
                                  <label style={{ display: 'block', marginBottom: '4px' }}>
                                    {subField.label}
                                    {required && <span className="required-mark"> *</span>}
                                  </label>
                                  {renderFieldControl(
                                    subField,
                                    item?.[subField.id],
                                    (value) => handleRepeaterChange(section.id, field.id, index, subField.id, value),
                                    true,
                                    required
                                  )}
                                </div>
                              ))}
                            </div>
                          ))}

                          <button
                            type="button"
                            className="btn-add-repeater"
                            onClick={() => handleRepeaterAdd(section.id, field.id)}
                          >
                            {field.addButtonLabel || "+ Add Another"}
                          </button>
                          {repeaterMessages.map((message, index) => (
                            <span key={index} className="field-error block-error">{message}</span>
                          ))}
                        </div>
                      ) : (
                        renderFieldControl(
                          field,
                          field.answer,
                          (value) => handleInputChange(section.id, field.id, value),
                          false,
                          required
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <ClientDocumentChecklist initialDocs={initialDocuments} sections={sections} />

      </div>

      <div className="intake-footer">
        <span className="footer-save-status">{saveStatus}</span>
        <button
          className="btn-primary"
          onClick={saveProgress}
          disabled={saving}
        >
          {saving ? 'Saving...' : showSuccess ? 'Saved ✓' : 'Save Progress'}
        </button>
      </div>
    </div>
  );
};

export default ClientIntake;
