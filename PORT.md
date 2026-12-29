# Prod port checklist (B → C)

Source of truth: B (`resume` repo). Target: C (`immigration mugwort branch`).

Changes below are verified as present in B and still missing or stale in C.
Work through them when we tackle the production sync at the end.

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
- [ ] Change `addr_from` / `addr_to` labels from `From (YYYY-MM)` / `To (YYYY-MM)`
      to `From (DD MM YY)` / `To (DD MM YY)`.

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
- [ ] Documents: update to the 17-item list from B:
      add Digital photo (50 mm x 70 mm), Proof of financial resource (Bank Portfolio),
      Pay slips/Notice of Assessment and T4s, Education Documents (Diploma and Degree
      Certificate), Official Transcripts for Education, Police Clearance RCMP and PCC,
      Proof of upfront medical exam, Proof of permanent residency for family member in
      Canada (optional), Proof of relationship for family member in Canada (optional);
      change `Job Letter` to `Job Letter / Experience Letters` with description
      "Experience letters from all jobs claimed (Indian and Canadian)."
- [ ] Caveat: existing prod EE client files keep their old sections (no family,
      history, background; still showing education/work). Decide whether to migrate
      existing `client_forms.sections` or leave existing files alone.
- [ ] Dev UI test after deploy: create a new Express Entry file and walk the whole
      intake form, confirming the new sections/repeaters/checklist appear.
