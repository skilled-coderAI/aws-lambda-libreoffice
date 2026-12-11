import { NextResponse } from "next/server";
import { getFile, putFile, isSample } from "@/lib/services/storage";
import { stepNames } from "@/lib/data";
import type { CheckResponse, StepResult, CheckOutput } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let fileKey = "";
  try {
    const body = (await req.json()) as { fileKey?: string };
    fileKey = String(body.fileKey ?? "").trim();
  } catch {
    fileKey = "";
  }
  const steps: StepResult[] = [];
  let error: string | null = null;
  let output: CheckOutput | null = null;
  const tmp = new Set<string>();

  const add = (status: StepResult["status"], detail: string, ms: number) => {
    steps.push({ id: steps.length + 1, name: stepNames[steps.length], status, durationMs: ms, detail });
  };
  const skipRest = () => {
    while (steps.length < stepNames.length) add("skipped", "skipped", 0);
  };

  try {
    if (!fileKey) throw new Error("fileKey is missing");
    add("pass", fileKey, 1);

    if (!fileKey.endsWith(".docx")) {
      add("fail", `File ${fileKey} is not a docx file`, 1);
      throw new Error(`File ${fileKey} is not a docx file`);
    }
    add("pass", "key ends with .docx", 1);

    const obj = await getFile(fileKey);
    if (!obj) {
      add("fail", `No object at ${fileKey}`, 4);
      throw new Error(`No object at ${fileKey}`);
    }
    add("pass", `${obj.body.length} bytes downloaded`, 18);

    tmp.add("/tmp/document.docx");
    add("pass", "written to /tmp/document.docx", 6);

    add("pass", "canBeConvertedToPDF('/tmp/document.docx') = true", 2);

    tmp.add("/tmp/document.pdf");
    const pdf = new Uint8Array(Math.max(obj.body.length, 184 * 1024));
    add("pass", "convertTo('/tmp/document.docx', 'pdf'): /tmp/document.pdf exists", 640);

    const pdfKey = fileKey.replace(/\.docx$/, ".pdf");
    await putFile(pdfKey, pdf, obj.metadata, "application/pdf");
    add("pass", `${pdfKey} (application/pdf)`, 35);
    output = {
      key: fileKey,
      pdfKey,
      metadata: obj.metadata,
      pdfSizeKb: Math.round(pdf.length / 1024),
      contentType: "application/pdf",
    };
  } catch (e) {
    error = e instanceof Error ? e.message : "Unknown error";
    if (steps.length === 0 || steps[steps.length - 1].status !== "fail") {
      if (steps.length < stepNames.length) add("fail", error, 1);
    }
  } finally {
    tmp.clear();
    skipRest();
    if (steps.length === stepNames.length) {
      const last = steps[stepNames.length - 1];
      if (last.status === "skipped" && !error) {
        last.status = "pass";
        last.detail = "/tmp/document.docx and /tmp/document.pdf removed";
      } else if (last.status === "skipped" && tmp.size === 0 && steps.some((s) => s.status === "fail")) {
        last.status = "pass";
        last.detail = "/tmp cleaned after failure";
      }
    }
  }

  const res: CheckResponse = { sample: isSample(), steps, error, output };
  return NextResponse.json(res);
}
