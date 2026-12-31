# Change test log

Track every change made in B and whether it has been verified.
"Local check" = compiled / exercised with local tooling. "Dev UI test" = verified
end-to-end by creating a file or filling a form through the deployed resumeg dev site.

At the end of the day: create a new client file in the resumeg online dev
interface (covering Spousal Sponsorship, Express Entry, and a repeatable
questionnaire section) and tick off the Dev UI column for every open item.

| # | Change | File | Local check | Dev UI test | Notes |
|---|--------|------|-------------|-------------|-------|
| 1 | `marriage_type` changed from free-text to `select` with options Love / Arranged / Both | `netlify/functions/questionsRegistry.ts` | Done — esbuild-compiled and `populateSection("Spousal Sponsorship")` returns type `select` with the 3 options | Done | Existing files keep old definitions until recreated/migrated. Needs a new Spousal Sponsorship file + intake form check that "Wedding & Ceremonies" shows the dropdown. |
| 2 | UCI validation message updated to match 8–10 digit regex (`e.g., 11112222 or 1111222233`) | `netlify/functions/questionsRegistry.ts` | Done — compiled and inspected `QUESTIONS_REGISTRY.uci.validation.message` | Done | Needs invalid-UCI submit on a new file's intake form to confirm the message text appears. |
| 3 | EE Personal Information now includes Height and Eye Color | `netlify/functions/blueprints.ts` | Done — populated EE sections include `height` (number) and `eye_color` (text) in `ee_personal_info` | Done | |
| 4 | EE gets new "Family Information" section with `family_members_repeater` (Name, Marital Status, Address, DOB, POB, relationship, occupation, email) | `netlify/functions/blueprints.ts` | Done — `ee_family_info` present with `family_members_repeater` | Done | |
| 5 | Personal history repeater gains City (`hist_city`, text), Country (`hist_country`, text) and Status (`hist_status`, select Student/Worker/Citizen); Address removed; added to EE | `netlify/functions/questionsRegistry.ts`, `netlify/functions/blueprints.ts` | Done — EE `ee_personal_history` repeater subfields are hist_from, hist_to, hist_occupation, hist_city, hist_country, hist_status, hist_institution | Done | Shared with Spousal blueprint; address removed from personal history. |
| 6 | EE gets new "Past Ten Years History", "Trips Outside Country", and "Address History" sections; address From/To labels are `From (YYYY-MM)` / `To (YYYY-MM)` (optional day YYYY-MM-DD accepted); address history now has Street Number, Street Name, City, State/Province, Country, Postal Code | `netlify/functions/blueprints.ts`, `netlify/functions/questionsRegistry.ts` | Done — sections present; address subfield labels verified; YYYY-MM / YYYY-MM-DD regex tested | Done | Shared with Spousal blueprint too. |
| 7 | EE gets new "Background Declarations" section with all 9 yes/no questions + explanation; added 4 new boolean registry questions: `bg_medical_condition`, `bg_criminal_offence`, `bg_military_service`, `bg_political_organization` | `netlify/functions/questionsRegistry.ts`, `netlify/functions/blueprints.ts` | Done — `ee_background` has 10 fields (9 boolean + `bg_explanation`), all keys resolve | Done | |
| 8 | Removed overlapping EE sections: Education History (`ee_education_history`) and Work History (`ee_work_history`) | `netlify/functions/blueprints.ts` | Done — not in EE defaultSections; registry questions retained unused | Done | Existing files keep their stored sections. |
| 9 | Removed "Relatives in Canada" (`ee_canadian_relative`) from EE | `netlify/functions/blueprints.ts` | Done — EE optionalSections only contains `ee_spousal_form` | Done | |
| 10 | EE document checklist now 16 items: added 9 docs (Digital photo, Proof of financial resource, Pay slips/NOA/T4s, Education Documents, Official Transcripts, Police Clearance, Upfront medical, PR proof, Relationship proof), renamed Job Letter to "Job Letter / Experience Letters", removed Government Issued ID | `netlify/functions/blueprints.ts` | Done — 16 docs verified; Government Issued ID absent | Done | |
| 11 | Validation system extended: `QuestionValidation` supports `min`, `max`, `minDate`, `maxDate` alongside `pattern`/`message`; ClientIntake applies validation attrs, inline `.field-error` messages, select placeholders, and blocks save/autosave when a non-empty answer is invalid | `questionsRegistry.ts`, `types.ts`, `ClientIntake.tsx`, `immigration.css` | Done — tsc clean; `validateField` unit checks 24/24 passed (UCI, passport, phone, email, height, month/address formats, dates, funds, scores); save-guard helper detects invalid values | Done | Existing files keep old stored validation objects until recreated/migrated. |
| 12 | EE + Spousal registry audit: type fixes (`fam_marital` select, `fam_email` email, `emp_income` number, `ceremony_guests` number) and standard validations added to 30+ fields (UCI, phone, email, YYYY-MM, numeric bounds, no-future dates, passport expiry min today) | `netlify/functions/questionsRegistry.ts` | Done — esbuild compile; rules inspected via `validateField` test run | Done | Standard rules only — user asked to recheck for new formatting before prod port. |
| 13 | Repeater subfields now render/validate all field types (text, email, number, textarea, date, boolean Yes/No, select) instead of text/date only | `ClientIntake.tsx` | Done — tsc clean; family subfield types verified (fam_marital select, fam_email email) | Done | |
| 14 | Admin FileDetail answer display fix: booleans show Yes/No (false is not "Not answered"), empty arrays show "Not answered", arrays join with commas, repeater arrays guarded | `FileDetail.tsx` | Done — tsc clean | Done | |

