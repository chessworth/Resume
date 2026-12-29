# Change test log

Track every change made in B and whether it has been verified.
"Local check" = compiled / exercised with local tooling. "Dev UI test" = verified
end-to-end by creating a file or filling a form through the deployed resumeg dev site.

At the end of the day: create a new client file in the resumeg online dev
interface (covering Spousal Sponsorship, Express Entry, and a repeatable
questionnaire section) and tick off the Dev UI column for every open item.

| # | Change | File | Local check | Dev UI test | Notes |
|---|--------|------|-------------|-------------|-------|
| 1 | `marriage_type` changed from free-text to `select` with options Love / Arranged / Both | `netlify/functions/questionsRegistry.ts` | Done — esbuild-compiled and `populateSection("Spousal Sponsorship")` returns type `select` with the 3 options | TODO | Existing files keep old definitions until recreated/migrated. Needs a new Spousal Sponsorship file + intake form check that "Wedding & Ceremonies" shows the dropdown. |
| 2 | UCI validation message updated to match 8–10 digit regex (`e.g., 11112222 or 1111222233`) | `netlify/functions/questionsRegistry.ts` | Done — compiled and inspected `QUESTIONS_REGISTRY.uci.validation.message` | TODO | Needs invalid-UCI submit on a new file's intake form to confirm the message text appears. |
| 3 | EE Personal Information now includes Height and Eye Color | `netlify/functions/blueprints.ts` | Done — populated EE sections include `height` (number) and `eye_color` (text) in `ee_personal_info` | TODO | |
| 4 | EE gets new "Family Information" section with `family_members_repeater` (Name, Marital Status, Address, DOB, POB, relationship, occupation, email) | `netlify/functions/blueprints.ts` | Done — `ee_family_info` present with `family_members_repeater` | TODO | |
| 5 | Personal history repeater gains City (`hist_city`, text) and Status (`hist_status`, select Student/Worker/Citizen); added to EE | `netlify/functions/questionsRegistry.ts`, `netlify/functions/blueprints.ts` | Done — EE `ee_personal_history` repeater subfields are hist_from, hist_to, hist_occupation, hist_city, hist_status, hist_institution, hist_address | TODO | Also affects Spousal blueprint since it shares this repeater. |
| 6 | EE gets new "Past Ten Years History", "Trips Outside Country", and "Address History" sections; address From/To labels are `From (MM/YYYY)` / `To (MM/YYYY)` (DD/MM/YYYY accepted by validation) | `netlify/functions/blueprints.ts`, `netlify/functions/questionsRegistry.ts` | Done — sections present; address subfield labels verified; MM/YYYY & DD/MM/YYYY regex tested | TODO | Address labels/validation are shared by Spousal blueprint too. |
| 7 | EE gets new "Background Declarations" section with all 9 yes/no questions + explanation; added 4 new boolean registry questions: `bg_medical_condition`, `bg_criminal_offence`, `bg_military_service`, `bg_political_organization` | `netlify/functions/questionsRegistry.ts`, `netlify/functions/blueprints.ts` | Done — `ee_background` has 10 fields (9 boolean + `bg_explanation`), all keys resolve | TODO | |
| 8 | Removed overlapping EE sections: Education History (`ee_education_history`) and Work History (`ee_work_history`) | `netlify/functions/blueprints.ts` | Done — not in EE defaultSections; registry questions retained unused | TODO | Existing files keep their stored sections. |
| 9 | Removed "Relatives in Canada" (`ee_canadian_relative`) from EE | `netlify/functions/blueprints.ts` | Done — EE optionalSections only contains `ee_spousal_form` | TODO | |
| 10 | EE document checklist now 16 items: added 9 docs (Digital photo, Proof of financial resource, Pay slips/NOA/T4s, Education Documents, Official Transcripts, Police Clearance, Upfront medical, PR proof, Relationship proof), renamed Job Letter to "Job Letter / Experience Letters", removed Government Issued ID | `netlify/functions/blueprints.ts` | Done — 16 docs verified; Government Issued ID absent | TODO | |
| 11 | Validation system extended: `QuestionValidation` supports `min`, `max`, `minDate`, `maxDate` alongside `pattern`/`message`; ClientIntake applies validation attrs, inline `.field-error` messages, select placeholders, and blocks save/autosave when a non-empty answer is invalid | `questionsRegistry.ts`, `types.ts`, `ClientIntake.tsx`, `immigration.css` | Done — tsc clean; `validateField` unit checks 24/24 passed (UCI, passport, phone, email, height, month/address formats, dates, funds, scores); save-guard helper detects invalid values | TODO | Existing files keep old stored validation objects until recreated/migrated. |
| 12 | EE + Spousal registry audit: type fixes (`fam_marital` select, `fam_email` email, `emp_income` number, `ceremony_guests` number) and standard validations added to 30+ fields (UCI, phone, email, YYYY-MM, MM/YYYY, numeric bounds, no-future dates, passport expiry min today) | `netlify/functions/questionsRegistry.ts` | Done — esbuild compile; rules inspected via `validateField` test run | TODO | Standard rules only — user asked to recheck for new formatting before prod port. |
| 13 | Repeater subfields now render/validate all field types (text, email, number, textarea, date, boolean Yes/No, select) instead of text/date only | `ClientIntake.tsx` | Done — tsc clean; family subfield types verified (fam_marital select, fam_email email) | TODO | |
| 14 | Admin FileDetail answer display fix: booleans show Yes/No (false is not "Not answered"), empty arrays show "Not answered", arrays join with commas, repeater arrays guarded | `FileDetail.tsx` | Done — tsc clean | TODO | |

| 15 | Personal history From/To now accept optional day: labels `From/To (YYYY-MM, day optional)`, validation accepts YYYY-MM or YYYY-MM-DD | `netlify/functions/questionsRegistry.ts` | Done — esbuild compile; regex tested with month-only and full-date values | TODO | Shared `hist_from`/`hist_to` also used by Sponsor Employment History in Spousal. |

## Pending port items (not code changes yet)

See `PORT.md` — remaining B → C sync items are tracked there and are not
started, so they have no test entries yet.

## Test harness notes

- Local dev loop that works today: Vite (repo B) + `/.netlify/functions` proxy to
  `resumeg.netlify.app`; browser loads the dashboard and `get-files` returns data.
  Local Vite does not execute local Netlify functions, so function changes are
  validated with esbuild + Node checks until deployed to resumeg.
- Browser automation in WSL requires the Chromium wrapper
  (`browser.executable_path=/home/mugth/.local/bin/hermes-chromium`).
