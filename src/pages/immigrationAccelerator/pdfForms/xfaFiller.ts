import { PDFDocument, PDFName, decodePDFRawStream } from "pdf-lib";

export interface PdfAssignment {
  path: string;
  value: string;
}

export interface FillXfaResult {
  bytes: Uint8Array;
  applied: number;
  missingPaths: string[];
}

const findFirstByLocalName = (root: any, localName: string): any => {
  const stack = [root];
  while (stack.length) {
    const node = stack.shift();
    if (!node) continue;
    if (node.nodeType === 1 && (node.localName === localName || node.nodeName === localName)) {
      return node;
    }
    if (node.childNodes) {
      for (let i = node.childNodes.length - 1; i >= 0; i--) stack.unshift(node.childNodes[i]);
    }
  }
  return null;
};

const resolveDataNode = (dataRoot: any, path: string): any => {
  const segments = path.split("/").filter(Boolean);
  let node = dataRoot;
  for (const segment of segments) {
    const match = segment.match(/^([^\[]+)(?:\[(\d+)\])?$/);
    if (!match) return null;
    const name = match[1];
    const wanted = Number(match[2] || 0);
    const kids = Array.from(node.childNodes || []).filter(
      (child: any) => child.nodeType === 1 && (child.localName === name || child.nodeName === name)
    ) as any[];
    node = kids[wanted];
    if (!node) return null;
  }
  return node;
};

/** Fill an XFA form by editing its datasets XML packet. Leaves XFA/signature structure intact. */
export const fillXfaPdf = async (
  templateBytes: Uint8Array,
  assignments: PdfAssignment[]
): Promise<FillXfaResult> => {
  if (typeof DOMParser === "undefined" || typeof XMLSerializer === "undefined") {
    throw new Error("XFA filler requires DOMParser/XMLSerializer (browser or xmldom polyfill).");
  }
  const pdf = await PDFDocument.load(templateBytes);
  const ctx = pdf.context;
  const acro = ctx.lookup(pdf.catalog.get(PDFName.of("AcroForm")) as any) as any;
  if (!acro) throw new Error("PDF has no AcroForm/XFA structure.");
  const xfa = ctx.lookup(acro.get(PDFName.of("XFA")) as any) as any;
  if (!xfa || typeof xfa.size !== "function") {
    throw new Error("PDF does not contain an XFA packet array (not an XFA form).");
  }

  let datasetsIndex = -1;
  for (let i = 0; i < xfa.size(); i++) {
    const entry = xfa.get(i);
    if (entry && typeof entry.decodeText === "function" && entry.decodeText() === "datasets") {
      datasetsIndex = i;
      break;
    }
  }
  if (datasetsIndex < 0 || datasetsIndex + 1 >= xfa.size()) {
    throw new Error("XFA datasets packet not found.");
  }

  const streamRef = xfa.get(datasetsIndex + 1);
  const rawStream = ctx.lookup(streamRef) as any;
  const decoded: Uint8Array = decodePDFRawStream(rawStream).decode();
  const xml = new TextDecoder("utf-8").decode(decoded);

  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");
  const dataRoot = findFirstByLocalName(doc.documentElement, "data");
  if (!dataRoot) throw new Error("XFA datasets root <xfa:data> not found.");

  const missingPaths: string[] = [];
  let applied = 0;
  assignments.forEach(({ path, value }) => {
    const node = resolveDataNode(dataRoot, path);
    if (!node) {
      missingPaths.push(path);
      return;
    }
    while (node.firstChild) node.removeChild(node.firstChild);
    node.appendChild(doc.createTextNode(value));
    applied += 1;
  });

  const serializer = new XMLSerializer();
  let newXml = serializer.serializeToString(doc);
  newXml = newXml.replace(/^<\?xml[^>]*\?>\s*/, "");
  const newStream = ctx.flateStream(new TextEncoder().encode(newXml));
  const newRef = ctx.register(newStream);
  xfa.set(datasetsIndex + 1, newRef);

  const bytes = await pdf.save({ useObjectStreams: false });
  return { bytes, applied, missingPaths };
};
