# Prod port checklist (B → C)

Source of truth: B (`resume` repo). Target: C (`immigration mugwort branch`).

Changes below are verified as present in B and still missing or stale in C.
Work through them when we tackle the production sync at the end.

**Before starting the port:** recheck for any new formatting/validation rules to add
(requested by user) — the rules in section 4 are "standard rules for now" and may
need updating before production sync.

## 1. Sync `questionsRegistry` definitions into C

File in B: `netlify/functions/questionsRegistry.ts`
File in C: `src/utils/immigration/questionsRegistry.js`

B already matches C for `marriage_type` (`select`: Love / Arranged / Both) and the
UCI validation message. C still has these older/regressed definitions:

- [ ] `height` — C has `type: "text"`; change to `type: "number"` (label stays `Height (in cm)`).
- [ ] `relationship_love_story` — C has `type: "text"`; change to `type: "textarea"`.
- [ ] `relationship_development` — C has `type: "text"`; change to `type: "textarea"`.
- [ ] `first_met_details` — C has label `Details (how arranged / who introduced you)` and `type: "text"`; change to label `Details of how you first met (who planned the meeting, what did you do on the day?)` and `type: "textarea"`.
- [ ] `first_contact_details` — C has label `Did you have contact before meeting in person? (Date/Who initiated)`; change to `Did you have contact before meeting in person? If so, who contacted first, and how (social media, phone, email, etc.)?`.
- [ ] `current_contact_methods` — C has label `How do you contact each other currently and how often?`; change to `How do you contact each other currently (social media, phone, whatsapp etc.) and how often?`.
- [ ] `communication_language` — C has label `Language in which you talk`; change to `Languages in which you talk`.

No component changes are needed: C's `ClientIntake.js` already renders `number`,
`textarea` and `select` inputs.

`blueprints.js` is functionally in sync with B (only comments/types differ).

## 2. Migration / rollout caveats

- [ ] Registry changes only apply to NEW client files. `create-file` copies the
      populated sections into `client_forms.sections` at file creation; existing
      prod files keep their old stored field definitions. Decide whether to also
      migrate existing `client_forms.sections` (rewrite `type`/`label` per question id).
- [ ] Check existing prod `client_forms` data for `marriage_type` answers outside
      `Love` / `Arranged` / `Both` (e.g. free text like "Love marriage"). Those
      answers will not match the new select options and need normalizing first.
- [ ] After syncing, diff the two registry files (ignoring TS syntax/comments) and
      create a test file of each type in prod to confirm inputs render correctly.

## 3. Express Entry form sync (B → C)

Files in B: `netlify/functions/questionsRegistry.ts`, `netlify/functions/blueprints.ts`
Files in C: `src/utils/immigration/questionsRegistry.js`, `src/utils/immigration/blueprints.js`

### Registry additions / edits (C)

- [ ] Add 4 boolean background questions with the exact B labels:
      `bg_medical_condition`, `bg_criminal_offence`, `bg_military_service`,
      `bg_political_organization`.
- [ ] Add `hist_city` (`text`, label `City`), `hist_country` (`text`, label `Country`)
      and `hist_status` (`select`, label `Status (Student / Worker / Citizen)`,
      options `Student`, `Worker`, `Citizen`).
- [ ] Add `hist_city`, `hist_country` and `hist_status` to
      `personal_history_10_years_repeater.subQuestionKeys` (order:
      `hist_from`, `hist_to`, `hist_occupation`, `hist_city`, `hist_country`,
      `hist_status`, `hist_institution`; `hist_address` removed from the repeater).
- [ ] Change `address_history_repeater.subQuestionKeys` to
      `["addr_from", "addr_to", "addr_street_number", "addr_street_name", "addr_city", "addr_state", "addr_country", "addr_postal_code"]`.
      New keys: `addr_street_number` (Street Number), `addr_street_name` (Street Name),
      `addr_city` (City), `addr_state` (State / Province), `addr_country` (Country),
      `addr_postal_code` (Postal Code).
- [ ] Change `addr_from` / `addr_to` labels to `From (YYYY-MM)` / `To (YYYY-MM)`
      (validation accepts YYYY-MM or YYYY-MM-DD).

### Express Entry blueprint (C `blueprints.js`)

- [ ] Add `height` and `eye_color` to `ee_personal_info.questionKeys`.
- [ ] Remove default sections `ee_education_history` and `ee_work_history`
      (covered by the 10-year personal history). Registry questions for them may
      stay in the registry, unused.
