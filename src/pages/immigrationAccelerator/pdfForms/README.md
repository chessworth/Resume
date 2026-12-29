# Fillable Spousal PDF Forms

This folder fills the official IRCC XFA PDF forms from saved client-intake answers, **entirely in the browser**. The generated PDF is downloaded directly to the admin's computer; no answers or PDFs are sent to a third-party fill service. The official templates are served as static files from `public/forms/spousal/`.

## Supported forms (v1)

| Form | XFA version | Template | Mapping |
| --- | --- | --- | --- |
| IMM 1344 | 09-2024 (`.ENU-09-2024`) | `public/forms/spousal/imm1344e-09-2024.pdf` | `mappings/imm1344.ts` |
| IMM 5532 | 02-2021 | `public/forms/spousal/imm5532e-02-2021.pdf` | `mappings/imm5532.ts` |

Not yet mapped: IMM 5476, IMM 5604, IMM 5409, and Express Entry PDFs. Add them by following the update procedure below.

## How filling works

IRCC spousal forms are Adobe **XFA** (dynamic) forms. `pdf-lib` cannot read/write XFA through its normal form API, so `xfaFiller.ts` edits the form's `XFA` → `datasets` XML packet directly inside the PDF and writes the modified packet back. The XFA template, scripts and signature fields stay intact, so the result remains an official fillable/signable form when opened in Adobe Acrobat Reader.

Important consequences:

- Do **not** call `pdfDoc.getForm()` on these templates; `pdf-lib` strips XFA when you do.
- Fields with `bind match="none"` in the XFA template (for example, IMM 5532's first-meeting date picker) have no dataset node and cannot be filled this way. Those must be completed manually in Adobe Reader.
- Signatures, legal declarations and eligibility attestations are intentionally left blank; they are the applicant's/sponsor's to complete.
- Sponsor address is collected as structured fields (P.O. box, apt/unit, street number, street name, city/town, province/state, postal code, country) and maps to both the mailing and residential address blocks of IMM 1344. Older files with the legacy free-form `current_address` still fall back to the street field.

## Answer lookup

`answerContext.ts` exposes a section-aware resolver because some field ids repeat in different sections (`uci_number`, `current_address`, `phone_number`). Pass the section id for duplicated ids, e.g. `ctx.text("uci_number", "sponsor_personal_info")` vs `ctx.text("uci_number", "pa_personal_info")`. Fields without a section id fall back to the last value in the flattened answers, matching the admin view.

## Future form changes (rare, but plan for them)

Each mapping is pinned to a specific official form version via the manifest (`manifest.ts`). This is deliberate: IRCC form changes are rare, and a silent mismatch is worse than a clear error.

When IRCC publishes a new version:

1. Download the new official PDF from IRCC. Record its URL, version string (check the form footer and XFA `FormVersion`/`formNum`), and original SHA-256.
2. Decrypt/remove the PDF encryption offline (for example with `pypdf`: `PdfReader(src).decrypt("")` then write a new PDF). Never modify the form fields or layout in the template.
3. Add the decrypted template to `public/forms/spousal/` with a versioned filename, e.g. `imm5532e-XX-YYYY.pdf`. Keep the old template temporarily if you want an A/B fallback.
4. Update `manifest.ts` for that form: `version`, `templatePath`, `templateSha256` (of the **decrypted** template), `sourceUrl`, `originalSourceSha256`, and `xfaVersion`.
5. Inspect the new template's XFA datasets paths. A quick way to list them is to read the `datasets` packet and enumerate leaf element paths, including sibling occurrence indexes for repeated nodes (`Table1[1]/Row2/Cell4`). Compare against `mappings/<form>.ts` and update only changed paths.
6. Run the app locally, generate a test PDF from a filled test file, open the result in Adobe Acrobat Reader, and visually verify every mapped value on the correct page/question. Also check signatures still work manually (encryption removal must not break XFA signing).
7. Update the mapping description/tests and keep the old form's mapping notes in git history. If a field was removed or renamed, delete its assignment rather than silently leaving it unmapped.

Runtime safeguards:

- **Template hash check**: `generatePdfForm()` compares the fetched template SHA-256 with the manifest before filling and refuses to generate if they differ. If you replace a template, update the hash in the same change.
- **Missing path check**: if a mapping path no longer exists in the template, generation throws with the first missing paths instead of producing a half-filled PDF.
- **Versioned maps**: one `mappings/<form>.ts` per template version; do not try to make one mapping handle multiple incompatible layouts.

## Path syntax

Assignment paths are relative to the `<xfa:data>` element. Segments are element names; repeated sibling elements use zero-based occurrence indexes in square brackets, e.g.:

```
IMM_5532/page1/Table1[1]/Row2/Cell4[1]
```

Here `Table1[1]` is the second `<Table1>` child, `Row2` is the first row in that table, and `Cell4[1]` is the second `<Cell4>` in that row. When a template changes, verify occurrence indexes carefully; they are structural, not semantic.

## Privacy

- Templates are public static assets; answers stay in the browser.
- The generated PDF is downloaded locally; this app does not upload generated PDFs to any server or third-party API.
- Do not add analytics/logging that captures answer values or generated PDF bytes.