| 15 | Personal history From/To now accept optional day: labels `From/To (YYYY-MM, day optional)`, validation accepts YYYY-MM or YYYY-MM-DD | `netlify/functions/questionsRegistry.ts` | Done — esbuild compile; regex tested with month-only and full-date values | Done | Shared `hist_from`/`hist_to` also used by Sponsor Employment History in Spousal. |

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


| 16 | Spousal: added sponsor Given Name, Family Name, DOB, Place of Birth and current marriage date to Sponsor Personal Info | `questionsRegistry.ts`, `blueprints.ts` | Done — esbuild compile; all spousal keys resolve | Done | |
| 17 | Spousal: split Previous Marriages into PA and Sponsor sections, added `pa_previously_married` / `sponsor_previously_married` booleans | `questionsRegistry.ts`, `blueprints.ts` | Done — esbuild compile; 14 sections verified | Done | |
| 18 | Spousal: PA Personal Info adds Date of Birth + Current occupation | `questionsRegistry.ts`, `blueprints.ts` | Done — esbuild compile; populated section verified | Done | |
| 19 | Spousal: added PA Education section/repeater (Matriculation 10th, Sr Secondary +2, Bachelor, Master; From/To YYYY-MM, School, Field) | `questionsRegistry.ts`, `blueprints.ts` | Done — esbuild compile; repeater subfields verified | Done | |
| 20 | Spousal: visa refusal details split into country/type/date/reason; added 3 doc-exact PA background questions (conviction in Canada, refused refugee/PR/visitor visa, refused admission/ordered leave) | `questionsRegistry.ts`, `blueprints.ts` | Done — esbuild compile; section verified | Done | `visa_rejection_details` / `bg_refused_visa_denied_entry` remain in registry but removed from spousal section. |
| 21 | Spousal: Sponsor education/dependents section adds dependents/Sponsored-others booleans, structured sponsored-others repeater (name, DOB, Sponsor/Co-sponsor), and highest education type text | `questionsRegistry.ts`, `blueprints.ts` | Done — esbuild compile; section verified | Done | |
| 22 | Spousal: relationship section adds first-saw date/details, introducer details, first-contact date; first_contact_details becomes textarea with updated label | `questionsRegistry.ts`, `blueprints.ts` | Done — esbuild compile; section verified | Done | |
| 23 | Spousal: added Meeting Family & Friends section (titled "Meeting Family & Friends (only those who have met the other)") with 12 name/date fields + Additional Friends & Relatives repeater (whose friend/relative textbox, Name, Date first met, "Have they met the other person?" boolean) | `questionsRegistry.ts`, `blueprints.ts` | Done — esbuild compile; 12 fields + repeater verified | Done | |

