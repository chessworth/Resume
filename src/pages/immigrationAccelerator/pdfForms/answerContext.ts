import { FormSection } from "../types";
import { formatDateISO, parseFlexibleDate } from "../dateFormat";

export interface FormDate {
  iso: string;
  year: string;
  month: string; // 2-digit
  day: string; // 2-digit, empty if only month provided
  yyyymm: string;
}

export interface NameParts {
  given: string;
  family: string;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export const parseFormDate = (raw: unknown): FormDate | null => {
  const parsed = parseFlexibleDate(raw);
  if (!parsed) return null;
  const day = parsed.day !== undefined ? pad2(parsed.day) : "";
  return {
    iso: formatDateISO(parsed),
    year: String(parsed.year),
    month: pad2(parsed.month),
    day,
    yyyymm: `${parsed.year}-${pad2(parsed.month)}`,
  };
};

export const splitName = (value: unknown): NameParts => {
  const clean = String(value || "").trim().replace(/\s+/g, " ");
  if (!clean) return { given: "", family: "" };
  const parts = clean.split(" ");
  if (parts.length === 1) return { given: clean, family: "" };
  return { given: parts.slice(0, -1).join(" "), family: parts[parts.length - 1] };
};

export const joinParts = (parts: (string | undefined | null)[], sep = " "): string =>
  parts.map((p) => String(p || "").trim()).filter(Boolean).join(sep);

export class AnswerContext {
  private bySection = new Map<string, Map<string, any>>();
  private byId = new Map<string, any>();

  constructor(sections: FormSection[]) {
    (sections || []).forEach((section) => {
      const map = new Map<string, any>();
      (section.fields || []).forEach((field: any) => {
        map.set(field.id, field.answer);
        this.byId.set(field.id, field.answer);
      });
      this.bySection.set(section.id, map);
    });
  }

  raw(fieldId: string, sectionId?: string): any {
    if (sectionId && this.bySection.has(sectionId)) {
      const val = this.bySection.get(sectionId)!.get(fieldId);
      if (val !== undefined) return val;
    }
    return this.byId.get(fieldId);
  }

  text(fieldId: string, sectionId?: string): string {
    const value = this.raw(fieldId, sectionId);
    if (value === null || value === undefined) return "";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    return String(value).trim();
  }

  bool(fieldId: string, sectionId?: string): boolean | undefined {
    const value = this.raw(fieldId, sectionId);
    if (value === true || value === "true") return true;
    if (value === false || value === "false") return false;
    return undefined;
  }

  list(fieldId: string, sectionId?: string): any[] {
    const value = this.raw(fieldId, sectionId);
    return Array.isArray(value) ? value : [];
  }

  date(fieldId: string, sectionId?: string): FormDate | null {
    return parseFormDate(this.raw(fieldId, sectionId));
  }
}

export const itemText = (item: any, key: string): string => {
  const value = item?.[key];
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

export const itemDate = (item: any, key: string): FormDate | null => parseFormDate(item?.[key]);