- [ ] Remove optional section `ee_canadian_relative` (Relatives in Canada).
      `ee_spousal_form` remains (optional/inactive).
- [ ] Add default sections:
      - `ee_family_info` — "Express Entry: Family Information" — `family_members_repeater`
      - `ee_personal_history` — "Express Entry: Past Ten Years History" — `personal_history_10_years_repeater`
      - `ee_travel_history` — "Express Entry: Trips Outside Country" — `travel_history_repeater`
      - `ee_address_history` — "Express Entry: Address History" — `address_history_repeater`
      - `ee_background` — "Express Entry: Background Declarations" — in order:
        `bg_tuberculosis`, `bg_medical_condition`, `bg_overstay_unauth_work`,
        `bg_refused_visa_denied_entry`, `bg_previously_applied_canada`,
        `bg_criminal_offence`, `bg_military_service`, `bg_political_organization`,
        `bg_ill_treatment`, `bg_explanation`
- [ ] Documents: update to the 16-item list from B (9 added, Government Issued ID
      removed):
      add Digital photo (50 mm x 70 mm), Proof of financial resource (Bank Portfolio),
      Pay slips/Notice of Assessment and T4s, Education Documents (Diploma and Degree
      Certificate), Official Transcripts for Education, Police Clearance RCMP and PCC,
      Proof of upfront medical exam, Proof of permanent residency for family member in
      Canada (optional), Proof of relationship for family member in Canada (optional);
      change `Job Letter` to `Job Letter / Experience Letters` with description
      "Experience letters from all jobs claimed (Indian and Canadian)";
      remove `Government Issued ID`.
- [ ] Caveat: existing prod EE client files keep their old sections (no family,
      history, background; still showing education/work and old docs). Decide whether
      to migrate existing `client_forms.sections` or leave existing files alone.
- [ ] Dev UI test after deploy: create a new Express Entry file and walk the whole
      intake form, confirming the new sections/repeaters/checklist appear.

## 4. Validation and input implementation sync (B → C)

These changes are for Express Entry + Spousal Sponsorship fields (B is canonical).

### Registry rules (C `questionsRegistry.js`)

- [ ] `QuestionDefinition.validation` shape in B now supports optional `min`, `max`,
      `minDate`, `maxDate` alongside `pattern`/`message` (C is plain JS, no interface
      change needed — just copy the `validation` objects).
- [ ] Type changes: `fam_marital` -> `select` (Single/Married/Common-law/Divorced/
      Widowed/Separated), `fam_email` -> `email`, `emp_income` -> `number`,
      `ceremony_guests` -> `number`.
