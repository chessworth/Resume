import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FormSection, Document, FormField } from './types';
import './immigration.css';
//import QuestionnaireRunner from './QuestionnaireRunner';
import ClientDocumentChecklist from './ClientDocumentChecklist';
import { MONTH_YEAR_FIELDS, parseFlexibleDate } from './dateFormat';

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

export const collectInvalidLabels = (sections: FormSection[]): string[] => {
  const invalid: string[] = [];
  sections.filter(s => s.is_active).forEach(section => {
    section.fields.forEach(field => {
      if (field.type === 'repeater') {
        const items = Array.isArray(field.answer) ? field.answer : [];
        items.forEach((item: any, index: number) => {
          (field.subFields || []).forEach(subField => {
            if (validateField(subField, item?.[subField.id])) {
              invalid.push(`${subField.label} (${field.label} #${index + 1})`);
            }
          });
        });
      } else if (validateField(field, field.answer)) {
        invalid.push(field.label);
      }
    });
  });
  return invalid;
};

const ClientIntake: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [sections, setSections] = useState<FormSection[]>([]);
  const [initialDocuments, setInitialDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  //const [isQueueActive, setIsQueueActive] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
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
        if (!res.ok) throw new Error('Invalid or expired link.');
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

  /* const handleSaveAnswer = async (sectionId: string, fieldId: string, value: string | boolean | any[]) => {
    let updatedSections: FormSection[] = [];
    setSections(prev => {
      updatedSections = prev.map(section => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          fields: section.fields.map(field =>
            field.id === fieldId ? { ...field, answer: value } : field
          )
        };
      });
      return updatedSections;
    });
    return await saveProgress(undefined, updatedSections);
  }; */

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

  const saveProgress = React.useCallback(async (event?: any, sectionsToSave?: FormSection[]) => {
    const payloadSections = sectionsToSave ?? sections;
    const invalidLabels = collectInvalidLabels(payloadSections);
    if (invalidLabels.length > 0) {
      if (event) {
        alert(`Please fix the following fields before saving:\n- ${invalidLabels.join('\n- ')}`);
      } else {
        console.warn('Autosave skipped because of invalid fields:', invalidLabels);
      }
      return;
    }
    setSaving(true);
    try {
      await fetch('/.netlify/functions/update-public-form', {
        method: 'POST',
        body: JSON.stringify({ token, sections: payloadSections })
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (err) {
      alert('Failed to save progress. Please try again.');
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
      // Only save if the user has interacted AND has unsaved changes
      if (hasBeenFocused && isDirty) {
        try {
          // Pass the absolute latest state to completely bypass stale closures
          await saveProgress(undefined, latestSectionsRef.current);
          setIsDirty(false); // Reset dirty flag on success
        } catch (err) {
          console.error("Autosave failed:", err);
        }
      }
    }, AUTOSAVE_INTERVAL_MS);

    // 3. Clean up the interval and listener on component unmount
    return () => {
      document.removeEventListener('focusin', handleGlobalFocus);
      clearInterval(interval);
    };
  }, [hasBeenFocused, isDirty, saveProgress]);

  const renderFieldControl = (
    field: FormField,
    value: any,
    onChange: (value: any) => void,
    compact = false
  ) => {
    const error = validateField(field, value);
    const inputStyle: React.CSSProperties | undefined = compact ? { width: '100%', padding: '8px' } : undefined;
    const cls = compact ? 'runner-input' : undefined;
    let control: React.ReactNode = null;

    switch (field.type) {
      case 'text':
      case 'email':
        control = (
          <input
            type={field.type}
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
        control = null;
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

  return (
    <div className="immigration-page public-intake">
      <div className="intake-header">
        <h2>Client Information Questionnaire</h2>
        <p>Please fill out the sections below. Your data is saved securely.</p>
      </div>

      <div className="client-intake-page">
        {/* {isQueueActive ? (
          <QuestionnaireRunner 
            sections={sections} 
            onSaveAnswer={handleSaveAnswer} 
            onComplete={() => setIsQueueActive(false)} 
          />
        ) : ""} */}

        <div className="intake-form-container">
          {sections.filter(s => s.is_active).map(section => (
            <div key={section.id} className="intake-section">
              <h3>{section.title}</h3>
              <div className="fields-grid">
                {section.fields.map(field => (
                  <div key={field.id} className="form-group">
                    <label>{field.label}</label>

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
                                <label style={{ display: 'block', marginBottom: '4px' }}>{subField.label}</label>
                                {renderFieldControl(
                                  subField,
                                  item?.[subField.id],
                                  (value) => handleRepeaterChange(section.id, field.id, index, subField.id, value),
                                  true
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
                      </div>
                    ) : (
                      renderFieldControl(field, field.answer, (value) => handleInputChange(section.id, field.id, value))
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <ClientDocumentChecklist initialDocs={initialDocuments} />
        
      </div>

      <div className="intake-footer">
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