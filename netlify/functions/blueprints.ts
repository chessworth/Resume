import {
  QUESTIONS_REGISTRY,
  FieldType,
  QuestionValidation,
} from "./questionsRegistry";

export interface BlueprintItem {
  label: string;
  category?: "required" | "optional";
  description?: string;
}

export interface FormSectionBlueprint {
  id: string;
  title: string;
  is_active: boolean; // True if included in the client's form
  questionKeys: string[]; // References keys in QUESTIONS_REGISTRY
}

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  options?: string[];
  answer: string | boolean | null | any[]; // <-- Holds repeater answers
  placeholder?: string;
  validation?: QuestionValidation;
  subFields?: FormField[];
  addButtonLabel?: string;
}

export interface FormSection {
  id: string;
  title: string;
  is_active: boolean; // True if included in the client's form
  fields: FormField[];
}

export interface FileBlueprint {
  documents: BlueprintItem[];
  tasks: BlueprintItem[];
  questionnaire: {
    defaultSections: FormSectionBlueprint[];
    optionalSections: FormSectionBlueprint[];
  };
}

export const BLUEPRINTS: Record<string, FileBlueprint> = {
  PGWP: {
    documents: [
      { label: "Digital Photo", category: "required" , description: "Digital photo meeting IRCC photo specifications."},
      {
        label: "Passport copy",
        category: "required",
        description:
          "All used pages. Old and new both passport copies if this is an extension due to passport expiry.",
      },
      {
        label: "Official Transcripts",
        category: "required",
        description: "All Canadian education.",
      },
      {
        label: "Diploma Certificates",
        category: "required",
        description: "All Canadian education.",
      },
      {
        label: "Graduation Letter / Notice of Graduation",
        category: "required",
        description: "Official graduation letter or notice of graduation from your school.",
      },
      { label: "Study Permit or current Work Permit(s)", category: "required" , description: "Copy of your current study permit or work permit(s)."},
      {
        label: "Medical Document",
        category: "optional",
        description:
          "Only required if you graduated in health care or are looking to work in the health care stream.",
      },
      { label: "IELTS / CELPIP / PTE Test Results", category: "optional" , description: "Official English language test results (IELTS, CELPIP, or PTE)."},
    ],
    tasks: [
      {
        label: "Secure Payment Details",
        description:
          "Ensure debit or credit card information is collected on the day of submission.",
      },
      {
        label: "Sign Retainer & Representative Forms",
        description:
          "Confirm Retainer Agreement and IMM 5476 Representative forms are signed.",
      },
    ],
    questionnaire: {
      defaultSections: [
        {
          id: "personal_info",
          title: "Personal Information",
          is_active: true,
          questionKeys: [
            "first_name",
            "last_name",
            "email_address",
            "phone_number",
            "current_address",
            "marital_status",
          ],
        },
        {
          id: "immigration_history",
          title: "Immigration History",
          is_active: true,
          questionKeys: [
            "original_entry_date",
            "original_entry_place",
            "recent_entry_date",
            "recent_entry_place",
            "has_visa_rejections",
            "visa_rejection_details",
          ],
        },
        {
          id: "education_history",
          title: "Education History",
          is_active: true,
          questionKeys: ["education_history_repeater"],
        },
        {
          id: "employment_history",
          title: "Employment History",
          is_active: true,
          questionKeys: ["employment_history_repeater"],
        },
        {
          id: "background_declarations",
          title: "Background Declarations",
          is_active: true,
          questionKeys: [
            "bg_tuberculosis",
            "bg_overstay_unauth_work",
            "bg_refused_visa_denied_entry",
            "bg_previously_applied_canada",
            "bg_ill_treatment",
            "bg_explanation",
          ],
        },
      ],
      optionalSections: [
        {
          id: "marriage_details",
          title: "Spouse / Common-Law Details",
          is_active: false,
          questionKeys: [
            "spouse_first_name",
            "spouse_last_name",
            "marriage_date",
          ],
        },
      ],
    },
  },
  "Study Permit": {
    documents: [
      { label: "Letter of Acceptance from DLI", category: "required" , description: "Official letter of acceptance from a designated learning institution."},
      { label: "Proof of Financial Support", category: "required" , description: "Proof that you have sufficient funds."},
      { label: "Passport", category: "required" , description: "Copy of your valid passport (all used pages)."},
      { label: "IMM 1344: Application to Sponsor", category: "required" , description: "Completed IMM 1344 Application to Sponsor form, if applicable."},
      { label: "IMM 5285: Relationship Questionnaire", category: "required" , description: "Completed IMM 5285 Relationship Questionnaire, if applicable."},
      { label: "Marriage Certificate", category: "required" , description: "Copy of marriage certificate, if applicable."},
      { label: "Joint Bank Account Statements", category: "optional" , description: "Joint bank account statements, if applicable."},
      { label: "Letters of Support from Family", category: "optional" , description: "Letters of support from family or friends, if applicable."},
    ],
    tasks: [
      {
        label: "Review Retainer",
        description: "Confirm signed copy is uploaded to folder.",
      },
      {
        label: "Order Police Clearances",
        description: "Advise client on country-specific instructions.",
      },
    ],
    questionnaire: {
      defaultSections: [
        {
          id: "personal",
          title: "Personal Information",
          is_active: true,
          questionKeys: ["first_name", "last_name", "date_of_birth"],
        },
      ],
      optionalSections: [],
    },
  },
  "Visitor Visa": {
    documents: [
      { label: "Passport", category: "required" , description: "Copy of your valid passport (all used pages)."},
      { label: "IMM 1344: Application to Sponsor", category: "required" , description: "Completed IMM 1344 Application to Sponsor form, if applicable."},
      { label: "IMM 5285: Relationship Questionnaire", category: "required" , description: "Completed IMM 5285 Relationship Questionnaire, if applicable."},
      { label: "Marriage Certificate", category: "required" , description: "Copy of marriage certificate, if applicable."},
      { label: "Joint Bank Account Statements", category: "optional" , description: "Joint bank account statements, if applicable."},
      { label: "Letters of Support from Family", category: "optional" , description: "Letters of support from family or friends, if applicable."},
    ],
    tasks: [
      {
        label: "Review Retainer",
        description: "Confirm signed copy is uploaded to folder.",
      },
      {
        label: "Order Police Clearances",
        description: "Advise client on country-specific instructions.",
      },
    ],
    questionnaire: {
      defaultSections: [
        {
          id: "personal",
          title: "Personal Information",
          is_active: true,
          questionKeys: ["first_name", "last_name", "date_of_birth"],
        },
      ],
      optionalSections: [],
    },
  },
  "Super Visa": {
    documents: [
      { label: "Passport", category: "required" , description: "Copy of your valid passport (all used pages)."},
      { label: "IMM 1344: Application to Sponsor", category: "required" , description: "Completed IMM 1344 Application to Sponsor form, if applicable."},
      { label: "IMM 5285: Relationship Questionnaire", category: "required" , description: "Completed IMM 5285 Relationship Questionnaire, if applicable."},
      { label: "Marriage Certificate", category: "required" , description: "Copy of marriage certificate, if applicable."},
      { label: "Joint Bank Account Statements", category: "optional" , description: "Joint bank account statements, if applicable."},
      { label: "Letters of Support from Family", category: "optional" , description: "Letters of support from family or friends, if applicable."},
    ],
    tasks: [
      {
        label: "Review Retainer",
        description: "Confirm signed copy is uploaded to folder.",
      },
      {
        label: "Order Police Clearances",
        description: "Advise client on country-specific instructions.",
      },
    ],
    questionnaire: {
      defaultSections: [
        {
          id: "personal",
          title: "Personal Information",
          is_active: true,
          questionKeys: ["first_name", "last_name", "date_of_birth"],
        },
      ],
      optionalSections: [],
    },
  },
  "Spousal Sponsorship": {
    documents: [
      { label: "Digital Photo (Principal Applicant)", category: "required" },
      { label: "Digital Photo (Sponsor)", category: "required" },
      {
        label: "Passport copies (Both)",
        category: "required",
        description: "All used pages.",
      },
      { label: "Marriage Certificate", category: "required" , description: "Copy of marriage certificate, if applicable."},
      {
        label: "Proof of Communication",
        category: "required",
        description: "Chat logs, call records, etc.",
      },
      {
        label: "Wedding Photos",
        category: "required",
        description: "A selection of photos from various ceremonies.",
      },
    ],
    tasks: [
      {
        label: "Send Initial pendency",
        description: "Send the initial pendency list to the client.",
      },
      {
        label: "All documents verified",
        description: "Verify all client documents are received and complete.",
      },
      {
        label: "Online filled",
        description: "Complete the online application.",
      },
      {
        label: "PDF filled",
        description: "Complete the PDF application forms.",
      },
      {
        label: "Final review",
        description: "Complete the final review of the application.",
      },
      {
        label: "Ready for submission",
        description: "Application is ready for submission.",
      },
    ],
    questionnaire: {
      defaultSections: [
        {
          id: "pa_personal_info",
          title: "Principal Applicant: Personal Information",
          is_active: true,
          questionKeys: [
            "first_name",
            "last_name",
            "height",
            "eye_color",
            "nationality",
            "uci_number",
            "date_of_birth",
            "place_of_birth",
            "national_identity_number",
            "current_occupation",
            "native_language",
          ],
        },
        {
          id: "pa_contact_entry",
          title: "Principal Applicant: Contact & Entry Details",
          is_active: true,
          questionKeys: [
            "current_address",
            "phone_number",
            "email_address",
            "recent_entry_date",
            "recent_entry_place",
          ],
        },
        {
          id: "pa_previous_marriages",
          title: "Principal Applicant: Previous Marriages",
          is_active: true,
          questionKeys: ["pa_previously_married", "previous_marriages_repeater"],
        },
        {
          id: "pa_education",
          title: "Principal Applicant: Education",
          is_active: true,
          questionKeys: ["pa_education_repeater"],
        },
        {
          id: "pa_histories",
          title: "Principal Applicant: Histories (10 Years)",
          is_active: true,
          questionKeys: [
            "personal_history_10_years_repeater",
            "address_history_repeater",
            "travel_history_repeater",
          ],
        },
        {
          id: "pa_family",
          title: "Principal Applicant: Family Details",
          is_active: true,
          questionKeys: [
            "family_members_repeater",
            "relatives_in_canada_repeater",
          ],
        },
        {
          id: "pa_background",
          title: "Principal Applicant: Background & Declarations",
          is_active: true,
          questionKeys: [
            "has_visa_rejections",
            "visa_rejection_country",
            "visa_rejection_type",
            "visa_rejection_date",
            "visa_rejection_reason",
            "bg_overstay_unauth_work",
            "spousal_bg_convicted_canada",
            "spousal_bg_refused_refugee_pr_visa",
            "spousal_bg_refused_admission",
          ],
        },
        {
          id: "sponsor_personal_info",
          title: "Sponsor: Personal Information",
          is_active: true,
          questionKeys: [
            "sponsor_first_name",
            "sponsor_last_name",
            "sponsor_dob",
            "sponsor_place_of_birth",
            "canadian_status",
            "date_attained_status",
            "uci_number",
            "marriage_date",
            "sponsor_address_po_box",
            "sponsor_address_apt_unit",
            "sponsor_address_street_number",
            "sponsor_address_street_name",
            "sponsor_address_city",
            "sponsor_address_province_state",
            "sponsor_address_postal_code",
            "sponsor_address_country",
            "phone_number",
          ],
        },
        {
          id: "sponsor_education_dependents",
          title: "Sponsor: Education, Dependents & Sponsorship",
          is_active: true,
          questionKeys: [
            "sponsor_edu_highest",
            "sponsor_edu_elementary",
            "sponsor_edu_highschool",
            "sponsor_edu_college",
            "has_dependents",
            "dependents_repeater",
            "has_sponsored_others",
            "sponsored_others_repeater",
          ],
        },
        {
          id: "sponsor_histories",
          title: "Sponsor: Histories",
          is_active: true,
          questionKeys: [
            "sponsor_employment_repeater",
            "address_history_repeater",
            "travel_history_repeater",
          ],
        },
        {
          id: "sponsor_previous_marriages",
          title: "Sponsor: Previous Marriages",
          is_active: true,
          questionKeys: ["sponsor_previously_married", "previous_marriages_repeater"],
        },
        {
          id: "relationship_details",
          title: "Relationship Details & Timeline",
          is_active: true,
          questionKeys: [
            "first_met_date",
            "first_met_place",
            "first_met_details",
            "first_saw_date",
            "first_saw_details",
            "introduced_by",
            "first_contact_date",
            "first_contact_details",
            "current_contact_methods",
            "communication_language",
            "relationship_development",
            "relationship_love_story",
          ],
        },
        {
          id: "meeting_family_friends",
          title: "Meeting Family & Friends (only those who have met the other)",
          is_active: true,
          questionKeys: [
            "sponsor_father_name",
            "sponsor_father_meet_date",
            "sponsor_mother_name",
            "sponsor_mother_meet_date",
            "pa_father_name",
            "pa_father_meet_date",
            "pa_mother_name",
            "pa_mother_meet_date",
            "sibling_name",
            "sibling_meet_date",
            "relative_friend_name",
            "relative_friend_meet_date",
            "extra_friends_relatives_repeater",
          ],
        },
        {
          id: "wedding_ceremonies",
          title: "Wedding & Ceremonies",
          is_active: true,
          questionKeys: [
            "marriage_type",
            "parents_present_at_wedding",
            "ceremonies_repeater",
          ],
        },
      ],
      optionalSections: [],
    },
  },
  "Express Entry": {
    documents: [
      {
        label: "Digital photo (50 mm x 70 mm)",
        category: "required",
        description: "50 mm x 70 mm photo meeting IRCC specifications.",
      },
      {
        label: "Copy of passport",
        category: "required",
        description: "Front, all used, and Last page.",
      },
      {
        label: "Current immigration status document",
        category: "required",
        description: "Valid Work Permit copy.",
      },
      {
        label: "Proof of financial resource (Bank Portfolio)",
        category: "required",
        description: "Bank portfolio / proof of funds.",
      },
      {
        label: "IELTS or CELPIP Certificate",
        category: "required",
        description: "Valid official English language exam results.",
      },
      {
        label: "Job Letter / Experience Letters",
        category: "required",
        description:
          "Experience letters from all jobs claimed (Indian and Canadian).",
      },
      {
        label: "Pay slips, Notice of Assessment and T4s",
        category: "required",
        description: "For all work experience claimed.",
      },
      {
        label: "Education Documents (Diploma and Degree Certificate)",
        category: "required",
        description: "Diploma and degree certificate.",
      },
      {
        label: "Official Transcripts for Education",
        category: "required",
        description: "Canadian and back-home education.",
      },
      {
        label: "WES Evaluation Certificate",
        category: "optional",
        description: "Required only if study was completed outside of Canada.",
      },
      {
        label: "Police Clearance RCMP and PCC",
        category: "required",
        description:
          "RCMP and PCC from countries where you lived after age 18 or for more than 6 months.",
      },
      {
        label: "Proof of upfront medical exam",
        category: "required",
        description: "Proof of upfront medical exam (old medical can be provided).",
      },
      {
        label: "Proof of permanent residency for family member in Canada",
        category: "optional",
        description:
          "PR Card, citizenship proof and address proof (NOA, utility bill & license).",
      },
      {
        label: "Proof of relationship for family member in Canada",
        category: "optional",
        description: "Birth certificate for both or passport copies for both.",
      },
      {
        label: "LMIA Approval",
        category: "optional",
        description: "Upload if applicable to your application profile.",
      },
      {
        label: "Marriage Certificate",
        category: "optional",
        description: "Required only if you are married.",
      },
    ],
    tasks: [
      {
        label: "Review and Sign Retention Authorization",
        description:
          "Ensure the client has reviewed their submission data. By submitting, they authorize 6ix City Immigration Inc. to enter their data in their Express Entry file, accepting that the firm is not responsible for errors in user-provided details.",
      },
      {
        label: "Verify Language & ECA Validity",
        description:
          "Ensure that the IELTS/CELPIP score certificate is less than 2 years old and that the WES evaluation is valid.",
      },
    ],
    questionnaire: {
      defaultSections: [
        {
          id: "ee_personal_info",
          title: "Express Entry: Personal Information",
          is_active: true,
          questionKeys: [
            "first_name",
            "last_name",
            "any_other_name",
            "gender",
            "date_of_birth",
            "place_of_birth",
            "height",
            "eye_color",
            "marital_status",
            "marriage_date",
            "passport_num",
            "passport_issue_date",
            "passport_expiry_date",
            "citizenship_country",
            "proof_of_funds_amount",
            "biometrics_completed",
          ],
        },
        {
          id: "ee_contact_details",
          title: "Express Entry: Contact & Basic Details",
          is_active: true,
          questionKeys: [
            "phone_number",
            "native_language",
            "current_address",
            "email_address",
          ],
        },
        {
          id: "ee_language_test",
          title: "Express Entry: IELTS / CELPIP Language Test",
          is_active: true,
          questionKeys: [
            "lang_test_taken",
            "lang_test_version",
            "lang_test_date",
            "lang_test_result_date",
            "lang_test_cert_num",
            "lang_speaking",
            "lang_reading",
            "lang_listening",
            "lang_writing",
          ],
        },
        {
          id: "ee_family_info",
          title: "Express Entry: Family Information",
          is_active: true,
          questionKeys: ["family_members_repeater"],
        },
        {
          id: "ee_personal_history",
          title: "Express Entry: Past Ten Years History",
          is_active: true,
          questionKeys: ["personal_history_10_years_repeater"],
        },
        {
          id: "ee_travel_history",
          title: "Express Entry: Trips Outside Country",
          is_active: true,
          questionKeys: ["travel_history_repeater"],
        },
        {
          id: "ee_address_history",
          title: "Express Entry: Address History",
          is_active: true,
          questionKeys: ["address_history_repeater"],
        },
        {
          id: "ee_background",
          title: "Express Entry: Background Declarations",
          is_active: true,
          questionKeys: [
            "bg_tuberculosis",
            "bg_medical_condition",
            "bg_overstay_unauth_work",
            "bg_refused_visa_denied_entry",
            "bg_previously_applied_canada",
            "bg_criminal_offence",
            "bg_military_service",
            "bg_political_organization",
            "bg_ill_treatment",
            "bg_explanation",
          ],
        },
      ],
      optionalSections: [
        {
          id: "ee_spousal_form",
          title: "Spousal Details",
          is_active: false,
          questionKeys: [
            "spouse_first_name",
            "spouse_last_name",
            "marriage_date",
          ],
        },
      ],
    },
  },
  Other: {
    documents: [],
    tasks: [],
    questionnaire: {
      defaultSections: [],
      optionalSections: [],
    },
  },
};

