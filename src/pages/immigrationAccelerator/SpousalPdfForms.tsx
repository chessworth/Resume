import React, { useState } from "react";
import { generatePdfForm, getSpousalPdfForms, PdfFormDefinition } from "./pdfForms";

interface SpousalPdfFormsProps {
  fileType: string;
  sections: any[];
  fileName?: string;
}

const SpousalPdfForms: React.FC<SpousalPdfFormsProps> = ({ fileType, sections, fileName }) => {
  const forms = getSpousalPdfForms(fileType);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});

  if (!forms.length) return null;

  const downloadForm = async (form: PdfFormDefinition) => {
    setBusyId(form.id);
    setMessage(null);
    try {
      const result = await generatePdfForm(form, sections, fileType);
      const blob = new Blob([result.bytes as any], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const safeName = (fileName || "client").replace(/[^\w.\- ]+/g, "").trim() || "client";
      link.href = url;
      link.download = `${safeName} - ${form.code} (${form.version}) filled.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
      setCounts((prev) => ({ ...prev, [form.id]: result.applied }));
      setMessage({
        tone: "success",
        text: `${form.code} downloaded with ${result.applied} populated field${result.applied === 1 ? "" : "s"}.${
          result.hashVerified ? "" : " Template hash could not be verified in this browser."
        }`,
      });
    } catch (err: any) {
      setMessage({
        tone: "error",
        text: `Could not generate ${form.code}: ${err?.message || String(err)}`,
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="detail-section pdf-forms-section">
      <h3 className="section-label">Fillable PDF Forms</h3>
      <p className="pdf-forms-hint">
        Generated locally in your browser from the saved client answers — no third-party service receives the data.
        Open XFA forms in Adobe Acrobat Reader to review, complete remaining fields and sign. Signatures and legal declarations are intentionally left blank.
        Review prefilled values (including sponsor status subtype) before submission.
      </p>
      <div className="pdf-forms-list">
        {forms.map((form) => (
          <div className="pdf-form-card" key={form.id}>
            <div className="pdf-form-info">
              <strong>
                {form.code} <span className="pdf-form-version">({form.version})</span>
              </strong>
              <span className="pdf-form-title">{form.title}</span>
              <span className="pdf-form-description">{form.description}</span>
            </div>
            <button
              type="button"
              className="btn-primary pdf-form-download"
              disabled={!sections.length || busyId !== null}
              onClick={() => downloadForm(form)}
            >
              {busyId === form.id ? "Generating…" : counts[form.id] !== undefined ? `Download again (${counts[form.id]})` : "Download filled PDF"}
            </button>
          </div>
        ))}
      </div>
      {!sections.length && (
        <p className="pdf-forms-empty">Save the client intake form first to populate these PDFs.</p>
      )}
      {message && (
        <p className={`pdf-forms-message ${message.tone === "error" ? "pdf-forms-error" : "pdf-forms-success"}`} role={message.tone === "error" ? "alert" : "status"}>
          {message.text}
        </p>
      )}
    </section>
  );
};

export default SpousalPdfForms;
