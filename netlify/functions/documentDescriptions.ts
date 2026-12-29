import { BLUEPRINTS } from "./blueprints";

// The documents table has no description column, so attach the short
// explanation from the file-type blueprint at read time. Custom docs that are
// not in the blueprint keep an empty description (UI shows a fallback).
export const attachDocumentDescriptions = (docs: any[] | null | undefined, fileType?: string) => {
  if (!docs) return docs;
  const byLabel = new Map<string, string>();
  const addFrom = (bp: any) => {
    for (const d of bp?.documents || []) {
      if (d?.label && d?.description && !byLabel.has(d.label)) {
        byLabel.set(d.label, d.description);
      }
    }
  };
  if (fileType && BLUEPRINTS[fileType]) addFrom(BLUEPRINTS[fileType]);
  // Fallback across all blueprints for labels shared by other file types.
  for (const bp of Object.values(BLUEPRINTS)) addFrom(bp);
  return docs.map((doc) => ({
    ...doc,
    description: doc.description || byLabel.get(doc.label) || "",
  }));
};