const SPOUSAL_INLAND_DOCUMENTS: BlueprintItem[] = [
      {
        label: "Sponsor - Status in Canada (PR Card or Canadian Passport)",
        category: "required",
        description: "Proof of PR status or Canadian citizenship (PR Card or Canadian passport).",
      },
      {
        label: "Sponsor - Source of Income (Notice of Assessment and current Job letter)",
        category: "required",
        description: "Notice of Assessment and current job letter.",
      },
      {
        label: "Applicant - Copy of all used pages of passport",
        category: "required",
        description: "Copy of all used pages of the applicant's passport.",
      },
      {
        label: "Applicant - Proof of Status in Canada",
        category: "required",
        description: "If in Canada.",
      },
      {
        label: "Applicant - Birth Certificate (English translated)",
        category: "required",
        description: "Birth certificate with English translation, if needed.",
      },
      {
        label: "Applicant - National identity document / Utility Bill / Driving License / UK BRP",
        category: "required",
        description: "National identity document, utility bill, driving license, or UK BRP.",
      },
      {
        label: "Marriage Certificate (Canadian or foreign)",
        category: "required",
        description: "Canadian or foreign marriage certificate.",
      },
      {
        label: "Applicant - Police Certificate",
        category: "required",
        description: "Required for all countries you stayed for 6 months or more after turning 18.",
      },
      {
        label: "Applicant - Photos (50 mm x 70 mm, prefer digital)",
        category: "required",
        description: "Applicant photos, 50 mm x 70 mm, digital preferred.",
      },
      {
        label: "Proof of Contact",
        category: "optional",
        description:
          "Letters, chats, messages, email or social media conversations; screenshots minimum 10 pages, maximum 20 pages. Optional for inland application.",
      },
      {
        label: "Proof of joint ownership or rental agreement",
        category: "required",
        description:
          "Joint ownership/rental agreement, joint utility bills, vehicle insurance showing same address, government-issued IDs, phone bills or bank statements if living together inside Canada. Minimum 3 documents showing same address and 1 document showing joint account.",
      },
      {
        label: "Relationship Photos (20 photos in Word document)",
        category: "required",
        description:
          "Photos since you started dating or met: wedding day, engagement, pre/post wedding rituals, group photos with family/friends and couple photos. Include date and place where each photo was taken.",
      },
      {
        label: "Proof of Financial Support",
        category: "required",
        description:
          "Inland applicants can show joint bank account and email transfer screenshots.",
      },
      {
        label: "Letters of Support",
        category: "required",
        description:
          "From people who attended the wedding with proof of status in Canada and passport stamps/photos, plus IDs. If nobody from Canada attended, general letters from friends/family/relatives who saw the relationship grow.",
      },
      {
        label: "Social Media Proof",
        category: "required",
        description:
          "Pre-wedding video links, Facebook/social media status or photo updates; send links, screenshots or PDFs.",
      },
      {
        label: "Travel / Honeymoon Bookings",
        category: "optional",
        description:
          "Honeymoon resort/hotel bookings and invoices, airline tickets if applicable. Inland: bookings, invoices, and photos if you travel together often or stay at hotels.",
      },
      {
        label: "Insurance Beneficiary Proof",
        category: "optional",
        description:
          "Health, life, or other insurance showing spouse as beneficiary (important if you have fewer proofs overall).",
      },
      {
        label: "Extra Proofs - Receipts & Invoices",
        category: "optional",
        description: "Receipts and invoices for jewelry, outfits, make-up, bookings, etc.",
      },
      {
        label: "Extra Proofs - Wedding Cards",
        category: "optional",
        description: "Photo of wedding cards.",
      },
            {
        label: "Divorce Certificate(s) - Previous Marriage",
        category: "optional",
        description: "If applicable.",
      },
      {
        label: "Death Certificate - Previous Spouse",
        category: "optional",
        description: "If applicable.",
      },
      {
        label: "IMM 5604 - Another Parent",
        category: "optional",
        description: "If a child is being sponsored.",
      },
      {
        label: "ID of Non-Accompanying Parent (with signature)",
        category: "optional",
        description: "Signed ID of the non-accompanying parent.",
      },
      {
        label: "Custody or Court Documents",
        category: "optional",
        description: "If parents are separated/divorced.",
      },
      {
        label: "Death Certificate - Other Parent",
        category: "optional",
        description: "If deceased.",
      },
      {
        label: "Proof of Dependency and Cover Letter - Child Aged 22+",
        category: "optional",
        description: "Financial/medical.",
      },
      {
        label: "Adoption Papers/Certificate",
        category: "optional",
        description: "For adopted child.",
      },
    ];

    const SPOUSAL_OUTLAND_DOCUMENTS: BlueprintItem[] = [
      {
        label: "Sponsor - Status in Canada (PR Card or Canadian Passport)",
        category: "required",
        description: "Proof of PR status or Canadian citizenship (PR Card or Canadian passport).",
      },
      {
        label: "Sponsor - Source of Income (Notice of Assessment and current Job letter)",
        category: "required",
        description: "Notice of Assessment and current job letter.",
      },
      {
        label: "Applicant - Copy of all used pages of passport",
        category: "required",
        description: "Copy of all used pages of the applicant's passport.",
      },
      {
        label: "Applicant - Birth Certificate (English translated)",
        category: "required",
        description: "Birth certificate with English translation, if needed.",
      },
      {
        label: "Applicant - National identity document / Utility Bill / Driving License / UK BRP",
        category: "required",
        description: "National identity document, utility bill, driving license, or UK BRP.",
      },
      {
        label: "Marriage Certificate (Canadian or foreign)",
        category: "required",
        description: "Canadian or foreign marriage certificate.",
      },
      {
        label: "Applicant - Police Certificate",
        category: "required",
        description: "Required for all countries you stayed for 6 months or more after turning 18.",
      },
      {
        label: "Applicant - Photos (50 mm x 70 mm, prefer digital)",
        category: "required",
        description: "Applicant photos, 50 mm x 70 mm, digital preferred.",
      },
      {
        label: "Proof of Contact",
        category: "required",
        description:
          "Letters, chats, messages, email or social media conversations; screenshots minimum 10 pages, maximum 20 pages. Mandatory for outland application.",
      },
      {
        label: "Proof of Sponsor Visits",
        category: "required",
        description:
          "Airline tickets or boarding passes and passport pages showing entry/exit stamps for visits to meet each other, especially the wedding trip (if applicant resides outside Canada).",
      },
      {
        label: "Relationship Photos (20 photos in Word document)",
        category: "required",
        description:
          "Photos since you started dating or met: wedding day, engagement, pre/post wedding rituals, group photos with family/friends and couple photos. Include date and place where each photo was taken.",
      },
      {
        label: "Proof of Financial Support",
        category: "required",
        description:
          "Money transfers (wire transfers such as Western Union) showing sender and receiver name, and joint bank account in home country.",
      },
      {
        label: "Letters of Support",
        category: "required",
        description:
          "From people who attended the wedding with proof of status in Canada and passport stamps/photos, plus IDs. If nobody from Canada attended, general letters from friends/family/relatives who saw the relationship grow.",
      },
      {
        label: "Social Media Proof",
        category: "required",
        description:
          "Pre-wedding video links, Facebook/social media status or photo updates; send links, screenshots or PDFs.",
      },
      {
        label: "Travel / Honeymoon Bookings",
        category: "optional",
        description:
          "Honeymoon resort/hotel bookings and invoices, airline tickets if applicable.",
      },
      {
        label: "Insurance Beneficiary Proof",
        category: "optional",
        description:
          "Health, life, or other insurance showing spouse as beneficiary (important if you have fewer proofs overall).",
      },
      {
        label: "Extra Proofs - Receipts & Invoices",
        category: "optional",
        description: "Receipts and invoices for jewelry, outfits, make-up, bookings, etc.",
      },
      {
        label: "Extra Proofs - Wedding Cards",
        category: "optional",
        description: "Photo of wedding cards.",
      },
            {
        label: "Divorce Certificate(s) - Previous Marriage",
        category: "optional",
        description: "If applicable.",
      },
      {
        label: "Death Certificate - Previous Spouse",
        category: "optional",
        description: "If applicable.",
      },
      {
        label: "IMM 5604 - Another Parent",
        category: "optional",
        description: "If a child is being sponsored.",
      },
      {
        label: "ID of Non-Accompanying Parent (with signature)",
        category: "optional",
        description: "Signed ID of the non-accompanying parent.",
      },
      {
        label: "Custody or Court Documents",
        category: "optional",
        description: "If parents are separated/divorced.",
      },
      {
        label: "Death Certificate - Other Parent",
        category: "optional",
        description: "If deceased.",
      },
      {
        label: "Proof of Dependency and Cover Letter - Child Aged 22+",
        category: "optional",
        description: "Financial/medical.",
      },
      {
        label: "Adoption Papers/Certificate",
        category: "optional",
        description: "For adopted child.",
      },
    ];

    const SPOUSAL_QUESTIONNAIRE = BLUEPRINTS["Spousal Sponsorship"].questionnaire;
    const SPOUSAL_TASKS = BLUEPRINTS["Spousal Sponsorship"].tasks;
    BLUEPRINTS["Spousal Sponsorship - Inland"] = {
      documents: SPOUSAL_INLAND_DOCUMENTS,
      tasks: SPOUSAL_TASKS,
      questionnaire: SPOUSAL_QUESTIONNAIRE,
    };
    BLUEPRINTS["Spousal Sponsorship - Outland"] = {
      documents: SPOUSAL_OUTLAND_DOCUMENTS,
      tasks: SPOUSAL_TASKS,
      questionnaire: SPOUSAL_QUESTIONNAIRE,
    };
    // Legacy generic key uses the inland checklist for any old callers.
    BLUEPRINTS["Spousal Sponsorship"].documents = SPOUSAL_INLAND_DOCUMENTS;

export const populateSection = (
  blueprintSection: FormSectionBlueprint,
): FormSection => {
  // Helper function to resolve a single question (and its sub-questions if it's a repeater)
  const resolveField = (key: string): FormField => {
    const questionDef = QUESTIONS_REGISTRY[key];

    if (!questionDef) {
      console.error(`Warning: Question key "${key}" not found in registry.`);
      return { id: key, label: "Unknown", type: "text", answer: null };
    }

    const baseField: FormField = {
      ...questionDef,
      answer: questionDef.type === "repeater" ? [] : null, // Repeaters start as empty arrays
    };

    // If it's a repeater, recursively resolve its subQuestions
    if (questionDef.type === "repeater" && questionDef.subQuestionKeys) {
      baseField.subFields = questionDef.subQuestionKeys.map(resolveField);
    }

    return baseField;
  };

  return {
    id: blueprintSection.id,
    title: blueprintSection.title,
    is_active: blueprintSection.is_active,
    fields: blueprintSection.questionKeys.map(resolveField),
  };
};
