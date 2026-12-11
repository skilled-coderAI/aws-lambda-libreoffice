import { StepResultList } from "@/components/step-result-list";
import { Eyebrow } from "@/components/ui/decor";
import type { StepResult } from "@/lib/types";
import { stepNames } from "@/lib/data";

const details = [
  "uploads/2024/contract-v3.docx",
  "key ends with .docx",
  "1024 bytes downloaded",
  "written to /tmp/document.docx",
  "canBeConvertedToPDF('document.docx') = true",
  "Cannot generate PDF preview for ..docx file",
  "skipped",
  "/tmp cleaned after failure",
];
const durations = [1, 1, 18, 6, 2, 41, 0, 3];

const steps: StepResult[] = stepNames.map((name, i) => ({
  id: i + 1,
  name,
  status: i < 5 ? "pass" : i === 5 ? "fail" : i === 6 ? "skipped" : "pass",
  durationMs: durations[i],
  detail: details[i],
}));

export function StepSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-14">
      <Eyebrow>Step results</Eyebrow>
      <h2 className="mt-3 font-display text-3xl font-semibold">Eight steps, one <em className="text-accent">failure</em></h2>
      <p className="mt-2 text-sm text-muted-foreground">Bare name on 7.3.0: step 06 fails, the upload is skipped, /tmp is still cleaned.</p>
      <div className="mt-6">
        <StepResultList steps={steps} error="Cannot generate PDF preview for ..docx file" />
      </div>
    </section>
  );
}
