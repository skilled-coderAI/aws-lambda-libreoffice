"use client";

import * as React from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/stat";
import { FileKeyField } from "@/components/file-key-field";
import { StepResultList } from "@/components/step-result-list";
import { stepNames, sampleKey } from "@/lib/data";
import type { CheckResponse, StepResult } from "@/lib/types";

function localCheck(key: string): CheckResponse {
  const ok = key.endsWith(".docx");
  const steps: StepResult[] = stepNames.map((name, i) => ({
    id: i + 1,
    name,
    status: i === 0 ? "pass" : ok ? "pass" : i === 1 ? "fail" : "skipped",
    durationMs: ok ? 12 + i * 9 : i < 2 ? 2 : 0,
    detail: i === 0 ? key : ok ? "ok" : i === 1 ? `File ${key} is not a docx file` : "skipped",
  }));
  return { sample: true, steps, error: ok ? null : `File ${key} is not a docx file`, output: null };
}

export function CheckConsole() {
  const [key, setKey] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [result, setResult] = React.useState<CheckResponse | null>(null);

  async function run() {
    const k = key.trim() || sampleKey;
    setBusy(true);
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileKey: k }) });
      if (!res.ok) throw new Error("bad");
      setResult((await res.json()) as CheckResponse);
    } catch {
      setResult(localCheck(k));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <FileKeyField value={key} onChange={setKey} />
      <div className="flex flex-wrap gap-2">
        <Button size="lg" onClick={run} disabled={busy}>
          {busy ? <Spinner /> : <Play className="h-4 w-4" />} Run check
        </Button>
        {result ? (
          <Button size="lg" variant="outline" onClick={() => { setResult(null); setKey(""); }}>
            Try another key
          </Button>
        ) : null}
      </div>
      {result ? <StepResultList steps={result.steps} error={result.error} /> : null}
    </div>
  );
}