- [ ] Add standard validations present in B:
      - `uci_number`: UCI pattern `^\d{8,10}$`
      - `emp_phone`: phone pattern (same as `phone_number`)
      - `fam_email`: email pattern
      - `hist_from`, `hist_to`, `addr_from`, `addr_to`, `travel_from`, `travel_to`, `edu_from`, `edu_to`: no regex `pattern` in B; validated dynamically via `dateFormat.ts` `parseFlexibleDate` (see below).
      - Flexible client formats accepted: YYYY-MM, optional day (YYYY-MM-DD), separators `- / . \` or spaces, month-first (MM/YYYY), day/month/full 3-part (defaults day-first), compact 6/8-digit forms (YYYYMM / YYYYMMDD); invalid calendar dates rejected.
      - `height`: 50–250; `proof_of_funds_amount`: >= 0; `lang_*` scores: 0–12;
        `sponsor_edu_elementary/highschool/college`: 0–25; `emp_income`: >= 0;
        `ceremony_guests`: 0–1000
      - `date_of_birth`, `marriage_date`, `recent_entry_date`, `date_attained_status`,
        `first_met_date`, `prev_spouse_dob`, `prev_marriage_date`, `prev_marriage_end`,
        `fam_dob`, `dep_dob`, `ceremony_date`, `passport_issue_date`,
        `lang_test_date`, `lang_test_result_date`: maxDate "today"
      - `passport_expiry_date`: minDate "today"

### Flexible date parsing and admin display (C)

- [ ] Copy B's new `src/pages/immigrationAccelerator/dateFormat.ts` to C alongside `ClientIntake.js`/`FileDetail.js` (or port the same helpers). Exports: `MONTH_YEAR_FIELDS`, `parseFlexibleDate`, `formatDateISO`, `formatDateForAdmin`.
- [ ] C `ClientIntake.js`: import it and route `validateField` for `MONTH_YEAR_FIELDS` through `parseFlexibleDate` instead of `RegExp`; omit the HTML `pattern` attribute for those fields.
- [ ] C `FileDetail.js`: wrap `CopyableAnswer` with `adminDisplayValue(field, answer)` so date-type and month-year fields display normalized: full date `YYYY-MM-DD` (IRCC / HTML date value format), month-year `YYYY-MM` (or `YYYY-MM-DD` if client supplied a day). Copy button copies the normalized value.
- [ ] Verification note: Chromium `<input type="date">` blocks native clipboard paste for all tested formats (8-digit, ISO, locale). IRCC forms expect `YYYY-MM-DD`; display that (not 8-digit) for copy/paste into text-based form fields.

### Components (C)

- [ ] Port B's ClientIntake validation logic to C `src/components/immigration/ClientIntake.js`:
      add `validateField` / `collectInvalidLabels` helpers, apply `pattern`/`min`/`max`/
      `minDate`/`maxDate` + `title` attrs, render inline `.field-error` messages (add CSS
      to `public/immigration.css`), add disabled placeholder option to selects
      (`Select an option` / `Select Yes or No`), and block save/autosave when any
      non-empty answer is invalid (manual save alerts; autosave logs and skips).
- [ ] Port repeater subfield rendering from B: C currently only renders text/date
      subfields; B now renders text, email, number, textarea, date, boolean (Yes/No
      select), select, with validation/errors.
- [ ] Port FileDetail `CopyableAnswer` fix from B: booleans display Yes/No (false is
      a real answer, not "Not answered"), null/empty/empty-array show "Not answered",
      arrays join with commas, and repeater arrays are guarded.
- [ ] Verify in dev UI after deploy: invalid UCI/passport/phone/email/month-year/dates/
      numeric bounds show inline errors; select fields show placeholder; repeater rows
      render select/email/number/boolean subfields correctly; admin review shows
      Yes/No for booleans.


## 5. Spousal Sponsorship doc parity (B → C)

Based on Sponsor's particulars + PA's particulars Word docs. Files in B:
`netlify/functions/questionsRegistry.ts`, `netlify/functions/blueprints.ts`.

### Registry additions (C `questionsRegistry.js`)

- [ ] Sponsor personal: `sponsor_first_name`, `sponsor_last_name`, `sponsor_dob` (date, max today), `sponsor_place_of_birth`, `sponsor_previously_married` (boolean).
- [ ] PA extras: `current_occupation`, `pa_previously_married` (boolean).
- [ ] PA education repeater: `edu_level` (select: Matriculation 10th / Senior Secondary / High School +2 / Bachelor / Master), `edu_from`/`edu_to` (YYYY-MM), `edu_school_name`, `edu_field_of_education`, `pa_education_repeater`.
- [ ] Structured visa refusal: `visa_rejection_country`, `visa_rejection_type`, `visa_rejection_date` (date, max today), `visa_rejection_reason` (textarea).
- [ ] Spousal background (exact PA-doc wording): `spousal_bg_convicted_canada`, `spousal_bg_refused_refugee_pr_visa`, `spousal_bg_refused_admission` (booleans).
- [ ] Sponsor dependents/sponsorship: `has_dependents`, `has_sponsored_others` (booleans), `sponsored_person_role` (select Sponsor/Co-sponsor), `sponsored_others_repeater` (dep_name, dep_dob, sponsored_person_role).
- [ ] Relationship extras: `first_saw_date`, `first_saw_details`, `introduced_by`, `first_contact_date`; `first_contact_details` label updated + type -> textarea.
- [ ] Meeting family & friends (12 fields): `sponsor_father_name`, `sponsor_father_meet_date`, `sponsor_mother_name`, `sponsor_mother_meet_date`, `pa_father_name`, `pa_father_meet_date`, `pa_mother_name`, `pa_mother_meet_date`, `sibling_name`, `sibling_meet_date`, `relative_friend_name`, `relative_friend_meet_date` (dates max today).
- [ ] `sponsor_edu_highest` type changed from number -> text.

### Spousal blueprint sections (C `blueprints.js`)

- [ ] `pa_personal_info`: add `date_of_birth`, `current_occupation`.
- [ ] Replace old `previous_marriages` with two sections: `pa_previous_marriages` (pa_previously_married + repeater) and `sponsor_previous_marriages` (sponsor_previously_married + repeater).
- [ ] Add `pa_education` section with `pa_education_repeater`.
- [ ] `pa_background`: replace single `visa_rejection_details` with 4 structured fields; replace generic refused-visa boolean with the 3 exact spousal background booleans (keep `has_visa_rejections`, `bg_overstay_unauth_work`).
- [ ] `sponsor_personal_info`: add sponsor first/last name, DOB, place of birth, `marriage_date`.
- [ ] `sponsor_education_dependents`: add `has_dependents` + existing repeater, `has_sponsored_others` + `sponsored_others_repeater`.
- [ ] `relationship_details`: add first_saw_date/details, introduced_by, first_contact_date; updated first_contact_details.
- [ ] Add `meeting_family_friends` section titled "Meeting Family & Friends (only those who have met the other)" with the 12 fields plus `extra_friends_relatives_repeater`.
- [ ] Add extra friends/relatives keys: `extra_friend_relation` (Whose friend/relative or relation), `extra_friend_name`, `extra_friend_met_date` (date max today), `extra_friend_met_other` (boolean: Have they met the other person?), `extra_friends_relatives_repeater`.
- [ ] Shared repeaters: `personal_history_10_years_repeater` now has City + Country and no Address; `address_history_repeater` now has structured address fields (see section 3). Applies to both Spousal and Express Entry.
- [ ] Caveat: existing prod Spousal files keep old sections; migrate or leave existing files.
- [ ] Formatting note: all month-year-only fields now use `YYYY-MM` (address and personal history also accept optional day as `YYYY-MM-DD`); travel docs say `YY-MM` but B normalizes to `YYYY-MM`.
- [ ] Dev UI test after deploy: create a new Spousal file, confirm all new sections/fields render and validate correctly.


## 6. Spousal document checklist + Inland/Outland choice (B → C)

Based on `Procedure Detail & Checklist_2026.pdf`.

- [ ] Add blueprint keys `"Spousal Sponsorship - Inland"` and `"Spousal Sponsorship - Outland"` that share the existing Spousal questionnaire/tasks and use the new document lists:
      - Inland: 27 docs (includes Applicant Proof of Status in Canada, Proof of joint ownership / rental agreement, Proof of Contact optional).
      - Outland: 26 docs (includes Proof of Sponsor Visits required, Proof of Contact required; omits Canada-only proof-of-status and joint-ownership docs).
      - Both include Sponsor status + income, applicant passport/birth certificate/ID, marriage certificate, police certificate, photos, relationship photos (20 in Word doc), financial support, letters of support, social media, travel/honeymoon, insurance, extra proofs, and 8 conditional items (previous marriage/children/dependents).
- [ ] Legacy `"Spousal Sponsorship"` blueprint documents now default to the Inland list.
- [ ] Add FileType values `"Spousal Sponsorship - Inland"` / `"Spousal Sponsorship - Outland"` in `types.ts` and replace the single Spousal option in `NewFileModal.tsx` with two options (default Inland).
- [ ] C port: update `types`/modal equivalent in Next container, and add the same two derived entries in `src/utils/immigration/blueprints.js` (documents only differ; share questionnaire/tasks).
- [ ] Dev UI test: New File modal shows both Spousal Inland and Spousal Outland; creating each generates the appropriate document checklist.


## 7. Spousal task workflow (B → C)

- [ ] Replace Spousal tasks in C `blueprints.js` (old: Sign IMM 1344, Sign IMM 0008) with, in order: Send Initial pendency, All documents verified, Online filled, PDF filled, Final review, Ready for submission. Applies to legacy `Spousal Sponsorship`, `Spousal Sponsorship - Inland`, and `Spousal Sponsorship - Outland` (they share `SPOUSAL_TASKS` in B).


## 8. Pending documents textbox (B → C)

- [ ] C `DocumentChecklist.js`: derive `pendingDocs` from `docs.filter(!is_completed)` and render a read-only textarea `#pending-documents-text` (class `pending-docs-text`) below the add-custom row with value:
      `The following documents are still pending - ` newline then numbered list
      `1. Optional - <label>: <description>` (optional prefix only for optional docs; fallback `Please provide this document.` when description missing); if none pending, `None`.
