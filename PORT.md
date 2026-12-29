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
- [ ] Add `hist_city` (`text`, label `City`) and `hist_status`
      (`select`, label `Status (Student / Worker / Citizen)`,
      options `Student`, `Worker`, `Citizen`).
- [ ] Add `hist_city` and `hist_status` to
      `personal_history_10_years_repeater.subQuestionKeys` (order:
      `hist_from`, `hist_to`, `hist_occupation`, `hist_city`, `hist_status`,
      `hist_institution`, `hist_address`).
- [ ] Change `addr_from` / `addr_to` labels to `From (MM/YYYY)` / `To (MM/YYYY)`
      (validation accepts MM/YYYY or DD/MM/YYYY).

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
      - `hist_from`, `hist_to`: `^(19|20)\d{2}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$` (YYYY-MM or YYYY-MM-DD; labels `From/To (YYYY-MM, day optional)`)
      - `travel_from`, `travel_to`: `^(19|20)\d{2}-(0[1-9]|1[0-2])$` (YYYY-MM)
      - `addr_from`, `addr_to`: MM/YYYY or DD/MM/YYYY pattern
      - `height`: 50–250; `proof_of_funds_amount`: >= 0; `lang_*` scores: 0–12;
        `sponsor_edu_elementary/highschool/college`: 0–25; `emp_income`: >= 0;
        `ceremony_guests`: 0–1000
      - `date_of_birth`, `marriage_date`, `recent_entry_date`, `date_attained_status`,
        `first_met_date`, `prev_spouse_dob`, `prev_marriage_date`, `prev_marriage_end`,
        `fam_dob`, `dep_dob`, `ceremony_date`, `passport_issue_date`,
        `lang_test_date`, `lang_test_result_date`: maxDate "today"
      - `passport_expiry_date`: minDate "today"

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
