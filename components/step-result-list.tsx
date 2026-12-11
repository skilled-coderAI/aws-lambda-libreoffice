import { Check, X, Minus } from "lucide-react";
import type { StepResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Highlight({ text }: { text: string }) {
  const parts = text.split("..docx");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 ? (
            <span className="rounded bg-accent px-1 font-mono text-accent-foreground">..docx</span>
          ) : null}
        </span>
      ))}
    </>
  );
}

export function StepResultList({ steps, error }: { steps: StepResult[]; error?: string | null }) {
  return (
    <div className="grid gap-3">
      <ol className="grid gap-2">
        {steps.map((s, i) => (
          <li
            key={s.id}
            style={{ animationDelay: `${i * 120}ms` }}
            className="animate-fade-up flex items-start gap-3 rounded-lg border border-border bg-card p-3"
          >
            <span
              className={cn(
                "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-white",
                s.status === "pass" ? "bg-success" : s.status === "fail" ? "bg-danger" : "bg-muted-foreground"
              )}
            >
              {s.status === "pass" ? <Check className="h-3.5 w-3.5" /> : s.status === "fail" ? <X className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">STEP {String(s.id).padStart(2, "0")}</p>
              <p className="text-sm font-medium">{s.name}</p>
              <p className="break-words font-mono text-xs text-muted-foreground">
                <Highlight text={s.detail} />
              </p>
            </div>
            <span className="font-mono text-xs text-muted-foreground">{s.durationMs} ms</span>
          </li>
        ))}
      </ol>
      {error ? (
        <div role="alert" className="rounded-lg border border-danger/40 bg-card p-4 text-sm">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-danger">ERROR</p>
          <p className="mt-1 font-mono">
            <Highlight text={error} />
          </p>
        </div>
      ) : null}
    </div>
  );
}