- [ ] Add `.pending-docs-section`, `.pending-docs-label`, `.pending-docs-text` styles to public/immigration.css.
- [ ] B fixed `handleRemoveDocument` state bug in DocumentChecklist (`setDocs(updatedDocuments)` instead of spreading array into object); C already had this fix.
- [ ] C `blueprints.js`: add descriptions to every document lacking one (B now has descriptions for all documents across PGWP, Study Permit, Visitor Visa, Super Visa, Spousal, Inland, Outland, Express Entry).
- [ ] Documents table has NO description column: do NOT insert description in `create-file` (B reverted that). Instead add new helper `documentDescriptions.ts` (`attachDocumentDescriptions(docs, fileType)`) and use it in `get-file-detail.js` and `get-public-form.js` to enrich docs with the blueprint short explanation by label; unknown/custom docs fall back to `Please provide this document.` in the pending message.


## 9. Conditional fields, documents, and conditional required rules (B → C)

- [ ] Copy B's new `src/pages/immigrationAccelerator/formRules.ts` to C. Exports: `getAnswers`, `isAnswerPresent`, `isFieldVisible`, `isFieldRequired`, `isSubFieldRequired`, `isDocumentVisible`, `collectChronologyIssues`, `collectCrossFieldIssues`, `normalizeDateAnswers`.
- [ ] B conditionals:
      - `previous_marriages_repeater` hidden unless matching `pa_previously_married` / `sponsor_previously_married` is true; required (at least one entry, all subfields required) when true.
      - `dependents_repeater` hidden/required by `has_dependents`; `sponsored_others_repeater` by `has_sponsored_others`.
      - Visa refusal detail fields (`visa_rejection_country`, `_type`, `_date`, `_reason`, `visa_rejection_details`) hidden/required when `has_visa_rejections` true.
      - `bg_explanation` hidden/required when any EE background boolean is true.
      - Conditional documents: Divorce Certificate / Death Certificate - Previous Spouse visible only if PA or Sponsor previously married; IMM 5604, non-accompanying parent ID, custody/court docs, death certificate other parent, dependency proof, adoption papers visible only if `has_dependents` or `has_sponsored_others` true.
