import { FormField, FormSection } from './types';
import { MONTH_YEAR_FIELDS, formatDateISO, parseFlexibleDate } from './dateFormat';

export interface Issue {
  sectionId: string;
  fieldId: string;
  label: string;
  message: string;
  inline?: boolean;
}

const EE_BG_KEYS = [
  'bg_tuberculosis',
  'bg_medical_condition',
  'bg_overstay_unauth_work',
  'bg_refused_visa_denied_entry',
  'bg_previously_applied_canada',
  'bg_criminal_offence',
  'bg_military_service',
  'bg_political_organization',
  'bg_ill_treatment',
];

const DEPENDENT_DOC_LABELS = [
  'imm 5604',
  'id of non-accompanying parent',
  'custody or court documents',
  'death certificate - other parent',
  'proof of dependency',
  'adoption papers',
];

export const getAnswers = (sections: FormSection[]): Record<string, any> => {
  const answers: Record<string, any> = {};
  sections.forEach((section) => {
    section.fields.forEach((field) => {
      answers[field.id] = field.answer;
    });
  });
  return answers;
};

export const isAnswerPresent = (value: any): boolean => {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'string') return value.trim() !== '';
  return true; // boolean false is a valid answer
};

export const isFieldVisible = (
  sectionId: string,
  field: FormField,
  answers: Record<string, any>
): boolean => {
  switch (field.id) {
    case 'previous_marriages_repeater':
      if (sectionId === 'pa_previous_marriages') return answers.pa_previously_married === true;
      if (sectionId === 'sponsor_previous_marriages') return answers.sponsor_previously_married === true;
      return true;
    case 'dependents_repeater':
      return answers.has_dependents === true;
    case 'sponsored_others_repeater':
      return answers.has_sponsored_others === true;
    case 'visa_rejection_country':
    case 'visa_rejection_type':
    case 'visa_rejection_date':
    case 'visa_rejection_reason':
    case 'visa_rejection_details':
      return answers.has_visa_rejections === true;
    case 'bg_explanation':
      return EE_BG_KEYS.some((key) => answers[key] === true);
    default:
      return true;
  }
};

export const isFieldRequired = (
  sectionId: string,
  field: FormField,
  answers: Record<string, any>
): boolean => {
  switch (field.id) {
    case 'previous_marriages_repeater':
      if (sectionId === 'pa_previous_marriages') return answers.pa_previously_married === true;
      if (sectionId === 'sponsor_previous_marriages') return answers.sponsor_previously_married === true;
      return false;
    case 'dependents_repeater':
      return answers.has_dependents === true;
    case 'sponsored_others_repeater':
      return answers.has_sponsored_others === true;
    case 'visa_rejection_country':
    case 'visa_rejection_type':
    case 'visa_rejection_date':
    case 'visa_rejection_reason':
    case 'visa_rejection_details':
      return answers.has_visa_rejections === true;
    case 'bg_explanation':
      return EE_BG_KEYS.some((key) => answers[key] === true);
    default:
      return false;
  }
};

// If a repeater is required (conditional yes), all of its subfields are required for each row.
export const isSubFieldRequired = (
  sectionId: string,
  fieldId: string,
  answers: Record<string, any>
): boolean => isFieldRequired(sectionId, { id: fieldId } as FormField, answers);

export const isDocumentVisible = (doc: { label?: string } | string, answers: Record<string, any>): boolean => {
  const label = (typeof doc === 'string' ? doc : doc.label || '').toLowerCase();
  if (label.includes('divorce certificate') || label.includes('death certificate - previous spouse')) {
    return answers.pa_previously_married === true || answers.sponsor_previously_married === true;
  }
  if (DEPENDENT_DOC_LABELS.some((needle) => label.includes(needle))) {
    return answers.has_dependents === true || answers.has_sponsored_others === true;
  }
  return true;
};

const dayNumber = (parts: { year: number; month: number; day?: number }, endOfRange = false): number => {
  const day = parts.day ?? (endOfRange ? new Date(parts.year, parts.month, 0).getDate() : 1);
  return Math.floor(Date.UTC(parts.year, parts.month - 1, day) / 86400000);
};

const CONTINUOUS_REPEATER_RANGES: Record<string, { from: string; to: string }> = {
  personal_history_10_years_repeater: { from: 'hist_from', to: 'hist_to' },
  address_history_repeater: { from: 'addr_from', to: 'addr_to' },
  sponsor_employment_repeater: { from: 'hist_from', to: 'hist_to' },
  pa_education_repeater: { from: 'edu_from', to: 'edu_to' },
  travel_history_repeater: { from: 'travel_from', to: 'travel_to' },
  previous_marriages_repeater: { from: 'prev_marriage_date', to: 'prev_marriage_end' },
};

const EXTRA_ORDER_RULES: Record<string, { earlier: string; later: string; message: string }[]> = {
  previous_marriages_repeater: [
    { earlier: 'prev_spouse_dob', later: 'prev_marriage_date', message: 'Marriage date cannot be before previous spouse date of birth.' },
  ],
};

