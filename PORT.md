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