- [ ] C `ClientIntake.js` + `FileDetail.js` + `DocumentChecklist.js` + `ClientDocumentChecklist.js`: filter fields/sections/docs with `isFieldVisible` / `isDocumentVisible`, pass form `sections` into both checklist components, and show required markers.
- [ ] Note: Sponsor education/employment sections have no applicability condition in the current forms (they are always applicable to spousal sponsorship); only dependent/previous-marriage repeaters within them are conditional.

## 10. Chronology, cross-field date validation, and canonical date storage (B → C)

- [ ] `collectChronologyIssues` checks per-entry From <= To, gaps/overlaps in continuous repeaters (personal history, address history, sponsor employment, education, travel), and previous spouse DOB <= marriage date.
- [ ] `collectCrossFieldIssues` checks marriage_date >= PA DOB and >= Sponsor DOB, passport expiry >= issue date, language test result >= test date.
- [ ] ClientIntake `collectIssues` includes validation/required + chronology + cross-field issues; save and autosave are blocked while issues exist.
- [ ] `normalizeDateAnswers` converts date/month-year answers (including repeater subfields) to canonical `YYYY-MM-DD` / `YYYY-MM` before `update-public-form`; flexible client input still accepted.
- [ ] C: port `formRules.ts` logic; use in ClientIntake and admin components; normalize before update-public-form.

## 11. Reliability, visible errors, archive, and audit trail (B → C)

- [ ] `create-file.ts`: validates name/blueprint before insert, checks every parallel insert result, rolls back `tasks`/`documents`/`client_forms`/`files` on partial failure, and returns a detailed error message in JSON.
- [ ] `get-file-detail.ts`: checks every query result; returns 400 for missing id, 404 for missing file, 500 with detailed part errors for tasks/documents/client_forms failures.
- [ ] UI errors surfaced: NewFileModal shows create-file error message; FileDetail shows load error with Retry; Accelerator dashboard shows fetch error with Retry; DocumentChecklist/ClientDocumentChecklist check response.ok and alert/rollback on failed fetch; status/task/section updates check response.ok.
- [ ] Archive: `FileStatus` adds `Archived`; FileDetail status selector includes Archived; dashboard hides archived files by default with a "Show archived" checkbox.
- [ ] Not implemented in code (needs DB migration): persistent audit trail table for status changes and checklist edits. `files.last_edited` is still updated on status changes only. Repo has no Supabase service access to create a table.

## 12. Client intake UX (progress, navigation, save state, error summary, mobile) (B → C)

