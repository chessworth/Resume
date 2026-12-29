// Add "repeater" to FieldType
export type FieldType =
  | "text"
  | "date"
  | "select"
  | "boolean"
  | "email"
  | "repeater"
  | "number"
  | "textarea"; // NEW: Added number type for numeric inputs, and textarea for multi-line text inputs

export interface QuestionValidation {
  pattern?: string; // Regex for text/email inputs
  message: string; // Shown when validation fails
  min?: number; // Minimum for numeric inputs
  max?: number; // Maximum for numeric inputs
  minDate?: string; // ISO date or "today"
  maxDate?: string; // ISO date or "today"
}

export interface QuestionDefinition {
  id: string;
  label: string;
  type: FieldType;
  options?: string[];
  placeholder?: string;
  validation?: QuestionValidation;
  // NEW: Only used if type === "repeater"
  subQuestionKeys?: string[];
  addButtonLabel?: string;
}

// The central source of truth for all possible questions
export const QUESTIONS_REGISTRY: Record<string, QuestionDefinition> = {
  first_name: {
    id: "first_name",
    label: "First Name",
    type: "text",
    placeholder: "e.g., Jane",
  },
  last_name: {
    id: "last_name",
    label: "Last Name",
    type: "text",
    placeholder: "e.g., Doe",
  },
  date_of_birth: {
    id: "date_of_birth",
    label: "Date of Birth",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  email_address: {
    id: "email_address",
    label: "Email Address",
    type: "email",
    placeholder: "e.g., client@example.com",
    validation: {
      // Basic email regex pattern
      pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
      message: "Please enter a valid email address (e.g., client@example.com)",
    },
  },
  uci: {
    id: "uci",
    label: "Unique Client Identifier (UCI)",
    type: "text",
    placeholder: "e.g., 11112222 or 1111222233",
    validation: {
      // Allows 8 to 10 digits, no hyphens or spaces. Adjusted to accept 8-10 digits as per the requirement.
      pattern: "^\\d{8,10}$",
      message: "UCI must be between 8 and 10 digits (e.g., 11112222 or 1111222233)",
    },
  },
  passport_num: {
    id: "passport_num",
    label: "Passport Number",
    type: "text",
    placeholder: "e.g., AK123456",
    validation: {
      // Allows 6 to 15 alphanumeric characters (covers most global passports)
      pattern: "^[A-Za-z0-9]{6,15}$",
      message:
        "Passport must be between 6 and 15 letters and numbers, with no spaces or special characters.",
    },
  },
  phone_number: {
    id: "phone_number",
    label: "Phone Number",
    type: "text",
    placeholder: "e.g., 416-555-1234",
    validation: {
      // Basic 10-digit validation allowing standard formats
      pattern: "^\\+?[0-9\\-\\s()]{10,15}$",
      message: "Please enter a valid phone number (e.g., 416-555-1234)",
    },
  },
  spouse_first_name: {
    id: "spouse_first_name",
    label: "Spouse's First Name",
    type: "text",
  },
  spouse_last_name: {
    id: "spouse_last_name",
    label: "Spouse's Last Name",
    type: "text",
  },
  marriage_date: {
    id: "marriage_date",
    label: "Date of Marriage",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  // --- CONTACT & ADDRESS ---
  current_address: {
    id: "current_address",
    label: "Current Address",
    type: "text",
    placeholder: "Full street address, city, province, postal code",
  },
  sponsor_address_po_box: {
    id: "sponsor_address_po_box",
    label: "P.O. Box (optional)",
    type: "text",
    placeholder: "e.g., PO Box 123",
  },
  sponsor_address_apt_unit: {
    id: "sponsor_address_apt_unit",
    label: "Apt / Unit (optional)",
    type: "text",
    placeholder: "e.g., Unit 4B",
  },
  sponsor_address_street_number: {
    id: "sponsor_address_street_number",
    label: "Street Number",
    type: "text",
    placeholder: "e.g., 123",
  },
  sponsor_address_street_name: {
    id: "sponsor_address_street_name",
    label: "Street Name",
    type: "text",
    placeholder: "e.g., Main St",
  },
  sponsor_address_city: {
    id: "sponsor_address_city",
    label: "City / Town",
    type: "text",
    placeholder: "e.g., Brampton",
  },
  sponsor_address_province_state: {
    id: "sponsor_address_province_state",
    label: "Province / State",
    type: "text",
    placeholder: "e.g., ON",
  },
  sponsor_address_postal_code: {
    id: "sponsor_address_postal_code",
    label: "Postal Code / ZIP",
    type: "text",
    placeholder: "e.g., L6X 1A1",
  },
  sponsor_address_country: {
    id: "sponsor_address_country",
    label: "Country",
    type: "text",
    placeholder: "e.g., Canada",
  },
  marital_status: {
    id: "marital_status",
    label: "Current Marital Status",
    type: "select",
    options: [
      "Single",
      "Married",
      "Common-law",
      "Divorced",
      "Widowed",
      "Separated",
    ],
  },

  // --- IMMIGRATION HISTORY ---
  has_visa_rejections: {
    id: "has_visa_rejections",
    label: "Do you have any rejections for any type of visa to any country?",
    type: "boolean",
  },
  visa_rejection_details: {
    id: "visa_rejection_details",
    label: "If yes, please provide details (Country, visa type, reason, date)",
    type: "text",
    placeholder: "Leave blank if not applicable",
  },
  original_entry_date: {
    id: "original_entry_date",
    label: "Date of original entry to Canada",
    type: "date",
  },
  original_entry_place: {
    id: "original_entry_place",
    label: "Place of original entry (City/Airport)",
    type: "text",
  },
  recent_entry_date: {
    id: "recent_entry_date",
    label: "Date of most recent entry to Canada",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  recent_entry_place: {
    id: "recent_entry_place",
    label: "Place of most recent entry",
    type: "text",
  },
  // --- BASE TEMPLATE QUESTIONS (Used inside repeaters) ---
  school_name: { id: "school_name", label: "School Name", type: "text" },
  field_of_study: {
    id: "field_of_study",
    label: "Field and level of study",
    type: "text",
  },
  start_date: { id: "start_date", label: "Start Date", type: "date" },
  end_date: { id: "end_date", label: "End Date", type: "date" },
  city: { id: "city", label: "City/Town", type: "text" },
  province: { id: "province", label: "Province/State", type: "text" },
  country: { id: "country", label: "Country", type: "text" },

  company_name: { id: "company_name", label: "Company Name", type: "text" },
  occupation: { id: "occupation", label: "Activity/Occupation", type: "text" },

  // --- REPEATER FIELDS ---
  education_history_repeater: {
    id: "education_history_repeater",
    label: "Education History",
    type: "repeater",
    addButtonLabel: "+ Add Another School",
    subQuestionKeys: [
      "school_name",
      "field_of_study",
      "start_date",
      "end_date",
      "city",
      "province",
      "country",
    ],
  },
  employment_history_repeater: {
    id: "employment_history_repeater",
    label: "Employment History",
    type: "repeater",
    addButtonLabel: "+ Add Another Job",
    subQuestionKeys: [
      "company_name",
      "occupation",
      "start_date",
      "end_date",
      "city",
      "province",
      "country",
    ],
  },
  // --- BACKGROUND DECLARATIONS ---
  bg_tuberculosis: {
    id: "bg_tuberculosis",
    label:
      "Within the past two years, have you or a family member had tuberculosis or been in close contact with someone who has?",
    type: "boolean",
  },
  bg_medical_condition: {
    id: "bg_medical_condition",
    label:
      "Do you have any physical or mental disorder that would require social and/or health services, other than medication, during a stay in Canada?",
    type: "boolean",
  },
  bg_overstay_unauth_work: {
    id: "bg_overstay_unauth_work",
    label:
      "Have you ever remained beyond the validity of your status, attended school without authorization, or worked without authorization in Canada?",
    type: "boolean",
  },
  bg_refused_visa_denied_entry: {
    id: "bg_refused_visa_denied_entry",
    label:
      "Have you ever been refused a visa or permit, denied entry, or ordered to leave Canada or any other country?",
    type: "boolean",
  },
  bg_previously_applied_canada: {
    id: "bg_previously_applied_canada",
    label: "Have you previously applied to enter or remain in Canada?",
    type: "boolean",
  },
  bg_criminal_offence: {
    id: "bg_criminal_offence",
    label:
      "Have you ever committed, been arrested for, been charged with, or convicted of any criminal offence in any country or territory?",
    type: "boolean",
  },
  bg_military_service: {
    id: "bg_military_service",
    label:
      "Did you serve in any military, militia, or civil defense unit or serve in a security organization or police force (including non-obligatory national service, reserve, or volunteer units)?",
    type: "boolean",
  },
  bg_political_organization: {
    id: "bg_political_organization",
    label:
      "Are you or have you ever been a member or associated with any political party, or other group or organization which has engaged in or advocated violence to achieving a political or religious objective, or which has been associated with criminal activity at any time?",
    type: "boolean",
  },
  bg_ill_treatment: {
    id: "bg_ill_treatment",
    label:
      "Have you ever witnessed or participated in the ill treatment of prisoners/civilians, looting, or desecration of religious buildings?",
    type: "boolean",
  },
  bg_explanation: {
    id: "bg_explanation",
    label:
      "If you answered YES to any background questions, please provide a detailed explanation",
    type: "text",
    placeholder: "Leave blank if you answered NO to all",
  },
  // --- SPOUSAL: PERSONAL DETAILS ---
  height: { id: "height", label: "Height (in cm)", type: "number", validation: { min: 50, max: 250, message: "Height must be between 50 and 250 cm." } },
  eye_color: { id: "eye_color", label: "Eye colour", type: "text" },
  nationality: { id: "nationality", label: "Nationality", type: "text" },
  uci_number: {
    id: "uci_number",
    label: "UCI number (if valid)",
    type: "text",
    validation: { pattern: "^\\d{8,10}$", message: "UCI must be between 8 and 10 digits (e.g., 11112222 or 1111222233)" },
  },
  place_of_birth: {
    id: "place_of_birth",
    label: "Place of birth",
    type: "text",
  },
  national_identity_number: {
    id: "national_identity_number",
    label: "National Identity No. (e.g., Aadhaar)",
    type: "text",
  },
  native_language: {
    id: "native_language",
    label: "Native language",
    type: "text",
  },
  canadian_status: {
    id: "canadian_status",
    label: "What is your status in Canada?",
    type: "select",
    options: ["Citizen", "Permanent Resident"],
  },
  date_attained_status: {
    id: "date_attained_status",
    label: "Date on which you attained this status",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },

  // --- SPOUSAL: RELATIONSHIP & MEETINGS ---
  relationship_love_story: {
    id: "relationship_love_story",
    label: "Tell us your complete love story",
    type: "textarea",
  },
  first_met_date: {
    id: "first_met_date",
    label: "Date when you both met for the first time",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  first_met_place: {
    id: "first_met_place",
    label: "Place where you first met",
    type: "text",
  },
  first_met_details: {
    id: "first_met_details",
    label:
      "Details of how you first met (who planned the meeting, what did you do on the day?)",
    type: "textarea",
  },
  first_contact_details: {
    id: "first_contact_details",
    label:
      "Did you have contact before meeting in person? If so, who initiated the first contact and how (phone, letter, e-mail, social media, etc.)?",
    type: "textarea",
  },
  current_contact_methods: {
    id: "current_contact_methods",
    label:
      "How do you contact each other currently (social media, phone, whatsapp etc.) and how often?",
    type: "text",
  },
  communication_language: {
    id: "communication_language",
    label: "Languages in which you talk",
    type: "text",
  },
  marriage_type: {
    id: "marriage_type",
    label: "Is this a Love marriage or Arranged setup?",
    type: "select",
    options: ["Love", "Arranged", "Both"],
  },
  parents_present_at_wedding: {
    id: "parents_present_at_wedding",
    label: "Were your and PA's parents present? If not, provide reason.",
    type: "text",
  },
  relationship_development: {
    id: "relationship_development",
    label:
      "Please explain in detail your feelings towards your spouse when you first met, before and after the wedding.",
    type: "textarea",
  },

  // --- SPOUSAL: EDUCATION SUMMARY (SPONSOR) ---
  sponsor_edu_highest: {
    id: "sponsor_edu_highest",
    label: "Highest level of education",
    type: "text",
  },
  sponsor_edu_elementary: {
    id: "sponsor_edu_elementary",
    label: "Number of years in Elementary",
    type: "number",
    validation: { min: 0, max: 25, message: "Enter a number of years between 0 and 25." },
  },
  sponsor_edu_highschool: {
    id: "sponsor_edu_highschool",
    label: "Number of years in High School",
    type: "number",
    validation: { min: 0, max: 25, message: "Enter a number of years between 0 and 25." },
  },
  sponsor_edu_college: {
    id: "sponsor_edu_college",
    label: "Number of years in College or Uni",
    type: "number",
    validation: { min: 0, max: 25, message: "Enter a number of years between 0 and 25." },
  },

  // --- BASE TEMPLATES FOR REPEATERS ---

  // Previous Marriage
  prev_spouse_name: {
    id: "prev_spouse_name",
    label: "Name of previous spouse",
    type: "text",
  },
  prev_spouse_dob: {
    id: "prev_spouse_dob",
    label: "Date of Birth of spouse",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  prev_marriage_date: {
    id: "prev_marriage_date",
    label: "Marriage Date",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  prev_marriage_end: {
    id: "prev_marriage_end",
    label: "Relationship End date",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  prev_marriage_reason: {
    id: "prev_marriage_reason",
    label: "Reason (Divorce/Death etc.)",
    type: "text",
  },

  // Travel
  travel_from: { id: "travel_from", label: "From (YYYY-MM)", type: "text", validation: { message: "Enter a valid date as YYYY-MM or YYYY-MM-DD (separators -, /, ., \\ are accepted)." } }, // Using text for YYYY-MM standard or can use date
  travel_to: { id: "travel_to", label: "To (YYYY-MM)", type: "text", validation: { message: "Enter a valid date as YYYY-MM or YYYY-MM-DD (separators -, /, ., \\ are accepted)." } },
  travel_country: { id: "travel_country", label: "Country", type: "text" },
  travel_city: { id: "travel_city", label: "City", type: "text" },
  travel_purpose: { id: "travel_purpose", label: "Purpose", type: "text" },

  // Family Member
  fam_name: { id: "fam_name", label: "Name", type: "text" },
  fam_dob: { id: "fam_dob", label: "Date of Birth", type: "date", validation: { maxDate: "today", message: "Date cannot be in the future." } },
  fam_pob: { id: "fam_pob", label: "Place of Birth", type: "text" },
  fam_address: { id: "fam_address", label: "Address", type: "text" },
  fam_marital: {
    id: "fam_marital",
    label: "Marital Status",
    type: "select",
    options: ["Single", "Married", "Common-law", "Divorced", "Widowed", "Separated"],
  },
  fam_occupation: { id: "fam_occupation", label: "Occupation", type: "text" },
  fam_email: { id: "fam_email", label: "Email", type: "email", validation: { pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", message: "Please enter a valid email address (e.g., client@example.com)" } },
  fam_relationship: {
    id: "fam_relationship",
    label: "Relationship to you",
    type: "text",
  },

  // Personal History (10 Years)
  hist_from: { id: "hist_from", label: "From (YYYY-MM, day optional)", type: "text", validation: { message: "Enter a valid date as YYYY-MM or YYYY-MM-DD (separators -, /, ., \\ are accepted)." } },
  hist_to: { id: "hist_to", label: "To (YYYY-MM, day optional)", type: "text", validation: { message: "Enter a valid date as YYYY-MM or YYYY-MM-DD (separators -, /, ., \\ are accepted)." } },
  hist_occupation: {
    id: "hist_occupation",
    label: "Occupation/Activity",
    type: "text",
  },
  hist_city: { id: "hist_city", label: "City", type: "text" },
  hist_country: { id: "hist_country", label: "Country", type: "text" },
  hist_status: {
    id: "hist_status",
    label: "Status (Student / Worker / Citizen)",
    type: "select",
    options: ["Student", "Worker", "Citizen"],
  },
  hist_institution: {
    id: "hist_institution",
    label: "Institution/School/Employer",
    type: "text",
  },
  hist_address: { id: "hist_address", label: "Address", type: "text" },

  // Address History
  addr_from: { id: "addr_from", label: "From (YYYY-MM)", type: "text", validation: { message: "Enter a valid date as YYYY-MM or YYYY-MM-DD (separators -, /, ., \\ are accepted)." } },
  addr_to: { id: "addr_to", label: "To (YYYY-MM)", type: "text", validation: { message: "Enter a valid date as YYYY-MM or YYYY-MM-DD (separators -, /, ., \\ are accepted)." } },
  addr_location: {
    id: "addr_location",
    label: "Where lived / Address",
    type: "text",
  },
  addr_street_number: { id: "addr_street_number", label: "Street Number", type: "text" },
  addr_street_name: { id: "addr_street_name", label: "Street Name", type: "text" },
  addr_city: { id: "addr_city", label: "City", type: "text" },
  addr_state: { id: "addr_state", label: "State / Province", type: "text" },
  addr_country: { id: "addr_country", label: "Country", type: "text" },
  addr_postal_code: { id: "addr_postal_code", label: "Postal Code", type: "text" },

  // Sponsor Employment
  emp_name: { id: "emp_name", label: "Employer name", type: "text" },
  emp_address: { id: "emp_address", label: "Employer address", type: "text" },
  emp_phone: { id: "emp_phone", label: "Employer phone number", type: "text", validation: { pattern: "^\\+?[0-9\\-\\s()]{10,15}$", message: "Please enter a valid phone number (e.g., 416-555-1234)" } },
  emp_income: {
    id: "emp_income",
    label: "Monthly income (before taxes)",
    type: "number",
    validation: { min: 0, message: "Enter a monthly income of 0 or more." },
  },

  // Dependents / Past Sponsorships
  dep_name: { id: "dep_name", label: "Name", type: "text" },
  dep_dob: { id: "dep_dob", label: "Date of Birth", type: "date", validation: { maxDate: "today", message: "Date cannot be in the future." } },
  dep_details: {
    id: "dep_details",
    label: "Details (Relationship / Sponsored Status)",
    type: "text",
  },

  // Ceremonies
  ceremony_name: {
    id: "ceremony_name",
    label: "Ceremony (e.g., Roka, Reception)",
    type: "text",
  },
  ceremony_date: { id: "ceremony_date", label: "Date", type: "date", validation: { maxDate: "today", message: "Date cannot be in the future." } },
  ceremony_address: {
    id: "ceremony_address",
    label: "Address of event",
    type: "text",
  },
  ceremony_guests: {
    id: "ceremony_guests",
    label: "Number of guests",
    type: "number",
    validation: { min: 0, max: 1000, message: "Enter a number of guests between 0 and 1000." },
  },

  // --- REPEATERS ---
  previous_marriages_repeater: {
    id: "previous_marriages_repeater",
    label: "Previous Marriages",
    type: "repeater",
    addButtonLabel: "+ Add Previous Marriage",
    subQuestionKeys: [
      "prev_spouse_name",
      "prev_spouse_dob",
      "prev_marriage_date",
      "prev_marriage_end",
      "prev_marriage_reason",
    ],
  },
  travel_history_repeater: {
    id: "travel_history_repeater",
    label: "Travel Details (Foreign countries in the last 10 years)",
    type: "repeater",
    addButtonLabel: "+ Add Travel Entry",
    subQuestionKeys: [
      "travel_from",
      "travel_to",
      "travel_country",
      "travel_city",
      "travel_purpose",
    ],
  },
  family_members_repeater: {
    id: "family_members_repeater",
    label: "Family Members (Parents & Siblings)",
    type: "repeater",
    addButtonLabel: "+ Add Family Member",
    subQuestionKeys: [
      "fam_relationship",
      "fam_name",
      "fam_dob",
      "fam_pob",
      "fam_address",
      "fam_marital",
      "fam_occupation",
      "fam_email",
    ],
  },
  relatives_in_canada_repeater: {
    id: "relatives_in_canada_repeater",
    label: "Relatives/Cousins/Aunts/Uncles in Canada",
    type: "repeater",
    addButtonLabel: "+ Add Canadian Relative",
    subQuestionKeys: [
      "fam_name",
      "fam_dob",
      "fam_marital",
      "fam_relationship",
      "fam_pob",
      "fam_address",
    ],
  },
  personal_history_10_years_repeater: {
    id: "personal_history_10_years_repeater",
    label: "Personal History (Last 10 Years - No Gaps)",
    type: "repeater",
    addButtonLabel: "+ Add History Entry",
    subQuestionKeys: [
      "hist_from",
      "hist_to",
      "hist_occupation",
      "hist_city",
      "hist_country",
      "hist_status",
      "hist_institution",
    ],
  },
  address_history_repeater: {
    id: "address_history_repeater",
    label: "Address History",
    type: "repeater",
    addButtonLabel: "+ Add Address",
    subQuestionKeys: ["addr_from", "addr_to", "addr_street_number", "addr_street_name", "addr_city", "addr_state", "addr_country", "addr_postal_code"],
  },
  sponsor_employment_repeater: {
    id: "sponsor_employment_repeater",
    label: "Sponsor Employment History (Last 5 Years - No Gaps)",
    type: "repeater",
    addButtonLabel: "+ Add Employment",
    subQuestionKeys: [
      "hist_from",
      "hist_to",
      "emp_name",
      "emp_address",
      "emp_phone",
      "hist_occupation",
      "emp_income",
    ],
  },
  dependents_repeater: {
    id: "dependents_repeater",
    label: "Dependents / Previously Sponsored Persons",
    type: "repeater",
    addButtonLabel: "+ Add Dependent/Sponsored Person",
    subQuestionKeys: ["dep_name", "dep_dob", "dep_details"],
  },
  ceremonies_repeater: {
    id: "ceremonies_repeater",
    label: "Formal Ceremonies",
    type: "repeater",
    addButtonLabel: "+ Add Ceremony",
    subQuestionKeys: [
      "ceremony_name",
      "ceremony_date",
      "ceremony_address",
      "ceremony_guests",
    ],
  },

  // ==========================================
  // --- NEW: EXPRESS ENTRY REGISTERED FIELDS ---
  // ==========================================
  any_other_name: {
    id: "any_other_name",
    label: "Any other name used previously (e.g., maiden name, nickname)",
    type: "text",
    placeholder: "N/A if not applicable",
  },
  gender: {
    id: "gender",
    label: "Gender",
    type: "select",
    options: ["Male", "Female", "Other"],
  },
  passport_issue_date: {
    id: "passport_issue_date",
    label: "Passport Issue Date",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  passport_expiry_date: {
    id: "passport_expiry_date",
    label: "Passport Expiry Date",
    type: "date",
    validation: { minDate: "today", message: "Passport expiry date cannot be in the past." },
  },
  citizenship_country: {
    id: "citizenship_country",
    label: "Country of Citizenship",
    type: "text",
    placeholder: "e.g., India, United Kingdom",
  },
  proof_of_funds_amount: {
    id: "proof_of_funds_amount",
    label: "How many funds do you have in your bank account? (in CAD)",
    type: "number",
    placeholder: "e.g., 15000",
    validation: { min: 0, message: "Enter an amount of 0 or more." },
  },
  biometrics_completed: {
    id: "biometrics_completed",
    label: "Have you had your biometrics done before?",
    type: "boolean",
  },
  has_canadian_relative: {
    id: "has_canadian_relative",
    label: "Do you have any relative who is a Permanent Resident or Citizen of Canada?",
    type: "boolean",
  },
  
  // Language Test Block
  lang_test_taken: {
    id: "lang_test_taken",
    label: "Language Test Taken",
    type: "select",
    options: ["IELTS", "CELPIP"],
  },
  lang_test_version: {
    id: "lang_test_version",
    label: "Language Test Version",
    type: "select",
    options: ["General"],
  },
  lang_test_date: {
    id: "lang_test_date",
    label: "Date of Language Test",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  lang_test_result_date: {
    id: "lang_test_result_date",
    label: "Date of Test Results",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  lang_test_cert_num: {
    id: "lang_test_cert_num",
    label: "Language Test Result Certificate Number",
    type: "text",
    placeholder: "e.g., 123456-ABCDEF",
  },
  lang_speaking: { id: "lang_speaking", label: "Speaking Score", type: "number", validation: { min: 0, max: 12, message: "Enter a score between 0 and 12." } },
  lang_reading: { id: "lang_reading", label: "Reading Score", type: "number", validation: { min: 0, max: 12, message: "Enter a score between 0 and 12." } },
  lang_listening: { id: "lang_listening", label: "Listening Score", type: "number", validation: { min: 0, max: 12, message: "Enter a score between 0 and 12." } },
  lang_writing: { id: "lang_writing", label: "Writing Score", type: "number", validation: { min: 0, max: 12, message: "Enter a score between 0 and 12." } },

  // Custom Express Entry Education Subfields
  ee_field_of_education: {
    id: "ee_field_of_education",
    label: "Field of Study (e.g., Arts/Commerce/Medical)",
    type: "text",
  },
  ee_level_of_education: {
    id: "ee_level_of_education",
    label: "Level of Education Obtained",
    type: "select",
    options: [
      "Secondary School (High School)",
      "One-year Post-secondary program",
      "Two-year Post-secondary program",
      "Bachelors Degree (Three or more years)",
      "Two or more certificates/diplomas (One must be 3+ years)",
      "Masters Degree",
      "Doctoral Level (PhD)"
    ],
  },
  ee_school_address: {
    id: "ee_school_address",
    label: "Complete Address of School/College",
    type: "text",
  },

  // Custom Express Entry Work Subfields
  ee_job_title: { id: "ee_job_title", label: "Title / Position", type: "text" },
  ee_hours_per_week: { id: "ee_hours_per_week", label: "Hours per week", type: "number" },
  ee_noc_code: { id: "ee_noc_code", label: "NOC Code (National Occupational Classification)", type: "text" },
  ee_employer_address: { id: "ee_employer_address", label: "Complete Employer Address", type: "text" },

  // Custom Express Entry Repeaters
  ee_education_repeater: {
    id: "ee_education_repeater",
    label: "Education History",
    type: "repeater",
    addButtonLabel: "+ Add Another Education Entry",
    subQuestionKeys: [
      "school_name",
      "ee_field_of_education",
      "ee_level_of_education",
      "start_date",
      "end_date",
      "ee_school_address",
    ],
  },
  ee_work_history_repeater: {
    id: "ee_work_history_repeater",
    label: "Work History",
    type: "repeater",
    addButtonLabel: "+ Add Another Work History Entry",
    subQuestionKeys: [
      "company_name",
      "ee_job_title",
      "ee_hours_per_week",
      "ee_noc_code",
      "start_date",
      "end_date",
      "ee_employer_address",
    ],
  },

  // --- SPOUSAL SPONSORSHIP DOC ADDITIONS ---
  // Sponsor personal information
  sponsor_first_name: { id: "sponsor_first_name", label: "Given Name (must be same as passport)", type: "text" },
  sponsor_last_name: { id: "sponsor_last_name", label: "Family Name (must be same as passport)", type: "text" },
  sponsor_dob: {
    id: "sponsor_dob",
    label: "Date of Birth",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  sponsor_place_of_birth: { id: "sponsor_place_of_birth", label: "Place of Birth", type: "text" },
  sponsor_previously_married: {
    id: "sponsor_previously_married",
    label: "Have you been previously married?",
    type: "boolean",
  },
  // Principal applicant extras
  current_occupation: { id: "current_occupation", label: "Current occupation", type: "text" },
  pa_previously_married: {
    id: "pa_previously_married",
    label: "Have you married previously?",
    type: "boolean",
  },
  // Principal applicant education
  edu_level: {
    id: "edu_level",
    label: "Level of Education",
    type: "select",
    options: ["Matriculation 10th", "Senior Secondary / High School +2", "Bachelor", "Master"],
  },
  edu_from: {
    id: "edu_from",
    label: "From (YYYY-MM)",
    type: "text",
    validation: { message: "Enter a valid date as YYYY-MM or YYYY-MM-DD (separators -, /, ., \\ are accepted)." },
  },
  edu_to: {
    id: "edu_to",
    label: "To (YYYY-MM)",
    type: "text",
    validation: { message: "Enter a valid date as YYYY-MM or YYYY-MM-DD (separators -, /, ., \\ are accepted)." },
  },
  edu_school_name: { id: "edu_school_name", label: "Name of School", type: "text" },
  edu_field_of_education: { id: "edu_field_of_education", label: "Field of Education", type: "text" },
  pa_education_repeater: {
    id: "pa_education_repeater",
    label: "Education History",
    type: "repeater",
    addButtonLabel: "+ Add Education",
    subQuestionKeys: ["edu_level", "edu_from", "edu_to", "edu_school_name", "edu_field_of_education"],
  },
  // Visa refusal details (structured)
  visa_rejection_country: { id: "visa_rejection_country", label: "Which country was the visa refused for?", type: "text" },
  visa_rejection_type: { id: "visa_rejection_type", label: "Type of visa", type: "text" },
  visa_rejection_date: {
    id: "visa_rejection_date",
    label: "Date visa was rejected",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  visa_rejection_reason: { id: "visa_rejection_reason", label: "Reason the visa was rejected", type: "textarea" },
  // Spousal background declarations (from PA particulars)
  spousal_bg_convicted_canada: {
    id: "spousal_bg_convicted_canada",
    label:
      "Have you or any of your family members listed in this application ever been convicted of a crime or offence in Canada for which a pardon has not been granted under the Criminal Records Act of Canada?",
    type: "boolean",
  },
  spousal_bg_refused_refugee_pr_visa: {
    id: "spousal_bg_refused_refugee_pr_visa",
    label:
      "Have you or any of your family members listed in this application ever been refused refugee status, an immigrant or permanent resident visa (including a Certificat de Sélection du Québec [CSQ] or application to the Provincial Nominee Program) or a visitor or temporary resident visa, for Canada or any other country or territory?",
    type: "boolean",
  },
  spousal_bg_refused_admission: {
    id: "spousal_bg_refused_admission",
    label:
      "Have you or any of your family members listed in this application ever been refused admission to, or ordered to leave, Canada or any other country or territory?",
    type: "boolean",
  },
  // Sponsor dependents / sponsorship history
  has_dependents: {
    id: "has_dependents",
    label: "Is another person dependent on you? (e.g., ex-spouse, children, or sponsored parent under PGP)",
    type: "boolean",
  },
  has_sponsored_others: {
    id: "has_sponsored_others",
    label: "Have you sponsored anyone else in the past or present? (PR files only, not Super Visa files)",
    type: "boolean",
  },
  sponsored_person_role: {
    id: "sponsored_person_role",
    label: "Were you the sponsor or co-sponsor?",
    type: "select",
    options: ["Sponsor", "Co-sponsor"],
  },
  sponsored_others_repeater: {
    id: "sponsored_others_repeater",
    label: "Previously Sponsored Persons",
    type: "repeater",
    addButtonLabel: "+ Add Sponsored Person",
    subQuestionKeys: ["dep_name", "dep_dob", "sponsored_person_role"],
  },
  // Relationship extras
  first_saw_date: {
    id: "first_saw_date",
    label: "Date when you first saw each other",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  first_saw_details: {
    id: "first_saw_details",
    label: "If you knew each other in the past, please give details",
    type: "textarea",
  },
  introduced_by: {
    id: "introduced_by",
    label:
      "Did anyone introduce you? If yes, who introduced you (name, relation to you, and details of what happened and how it was set up)",
    type: "textarea",
  },
  first_contact_date: {
    id: "first_contact_date",
    label: "Date of first contact (if any)",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  // Meeting family & friends
  sponsor_father_name: { id: "sponsor_father_name", label: "Sponsor Father's name", type: "text" },
  sponsor_father_meet_date: {
    id: "sponsor_father_meet_date",
    label: "Date when your spouse (PA) first met your father",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  sponsor_mother_name: { id: "sponsor_mother_name", label: "Sponsor Mother's name", type: "text" },
  sponsor_mother_meet_date: {
    id: "sponsor_mother_meet_date",
    label: "Date when your spouse (PA) first met your mother",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  pa_father_name: { id: "pa_father_name", label: "Your Father-in-law's name", type: "text" },
  pa_father_meet_date: {
    id: "pa_father_meet_date",
    label: "Date when you first met your father-in-law",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  pa_mother_name: { id: "pa_mother_name", label: "Your Mother-in-law's name", type: "text" },
  pa_mother_meet_date: {
    id: "pa_mother_meet_date",
    label: "Date when you first met your mother-in-law",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  sibling_name: { id: "sibling_name", label: "Brother/Sister name", type: "text" },
  sibling_meet_date: {
    id: "sibling_meet_date",
    label: "Date when your spouse first met your sibling",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  relative_friend_name: { id: "relative_friend_name", label: "Relative or Friend name", type: "text" },
  relative_friend_meet_date: {
    id: "relative_friend_meet_date",
    label: "Date when your spouse first met him/her",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },

  // Additional friends & relatives repeater (Meeting Family & Friends)
  extra_friend_relation: {
    id: "extra_friend_relation",
    label: "Whose friend/relative or what relation (e.g., Sponsor's friend, PA's cousin)",
    type: "text",
  },
  extra_friend_name: { id: "extra_friend_name", label: "Name", type: "text" },
  extra_friend_met_date: {
    id: "extra_friend_met_date",
    label: "Date you first met",
    type: "date",
    validation: { maxDate: "today", message: "Date cannot be in the future." },
  },
  extra_friend_met_other: {
    id: "extra_friend_met_other",
    label: "Have they met the other person? (Only add people who have met the other person)",
    type: "boolean",
  },
  extra_friends_relatives_repeater: {
    id: "extra_friends_relatives_repeater",
    label: "Additional Friends & Relatives",
    type: "repeater",
    addButtonLabel: "+ Add Friend / Relative",
    subQuestionKeys: ["extra_friend_relation", "extra_friend_name", "extra_friend_met_date", "extra_friend_met_other"],
  },
};