export type StepStatus = "pass" | "fail" | "skipped";

export interface StepResult {
  id: number;
  name: string;
  status: StepStatus;
  durationMs: number;
  detail: string;
}

export interface CheckOutput {
  key: string;
  pdfKey: string | null;
  metadata: Record<string, string>;
  pdfSizeKb: number | null;
  contentType: string | null;
}

export interface CheckResponse {
  sample: boolean;
  steps: StepResult[];
  error: string | null;
  output: CheckOutput | null;
}

export interface Finding {
  id: string;
  label: string;
  title: string;
  body: string;
}
