import { AnswerContext } from "./answerContext";

export interface PdfAssignment {
  path: string;
  value: string;
}

export interface PdfFormBuildOptions {
  fileType: string;
}

export interface PdfFormDefinition {
  id: string;
  code: string;
  title: string;
  version: string;
  description: string;
  templatePath: string;
  templateSha256: string;
  sourceUrl: string;
  originalSourceSha256: string;
  xfaVersion?: string;
  buildAssignments: (ctx: AnswerContext, options: PdfFormBuildOptions) => PdfAssignment[];
}
