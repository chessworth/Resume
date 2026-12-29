import { AnswerContext } from "./answerContext";
import { SPOUSAL_PDF_FORMS, isSpousalFileType } from "./manifest";
import { PdfFormDefinition } from "./types";
import { fillXfaPdf } from "./xfaFiller";

export { SPOUSAL_PDF_FORMS, isSpousalFileType };
export { fillXfaPdf } from "./xfaFiller";
export { AnswerContext } from "./answerContext";
export type { PdfFormDefinition } from "./types";

export interface GeneratePdfResult {
  bytes: Uint8Array;
  applied: number;
  hashVerified: boolean;
  form: PdfFormDefinition;
}

const sha256Hex = async (bytes: Uint8Array): Promise<string | null> => {
  if (!globalThis.crypto?.subtle) return null;
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes as any);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

export const generatePdfForm = async (
  form: PdfFormDefinition,
  sections: any[],
  fileType: string
): Promise<GeneratePdfResult> => {
  const response = await fetch(form.templatePath, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Could not load ${form.code} template (${response.status}).`);
  }
  const templateBytes = new Uint8Array(await response.arrayBuffer());
  const actualHash = await sha256Hex(templateBytes);
  let hashVerified = false;
  if (actualHash) {
    if (actualHash !== form.templateSha256) {
      throw new Error(
        `${form.code} template changed unexpectedly (expected ${form.templateSha256.slice(0, 12)}…, got ${actualHash.slice(0, 12)}…). Re-import the official form and update the PDF manifest/mappings.`
      );
    }
    hashVerified = true;
  }
  const ctx = new AnswerContext(sections || []);
  const assignments = form
    .buildAssignments(ctx, { fileType })
    .filter((a) => String(a.value ?? "").trim() !== "");
  const filled = await fillXfaPdf(templateBytes, assignments);
  if (filled.missingPaths.length) {
    throw new Error(
      `${form.code} mapping references XFA fields that are missing from this template: ${filled.missingPaths.slice(0, 5).join(", ")}${filled.missingPaths.length > 5 ? "…" : ""}. The form may have changed; update the mapping before generating.`
    );
  }
  return { bytes: filled.bytes, applied: filled.applied, hashVerified, form };
};

export const getSpousalPdfForms = (fileType: string): PdfFormDefinition[] =>
  isSpousalFileType(fileType) ? SPOUSAL_PDF_FORMS : [];