| 24 | Personal history: removed Address, added Country; address history: replaced single Address with Street Number, Street Name, City, State/Province, Country, Postal Code | `netlify/functions/questionsRegistry.ts` | Done — esbuild compile; personal/address repeater subfields verified | Done | Shared repeaters affect both EE and Spousal. |
| 25 | All month-year-only fields unified to `YYYY-MM`: address From/To labels changed from MM/YYYY to YYYY-MM; address validation accepts YYYY-MM or YYYY-MM-DD (optional day); travel/education/employment already YYYY-MM | `netlify/functions/questionsRegistry.ts` | Done — esbuild compile; regex tested | Done | Personal history keeps optional day label `(YYYY-MM, day optional)`. |

| 26 | Flexible date parsing for all month-year fields (`hist_*`, `addr_*`, `travel_*`, `edu_*`): accepts optional day, separators `- / . \` and spaces, month-first and compact forms; month-year fields validate via `parseFlexibleDate` instead of regex | `dateFormat.ts`, `questionsRegistry.ts`, `ClientIntake.tsx` | Done — tsc clean; parser tests cover backslash/space/dot/slash/day-first/month-first/compact/invalid dates | Done | Admin uses normalizer; see row 27. |
| 27 | Admin display normalizes dates for copy/paste: full dates -> `YYYY-MM-DD` (IRCC / HTML date value), month-year -> `YYYY-MM` (or `YYYY-MM-DD` when day supplied); copy button copies normalized value | `dateFormat.ts`, `FileDetail.tsx` | Done — tsc clean; formatDateForAdmin output verified | Done | Chromium native date input blocks paste; IRCC expects YYYY-MM-DD. |

| 28 | Verified native Chromium `<input type="date">` clipboard paste behavior (8-digit, ISO, locale, backslash-date strings) — paste is blocked; IRCC forms expect YYYY-MM-DD, so admin copies ISO (`YYYY-MM-DD` full date / `YYYY-MM` month-year) | (verification only; no code) | Done — tested in Chromium 158 via CDP clipboard/keystroke; web search confirms Chrome date input blocks paste | N/A | Do not use 8-digit format; use YYYY-MM-DD. |

| 29 | Spousal document checklist updated from Procedure Detail & Checklist_2026 PDF for both Inland (27 docs) and Outland (26 docs): all PDF items incl. sponsor status/income, relationship photos, proof of contact/financial support/letters/social media, conditional divorce/death/IMM5604/custody/adoption docs; Inland contact optional + joint-ownership/status docs; Outland contact required + sponsor visits | `blueprints.ts` | Done — tsc/esbuild compile; doc counts and condition variants verified | Done | Legacy `Spousal Sponsorship` key now uses Inland list. |
| 30 | Inland/Outland selectable: FileType union adds Spousal Sponsorship - Inland / - Outland; New File modal replaces single Spousal option with both (default Inland) | `types.ts`, `NewFileModal.tsx` | Done — tsc clean; modal compiles | Done | Existing legacy files unaffected. |
| 31 | Spousal tasks replaced with: Send Initial pendency, All documents verified, Online filled, PDF filled, Final review, Ready for submission (old Sign IMM 1344 / Sign IMM 0008 removed) | `netlify/functions/blueprints.ts` | Done — esbuild compile | Done — all 6 clicked through TaskRunner UI after task-status fix (962a7f1) | Shared by legacy, Inland, and Outland Spousal blueprints. |

| 32 | Admin DocumentChecklist adds auto-generated pending documents textbox: "The following documents are still pending - " + numbered list of unchecked docs, "Optional - " prefix for optional docs, label + short description; updates on checkbox changes; fallback description when absent; fixed remove-document state bug | `DocumentChecklist.tsx`, `immigration.css` | Done — tsc clean | Done | Copy-paste ready pendency message. |
| 33 | Added short descriptions to every blueprint document that lacked one (PGWP, Study Permit, Visitor Visa, Super Visa, Spousal legacy/Inland/Outland) so pending list always has explanations | `netlify/functions/blueprints.ts` | Done — esbuild compile; verified 0 documents missing description across all blueprint types | Done | |
| 34 | Document descriptions attached at read time: new `documentDescriptions.ts` helper enriches docs in `get-file-detail.ts` and `get-public-form.ts` from blueprint labels; reverted create-file description insertion because documents table has no description column | `documentDescriptions.ts`, `get-file-detail.ts`, `get-public-form.ts`, `create-file.ts` | Done — esbuild compile; helper tested locally | Done | Existing stored docs and custom docs without descriptions get fallback text. |

| 35 | Conditional fields/docs + required rules: previous marriage/dependent/sponsored repeaters hidden & required based on booleans; visa refusal details hidden & required when has_visa_rejections yes; bg_explanation hidden & required when any EE bg yes; conditional divorce/death/dependent docs hidden based on answers; all subfields required when conditional repeater is active | `formRules.ts`, `ClientIntake.tsx`, `ClientDocumentChecklist.tsx`, `FileDetail.tsx`, `DocumentChecklist.tsx` | Done — tsc clean; local formRules tests all passed | Done | |
| 36 | Chronology & cross-field date validation + normalization: From<=To, gaps/overlaps in history/address/employment/education/travel repeaters, prev spouse DOB <= marriage date; marriage >= PA/Sponsor DOB, passport/test date ordering; normalize dates to ISO on save | `formRules.ts`, `ClientIntake.tsx` | Done — tsc clean; local tests cover gap/overlap/contiguous/from>to/marriage<DOB/normalize | Done | |
| 37 | Reliability + archive: create-file validates/checks inserts and rolls back with detailed errors; get-file-detail returns 400/404/500 with part errors; UI shows errors in NewFileModal/FileDetail/Accelerator/checklists with retries/alerts; `Archived` status + dashboard Show archived toggle | `create-file.ts`, `get-file-detail.ts`, `NewFileModal.tsx`, `FileDetail.tsx`, `Accelerator.tsx`, `DocumentChecklist.tsx`, `ClientDocumentChecklist.tsx`, `types.ts` | Done — tsc + function esbuild clean | Done | Audit trail requires DB table migration. |
| 38 | Client intake UX: progress bar + answered count, section anchor nav, saved/unsaved status, top error summary with field links, save error banner, responsive mobile styles | `ClientIntake.tsx`, `immigration.css` | Done — tsc clean | Done | |
| 39 | Fix inline chronology error display under repeaters (Issue.inline flag; avoids excluding labels containing parentheses) | `formRules.ts`, `ClientIntake.tsx` | Done — tsc clean; local tests all passed | Done — deployed retest | |
| 40 | Fix TaskRunner Mark Complete passing false status (now passes true) and FileDetail keep completed task in parent state; task completion now persists | `TaskRunner.tsx`, `FileDetail.tsx` | Done — tsc/esbuild clean | Done — 6/6 Spousal tasks persisted in DB (SP7) | Also ported to C side branch (d8d1715). |


|| 41 | Spousal PDF form filling (IMM 1344 + IMM 5532) client-side: XFA datasets XML filler (pdf-lib), section-aware answer adapter, versioned manifest with template SHA-256 verification + missing-path errors, declarative mappings for both forms, admin panel with per-form Download filled PDF buttons | `src/pages/immigrationAccelerator/pdfForms/*`, `SpousalPdfForms.tsx`, `FileDetail.tsx`, `immigration.css`, `public/forms/spousal/*` | Done — tsc clean; vite build clean; Node fill test 45 assignments IMM 1344 + 86 IMM 5532 with 0 missing paths; PureField flatten + pypdf text check confirms values render on correct pages | Done — deployed: panel rendered, both form downloads succeeded; IMM 1344 45 fields, IMM 5532 8 fields; downloaded IMM 1344 flattened and address verified | Templates pinned by version + hash; README documents update procedure. |



|| 42 | Sponsor address changed to structured categories (P.O. box, apt/unit, street number, street name, city/town, province/state, postal code, country) in Spousal intake; IMM 1344 mapping now fills both mailing and residential address blocks with IRCC country/province LOV codes and legacy `current_address` fallback | `questionsRegistry.ts`, `blueprints.ts`, `pdfForms/mappings/imm1344.ts`, `pdfForms/README.md` | Done — tsc clean; `sponsor_personal_info` has 8 structured fields and no `current_address`; IMM 1344 fill test 59 assignments, 0 missing paths; PureField flatten confirms PO Box/Unit/Street/City/Country/ON/Postal in both mailing and residential blocks | Done — deployed: intake shows all 8 structured labels; downloaded IMM 1344 shows PO Box 42 / Unit 5 / 123 / Main St / Brampton / Canada / ON / L6X 1A1 in mailing + residential blocks | Sponsor address structured; PA `current_address` unchanged. Ported to C (registry + blueprints) in c76a986; C IMM 1344 mapping pending with PDF port. |


|| 43 | Repeater subfield input fallback: stored subfields with missing/invalid `type` now infer `ceremony_guests` (number), `extra_friend_met_other` (boolean), or fall back to a text input instead of rendering label-only | `ClientIntake.tsx`, C `ClientIntake.js` | Done — tsc clean; C esbuild parse clean | Done — deployed dev bundle `index-o5CtteIg.js`: temporarily stripped `type` from SP8 stored subfields; both number and Yes/No selects still rendered, then restored original sections | Ported to C branch c76a986 follow-up b5061bb. |


|| 44 | C production Vercel Node runtime pin: added engines.node 24.x; verified C main builds on Node 18/22/24 and fails on Node 26 (Next 12 compiled jsonwebtoken uses removed buffer.SlowBuffer). | C `package.json` (e73df98) | Done — local Next build passes Node 18/22/24; Node 26 fails in `next/dist/compiled/jsonwebtoken` | Pending — Vercel redeploy after new PR merge | Vercel Node 20 is deprecated; do not use Node 26 with Next 12. |

## Deployed dev test run — 2026-12-29 13:25 local

Environment: https://resumeg.netlify.app (bundle `index-D7oKAwaM.js`).
Test records created in the dev DB (can be deleted from Supabase later):

- `TEST Hermes EE 132227` — file id `e285aaf3-2c23-40ac-9532-3a1bd3935eac`, intake token `0b9d242c-5ed4-406a-8c24-ed01ee3e7272`
- `TEST Hermes SP 132227` — file id `ba257ac9-ce98-42a2-b11e-67ffe19609a0`, intake token `0449b5fb-f922-40a6-93cd-4d512dfa0059`

Verified automatically against the deployed functions and UI:

- EE create-file -> get-file-detail: 8 active sections, Spousal Details inactive, 16 documents, no Government Issued ID, 10 background fields, height/eye_color present, no EE Education/Work or Relatives in Canada.
- Spousal create-file -> get-file-detail: current blueprints intact; `marriage_type` select, `height` number, `relationship_love_story` textarea, family subfields include select + email.
- Browser EE intake: all sections render; select placeholders present; family/history/address repeaters add rows and render all subfield types.
- Inline validation in UI: invalid passport, phone, email, height 300, future DOB, address `2024-06`, history `06/2024`, family email all show `.field-error`; valid address `06/2024` and `06/06/2024`, history `2024-06` and `2024-06-15`, UCI `12345678` accepted; invalid UCI `123`/12-digit rejected.
- Save guard: with invalid fields, Save raises alert listing them and does not save; autosave after focus + 60s logs "Autosave skipped because of invalid fields: [\"Passport Number\"]".
- After fixing, Save shows "Saved ✓"; get-public-form returns persisted values (`bg_tuberculosis=false`, `bg_medical_condition=true`, height `180`, repeaters, etc.).
- Admin FileDetail: saved EE file shows all 8 active sections; boolean false displays "No" (not "Not answered"); Yes/No counts verified (1 Yes, 4 No); spousal test file admin page loads with empty repeaters.
- Document checklist in UI shows 16 items with the new docs and no Government Issued ID.

Limits: individual validation rules for every numeric/date field were exercised through representative fields in the UI; the full rule matrix was checked locally via `validateField` (24/24).

## Manual retest checklist (short)

1. Open https://resumeg.netlify.app/immigrationaccelerator, create a new **Express Entry** file, open its secure intake link.
2. Confirm the intake sections: Personal Information (Height + Eye Colour), Contact, Language Test, Family Information, Past Ten Years History, Trips Outside Country, Address History, Background Declarations; no Education History / Work History; no Relatives in Canada; Spousal Details is inactive (optional).
3. Add one Family row: confirm Marital Status is a dropdown and Email is an email input.
4. Add one History row: labels show `(YYYY-MM, day optional)`; `2024-06` and `2024-06-15` pass, `06/2024` errors; City + Country text fields and Status dropdown present; no Address field.
5. Add one Address row: labels show `(YYYY-MM)`; `2024-06` and `2024-06-15` pass, `06/2024` errors; Street Number, Street Name, City, State/Province, Country, Postal Code all present.
6. Background Declarations: confirm 9 Yes/No dropdowns + explanation; answer one **Yes**, one **No**, Save -> "Saved ✓".
7. Validation guard: type `123` in UCI on a Spousal file (or `A` in Passport on EE), height `300`, email `bad`, future DOB. Inline errors appear; Save alerts with the field list and does not save; autosave skips (in dev tools console you can see the skip warning after 60s).
8. Checklist: 16 items including Digital photo, Proof of financial resource, Pay slips, Education Documents, Official Transcripts, Police Clearance, Upfront medical, PR proof, Relationship proof; no Government Issued ID.
9. Admin view: open the test file, Review Client Answers shows Yes/No for booleans (false shows "No", not "Not answered") and repeater entries display correctly.

10. Open a new Spousal Sponsorship file's intake link and check the new sections: PA Personal Info (Date of Birth, Current occupation), PA Previous Marriages, PA Education, Sponsor Personal Info (Given/Family Name, DOB, Place of Birth, Date of Marriage), Sponsor Education/Dependents/Sponsorship, Sponsor Previous Marriages, Meeting Family & Friends (with "only those who have met the other" in the title).
11. PA Education: add a row; Level dropdown shows Matriculation 10th / Senior Secondary +2 / Bachelor / Master; From/To accept YYYY-MM; School and Field of Education render.
12. Meeting Family & Friends: confirm the 12 fixed name/date fields; add an "Additional Friends & Relatives" row and confirm Whose friend/relative textbox, Name, Date first met, and "Have they met the other person?" Yes/No select.
13. PA Background: confirm visa refusal details are 4 fields (country, type, date, reason) and 3 new Yes/No background questions render.
14. Sponsor dependents: confirm "Is another person dependent on you?" and "Have you sponsored anyone else?" Yes/No selects; add a sponsored-other row and confirm Name, DOB, Sponsor/Co-sponsor dropdown.


## Deployed dev test run — 2026-12-29 14:05 local

Environment: https://resumeg.netlify.app (frontend bundle unchanged `index-D7oKAwaM.js`; functions updated).
New test records created in dev DB:

- `TEST Hermes SP2 140135` — file id `a5aca32b-68ba-4516-a39f-8d533da2d2d7`, intake token `068b2d33-b28d-4e71-8317-6bb469f7ff7d`
- `TEST Hermes EE2 140135` — file id `d20e2808-0b3a-4f37-96ad-57766dcc1963`, intake token `d0515090-846c-4049-a738-0b0d8192f5a0`

Verified automatically:

- SP2 detail: 14 sections; all new fields/repeaters resolve; Meeting section title includes "(only those who have met the other)".
- SP2 intake UI: PA Education repeater renders Level select (Matriculation 10th / Senior Secondary +2 / Bachelor / Master), From/To YYYY-MM, School, Field; Additional Friends & Relatives repeater renders Whose friend/relative textbox, Name, Date first met, "Have they met the other person?" Yes/No select.
- Personal history UI: City + Country present, no Address; labels and options verified. Address history UI: From/To (YYYY-MM), Street Number, Street Name, City, State/Province, Country, Postal Code.
- Address validation UI: `06/2024` shows error, `2024-06` and `2024-06-15` accepted.
- Sponsor personal fields render; Highest level of education is text; sponsored-others repeater renders Name, DOB, Sponsor/Co-sponsor select.
- Saved SP2 values for education/history/address/extra-friend/sponsored-person/sponsor personal; get-public-form returns them (`extra_friend_met_other=true`, structured address fields, `hist_country=Canada`, etc.).
- Admin FileDetail for SP2 loads 14 sections including Meeting Family & Friends.
- EE2 detail confirms shared repeater updates: personal history has hist_city + hist_country (no hist_address); address history has the 8 structured fields, labels From/To (YYYY-MM).

## Deployed dev test run — 2026-12-29 14:20 local

Environment: https://resumeg.netlify.app (frontend bundle `index-Bj_S1A1b.js`).
Test record: `TEST Hermes SP3 141454` — file id `a7987466-04a0-4a56-9d64-7892e8a4006e`, token `17fc6a57-6957-44a0-b3db-2407d48f8359`.

Verified automatically:
- Client flexible date validation: `2024\06`, `2024\06\15`, `2024/06/15`, `15/06/2024`, `2024.06`, `20240615`, `2024 06`, `06/2024` all accepted; `2024-02-30` and `2024-13` rejected.
- Saved alternative formats raw via get-public-form (`addr_from: 15\06\2024`, `addr_to: 2024\07`, `hist_from: 06/2024`, `edu_from: 06/2015`, `edu_to: 2019\05`).
- Admin FileDetail displays normalized values: address `2024-06-15` / `2024-07`; history `2024-06` / `2024-06-15`; education `2015-06` / `2019-05`.
- New SP3 sections and Meeting Family & Friends repeater still render/save correctly.

## Deployed dev test run — 2026-12-29 14:35 local

Environment: https://resumeg.netlify.app (bundle `index-DAqTDlYI.js`).
Test records:
- `TEST Hermes SP Inland 143211` — id `0cac0eae-13da-4ffb-a673-a9900c0dc8dc`, token `6b57d0ae-13b6-4626-bc44-00089f92775a` (27 docs: 14 required, 13 optional)
- `TEST Hermes SP Outland 143211` — id `cf72d26e-ae5d-441a-8d65-7de3d7905dad` (26 docs: 14 required, 12 optional)

Verified automatically:
- New File modal select options include `Spousal Sponsorship - Inland` and `Spousal Sponsorship - Outland`; default is Inland; no single generic option remains.
- API create-file with each type generates the expected checklists; Inland has Applicant Proof of Status in Canada + Proof of joint ownership/rental agreement + Proof of Contact (optional); Outland has Proof of Contact (required) + Proof of Sponsor Visits, and omits Canada-specific proof-of-status/joint-ownership docs. Both include all shared PDF items and 8 conditional items.
- Inland client intake UI renders 27 checklist items including Proof of Contact and joint ownership.
- Dashboard displays the new file type labels (`SPOUSAL SPONSORSHIP - INLAND/OUTLAND`).

## Deployed dev test run — 2026-12-29 14:55 local

Environment: https://resumeg.netlify.app (bundle `index-DGfCAFpP.js`).
Test record: `TEST Hermes SP6 144734` — id `91877df6-eef7-466e-80a8-455724ea89fa` (Inland Spousal, 27 docs; note earlier `TEST Hermes SP5` was created while description insert was broken and has 0 docs — delete it).

Verified automatically:
- `get-file-detail` attaches descriptions from blueprint labels; new file has 27 docs with non-empty descriptions.
- Admin pending message textbox: first line exactly `The following documents are still pending - `; 27 numbered pending items; 13 optional items prefixed `Optional - `; 0 fallback descriptions.
- Toggling a document checkbox updates the pending message list (tested earlier on SP4: 26 -> 25 items after checking first document).
- Existing EE2/SP4 files also receive descriptions via read-time enrichment despite stored docs having no description column.

## Deployed dev test run — 2026-12-29 15:15 local

Environment: https://resumeg.netlify.app (bundle `index-BM13xy0w.js` for first run; redeployed inline-fix build retested after 2 min).
Test record: `TEST Hermes SP7 150823` — id `abc0624f-4cd1-48d7-9a56-ec1a6ca14b8c`, token `57c02e74-8cf6-45ed-89d6-0132cc3f3617` (Inland, 27 docs, 6 tasks, 14 sections).

Verified automatically:
- create-file: SP7 created with 27 docs, 6 tasks, 14 sections, all descriptions present; invalid type returns 400 `Blueprint template missing for type: NOPE`; bogus id get-file-detail returns 500 detailed error.
- Admin FileDetail: initial conditional docs hidden — pending message 19 items (5 optional), Divorce Certificate & IMM 5604 docs absent, review Previous Marriages repeater absent.
- Client intake conditional fields/docs: Previous Marriages repeater hidden initially -> choosing Yes shows repeater + required error + docs 19->21 -> No hides again (19); Dependents Yes shows repeater + required error + docs 19->25 with IMM 5604 -> No hides; Visa refusal Yes shows 4 detail fields + required errors with links (#field-pa_background-visa_rejection_country) -> No clears errors.
- Chronology: personal history gap `2020-12` to `2021-02` shows top summary error `Gap between 2020-12 and 2021-02...`; changing to contiguous `2021-01` clears; inline gap message fixed and retested.
- UX: progress panel (`5 of 76 fields answered`), section nav 14 links, status `Unsaved changes` -> after save `Last saved at 3:08:53 PM`; error summary with field links works.
- Save normalization: stored `addr_from: 2024-06-15` (from `15\06\2024`), `addr_to: 2024-07`, hist dates canonical.
- Reliability UI: bogus admin URL shows `Could not load file` error state + Retry; simulated create-file 500 shows modal error; archived SP5 hidden by default and shown with Show archived; get-public-form docs include descriptions.
- Mobile 390px: scrollWidth == innerWidth (no horizontal overflow), section nav flex-direction column.

## Second-list verification on B — 2026-12-29 15:35 local

Test records: SP7 (id `abc0624f-4cd1-48d7-9a56-ec1a6ca14b8c`, token `57c02e74-8cf6-45ed-89d6-0132cc3f3617`), EE3 (id `1fcfa507-e307-49f2-a099-36ae5dfa830e`, token `6711bcb3-75be-4979-baf5-582dbb0c70d2`).

Verified automatically on deployed dev:
- Overlap UI: changing personal-history From to overlap shows top summary + inline block error, clears when restored contiguous.
- Cross-field UI: Sponsor DOB 2020-01-01 / PA DOB 2021-01-01 with marriage date 2010-01-01 shows both "Date of Marriage cannot be before Sponsor Date of Birth" and "... Principal Applicant Date of Birth"; clears after resetting dates.
- EE `bg_explanation`: hidden initially; setting tuberculosis Yes reveals textarea + required asterisk + required error inline and in summary; setting No hides and clears.
- Conditional repeater subfields: setting Previous Marriages Yes + adding row shows required errors for all 5 subfields (summary + inline); setting No clears.
- Intake save-failure banner: simulated update-public-form 500 shows `Could not save: Simulated save failure for test`, footer `Save failed`, button stays `Save Progress`; restoring fetch and saving shows `Last saved at ...` and clears banner.
- TaskRunner bug found and fixed (962a7f1): Mark Complete previously sent `is_completed: false`; after fix clicked all 6 Spousal tasks -> UI 6/6 Completed, queue clear, API `get-file-detail` shows all 6 is_completed true.
- create-file rollback logic verified with esbuild + mocked Supabase: simulated tasks insert failure returns 500 detailed error and deletes tasks, documents, client_forms, files in order for FILE123.


## Deployed dev test run — 2026-12-29 18:45 local (PDF forms + structured address)

Environment: https://resumeg.netlify.app (bundle `index-qHqg0JLC.js`; deploy `ready` for commit `2b90825`).
Test record: `TEST Hermes SP8 PDF 2b90825` — id `131f2079-ff4f-4523-86c5-161e5320fcde`, token `97c1b155-97a0-41e2-855e-8eaf90577c20` (Inland, created via deployed create-file API, answers seeded via update-public-form API).

Verified automatically:
- create-file produced `sponsor_personal_info` with the 8 structured sponsor address fields (`sponsor_address_po_box` … `sponsor_address_country`) and no legacy `current_address` in the Sponsor section; PA `current_address` remains unchanged.
- Public client intake rendered all 8 sponsor address labels: P.O. Box, Apt / Unit, Street Number, Street Name, City / Town, Province / State, Postal Code / ZIP, Country.
- Admin FileDetail rendered Fillable PDF Forms panel with IMM 1344 (09-2024) and IMM 5532 (02-2021) cards; template hash check passed.
- Browser download (CDP download capture): IMM 1344 downloaded with `45 populated fields`; IMM 5532 downloaded with `8 populated fields`; files saved successfully to disk.
- Downloaded IMM 1344 flattened via PureField + pypdf: page 2 Sponsor Contact Information shows mailing and residential blocks with P.O. Box `PO Box 42`, Apt/Unit `Unit 5`, Street no. `123`, Street name `Main St`, City/Town `Brampton`, Country `Canada` (LOV 511), Province/State `ON` (LOV 06), Postal code `L6X 1A1`; SameAsMailingIndicator set to Yes. Signatures/legal declarations remain blank.
- Legacy files without structured fields keep the `current_address` → Streetname fallback path in the IMM 1344 mapping.