export const collectChronologyIssues = (sections: FormSection[]): Issue[] => {
  const issues: Issue[] = [];
  const answers = getAnswers(sections);

  sections.filter((s) => s.is_active).forEach((section) => {
    section.fields.forEach((field) => {
      if (field.type !== 'repeater' || !isFieldVisible(section.id, field, answers)) return;
      const items = Array.isArray(field.answer) ? field.answer : [];
      if (items.length === 0) return;

      const range = CONTINUOUS_REPEATER_RANGES[field.id];
      if (range) {
        const intervals: { start: number; end: number; fromStr: string; toStr: string }[] = [];
        items.forEach((item: any, index: number) => {
          const from = parseFlexibleDate(item?.[range.from]);
          const to = parseFlexibleDate(item?.[range.to]);
          if (!from || !to) return;
          const start = dayNumber(from, false);
          const end = dayNumber(to, true);
          if (start > end) {
            issues.push({
              sectionId: section.id,
              fieldId: field.id,
              label: `${field.label} #${index + 1}`,
              message: 'From date must be before To date.',
              inline: true,
            });
          } else {
            intervals.push({ start, end, fromStr: formatDateISO(from), toStr: formatDateISO(to) });
          }
        });

        // Gap/overlap checks apply to continuous history repeaters (not previous marriages).
        if (field.id !== 'previous_marriages_repeater' && intervals.length > 1) {
          intervals.sort((a, b) => a.start - b.start);
          for (let i = 1; i < intervals.length; i++) {
            const prev = intervals[i - 1];
            const next = intervals[i];
            if (next.start <= prev.end) {
              issues.push({
                sectionId: section.id,
                fieldId: field.id,
                label: field.label,
                message: `Overlapping entries: ${prev.toStr} and ${next.fromStr}. Please remove any gaps or overlaps.`,
                inline: true,
              });
            } else if (next.start > prev.end + 1) {
              issues.push({
                sectionId: section.id,
                fieldId: field.id,
                label: field.label,
                message: `Gap between ${prev.toStr} and ${next.fromStr}. Please remove any gaps or overlaps.`,
                inline: true,
              });
            }
          }
        }
      }

      const extraRules = EXTRA_ORDER_RULES[field.id] || [];
      items.forEach((item: any, index: number) => {
        extraRules.forEach((rule) => {
          const earlier = parseFlexibleDate(item?.[rule.earlier]);
          const later = parseFlexibleDate(item?.[rule.later]);
          if (earlier && later && dayNumber(earlier, false) > dayNumber(later, true)) {
            issues.push({
              sectionId: section.id,
              fieldId: field.id,
              label: `${field.label} #${index + 1}`,
              message: rule.message,
              inline: true,
            });
          }
        });
      });
    });
  });

  return issues;
};

const findFieldLabel = (sections: FormSection[], fieldId: string): string => {
  for (const section of sections) {
    for (const field of section.fields) {
      if (field.id === fieldId) return field.label;
    }
  }
  return fieldId;
};

export const collectCrossFieldIssues = (sections: FormSection[]): Issue[] => {
  const answers = getAnswers(sections);
  const issues: Issue[] = [];
  const checks: { earlier: string; later: string; message: string }[] = [
    { earlier: 'sponsor_dob', later: 'marriage_date', message: 'Date of Marriage cannot be before Sponsor Date of Birth.' },
    { earlier: 'date_of_birth', later: 'marriage_date', message: 'Date of Marriage cannot be before Principal Applicant Date of Birth.' },
    { earlier: 'passport_issue_date', later: 'passport_expiry_date', message: 'Passport expiry date cannot be before issue date.' },
    { earlier: 'lang_test_date', later: 'lang_test_result_date', message: 'Test result date cannot be before test date.' },
  ];
  const sectionIdFor = (fieldId: string) => {
    for (const section of sections) {
      if (section.fields.some((f) => f.id === fieldId)) return section.id;
    }
    return '';
  };
  checks.forEach(({ earlier, later, message }) => {
    const a = parseFlexibleDate(answers[earlier]);
    const b = parseFlexibleDate(answers[later]);
    if (a && b && dayNumber(a, false) > dayNumber(b, true)) {
      issues.push({
        sectionId: sectionIdFor(later),
        fieldId: later,
        label: findFieldLabel(sections, later),
        message,
      });
    }
  });
  return issues;
};

export const normalizeDateAnswers = (sections: FormSection[]): FormSection[] =>
  sections.map((section) => ({
    ...section,
    fields: section.fields.map((field) => {
      if (field.type === 'repeater' && Array.isArray(field.answer)) {
        return {
          ...field,
          answer: field.answer.map((item: any) => {
            const next = { ...item };
            (field.subFields || []).forEach((subField) => {
              if (MONTH_YEAR_FIELDS.has(subField.id) || subField.type === 'date') {
                const parsed = parseFlexibleDate(next[subField.id]);
                if (parsed) next[subField.id] = formatDateISO(parsed);
              }
            });
            return next;
          }),
        };
      }
      if (MONTH_YEAR_FIELDS.has(field.id) || field.type === 'date') {
        const parsed = parseFlexibleDate(field.answer);
        if (parsed) return { ...field, answer: formatDateISO(parsed) };
      }
      return field;
    }),
  }));
