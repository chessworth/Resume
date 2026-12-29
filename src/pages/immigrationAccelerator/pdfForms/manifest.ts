import buildImm1344Assignments from "./mappings/imm1344";
import buildImm5532Assignments from "./mappings/imm5532";
import { PdfFormDefinition } from "./types";

export const SPOUSAL_PDF_FORMS: PdfFormDefinition[] = [
  {
    id: "imm1344",
    code: "IMM 1344",
    title: "Application to Sponsor, Sponsorship Agreement and Undertaking",
    version: "09-2024",
    description: "Sponsor and principal applicant application. Populates identification, status, marital, contact and relationship fields.",
    templatePath: "/forms/spousal/imm1344e-09-2024.pdf",
    templateSha256: "5e1e33823dbd8d74707e37a9afe797c04e9ffcf7d7c0ebe3ed9ba028f7ea6494",
    sourceUrl: "https://www.canada.ca/content/dam/ircc/migration/ircc/english/pdf/kits/forms/imm1344e.pdf",
    originalSourceSha256: "377938488aae0997b14d2010902547f6cc418f3d60e6f741d6bab988e6b8ae9b",
    xfaVersion: ".ENU-09-2024",
    buildAssignments: buildImm1344Assignments,
  },
  {
    id: "imm5532",
    code: "IMM 5532",
    title: "Relationship Information and Sponsorship Evaluation",
    version: "02-2021",
    description: "Sponsor and partner relationship details, employment, address history, previous relationships and ceremonies.",
    templatePath: "/forms/spousal/imm5532e-02-2021.pdf",
    templateSha256: "28c8a6f23dd618d916567be2be74381196a10a2639afa292920366ee1972b07a",
    sourceUrl: "https://www.canada.ca/content/dam/ircc/migration/ircc/english/pdf/kits/forms/imm5532e.pdf",
    originalSourceSha256: "c26963fdf157b32ace0bcb2e0e89afba4a9eb39b022218daa256a508a2c97e25",
    xfaVersion: "IMM 5532 (02-2021) E",
    buildAssignments: buildImm5532Assignments,
  },
];

export const isSpousalFileType = (fileType: string): boolean => /spousal/i.test(fileType || "");
