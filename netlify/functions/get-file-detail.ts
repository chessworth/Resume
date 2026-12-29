// netlify/functions/get-file-detail.ts
import { createClient } from "@supabase/supabase-js";
import { attachDocumentDescriptions } from "./documentDescriptions";

const supabase = createClient(process.env.IMM_URL!, process.env.IMM_SECRET!);

const formatDbError = (err: any) =>
  [err?.message, err?.details, err?.hint, err?.code ? `code ${err.code}` : null]
    .filter(Boolean)
    .join(" | ");

const handler = async (event: any) => {
  const fileId = event.queryStringParameters?.id;

  if (!fileId) {
    return { statusCode: 400, body: JSON.stringify({ error: "Missing id query parameter." }) };
  }

  try {
    const [fileRes, tasksRes, docsRes, formRes] = await Promise.all([
      supabase.from("files").select("*").eq("id", fileId).single(),
      supabase.from("tasks").select("*").eq("file_id", fileId),
      supabase
        .from("documents")
        .select("*")
        .eq("file_id", fileId)
        .eq("is_deleted", false)
        .order("category", { ascending: false }),
      supabase.from("client_forms").select("*").eq("file_id", fileId).single(),
    ]);

    if (fileRes.error) {
      if (fileRes.error.code === "PGRST116") {
        return { statusCode: 404, body: JSON.stringify({ error: `File not found: ${fileId}` }) };
      }
      return {
        statusCode: 500,
        body: JSON.stringify({ error: `Failed to load file: ${formatDbError(fileRes.error)}` }),
      };
    }

    const partErrors: string[] = [];
    if (tasksRes.error) partErrors.push(`tasks: ${formatDbError(tasksRes.error)}`);
    if (docsRes.error) partErrors.push(`documents: ${formatDbError(docsRes.error)}`);
    if (formRes.error) partErrors.push(`client_forms: ${formatDbError(formRes.error)}`);

    if (partErrors.length > 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: `Failed to load file details: ${partErrors.join("; ")}` }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        file: fileRes.data,
        tasks: tasksRes.data,
        documents: attachDocumentDescriptions(docsRes.data, fileRes.data?.type),
        clientForm: formRes.data,
      }),
    };
  } catch (error: any) {
    return { statusCode: 500, body: JSON.stringify({ error: error?.message || "Failed to load file." }) };
  }
};

export { handler };