- [ ] Progress panel (`X of Y fields answered`, progress bar), section anchor nav, save status (`Saving...`, `Unsaved changes`, `Last saved at HH:MM:SS`, `Save failed`), and `Not saved yet` state.
- [ ] Error summary at top with links to each offending field (`#field-<sectionId>-<fieldId>`), including required/date/chronology/cross-field/conditional issues.
- [ ] Save button/footer status, visible save error banner; autosave respects validation and only clears dirty on successful save.
- [ ] CSS additions in `immigration.css` plus mobile layout pass under 700px for status panel, nav, repeaters, checklist labels, pending message, footer.


## 13. Spousal XFA PDF form filling (IMM 1344 + IMM 5532) (B → C)

- [ ] Add static templates `public/forms/spousal/imm1344e-09-2024.pdf` and `imm5532e-02-2021.pdf` to C `public/` (copy from B `public/forms/spousal/`). These are decrypted copies of official IRCC XFA forms; do not regenerate/modify them.
- [ ] Port B's `src/pages/immigrationAccelerator/pdfForms/` folder to C (e.g. `src/components/immigration/pdfForms/` or `src/utils/immigration/pdfForms/`):
      `answerContext.ts`, `xfaFiller.ts`, `types.ts`, `manifest.ts`, `index.ts`, `README.md`, `mappings/imm1344.ts`, `mappings/imm5532.ts`.
- [ ] C has `pdf-lib`? Check package.json; add `pdf-lib` if missing. The filler edits the XFA `datasets` XML packet directly (never call `pdfDoc.getForm()`).
- [ ] Port B's `SpousalPdfForms.tsx` panel into C's `FileDetail.js`: render for spousal file types (`getSpousalPdfForms(fileType)`), pass saved `clientForm.sections` and `file.name`, download generated PDF client-side via Blob (no third-party upload). Add `.pdf-forms-*` styles from B `immigration.css` to C `public/immigration.css`.
- [ ] Keep B's `manifest.ts` version pinning + template SHA-256 check + missing-path error; update README with C path notes if needed.
- [ ] Manual check in C: spousal file with saved answers -> Download filled IMM 1344 / IMM 5532 -> open in Adobe Reader, verify values, signatures still work.
- [ ] Later expansions: IMM 5476 / IMM 5604 / IMM 5409 mappings, Express Entry PDFs, browser-extension/web-form filling.


## 14. Structured sponsor address + IMM 1344 address formatting (B → C)

- [x] Add registry questions for structured sponsor address: `sponsor_address_po_box`, `sponsor_address_apt_unit`, `sponsor_address_street_number`, `sponsor_address_street_name`, `sponsor_address_city`, `sponsor_address_province_state`, `sponsor_address_postal_code`, `sponsor_address_country` (keep legacy `current_address` for PA contact and old stored files). Ported to C in c76a986.
- [x] Replace Spousal `sponsor_personal_info` questionKeys `current_address` with the 8 structured sponsor address keys (legacy/Inland/Outland share this section). Ported to C in c76a986.
- [ ] Update C `mappings/imm1344.ts` (when PDF forms are ported) to map structured sponsor fields into both mailing (`q1/AddressRow1..2`) and residential (`q2/ResidentialAddressRow1..2`) blocks, set `SameAsMailingIndicator=Y`, map `Canada` → country code `511` and Canadian province abbreviations/names → LOV codes (ON `06`, etc.), and retain legacy `current_address` → street fallback.
- [ ] C mapping remains pending with the PDF port; existing prod files retain old stored `current_address` and use the legacy fallback.


## 15. Repeater subfield input fallback (B → C)

- [x] B `ClientIntake.tsx`: if a stored repeater subfield has a missing/unrecognized `type`, infer `ceremony_guests` → `number`, `extra_friend_met_other` → `boolean`, otherwise fall back to a text input instead of rendering no control.
- [x] Ported to C `src/components/immigration/ClientIntake.js` in b5061bb.


## 16. Vercel Node runtime pin (C production deployment)

- [x] Add `"engines": { "node": "24.x" }` to C `package.json` (e73df98) so Vercel overrides the deprecated Node 20 project setting. Vercel supports 22/24/26; Next 12.1.6 builds cleanly on Node 24 but fails on Node 26 in bundled jsonwebtoken.
- [ ] Merge the two commits after PR #5 (b5061bb fallback inputs + e73df98 Node pin) into gurkiratz/6ix-city-immigration main; PR #5 merged only through c76a986.

