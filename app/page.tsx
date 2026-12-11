import { CheckConsole } from "@/components/check-console";
import { Findings } from "@/components/findings";
import { FixSection } from "@/components/fix-section";
import { OutputSection } from "@/components/output-section";
import { StepSection } from "@/components/step-section";
import { Highlight } from "@/components/step-result-list";
import { WindowFrame, FloatingCard, Glow, GridBackdrop } from "@/components/ui/decor";
import { Check, X } from "lucide-react";
import { stepNames } from "@/lib/data";

const ERR = "Cannot generate PDF preview for ..docx file";

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden">
        <GridBackdrop />
        <Glow className="-top-20 right-0" tone="accent" />
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-14 lg:grid-cols-2 lg:items-center">
          <div className="grid gap-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Docx Doctor</p>
            <h1 className="font-display text-5xl font-semibold leading-tight">
              Find the dot. Fix the <em className="text-accent">convert</em>.
            </h1>
            <p className="text-lg text-muted-foreground">Run your docx key through every handler step on 7.3.0 and see exactly where it breaks and why.</p>
            <CheckConsole />
          </div>
          <div className="relative grid gap-4 pb-0 lg:pb-24">
            <WindowFrame title="handler.mjs" live="running" dark>
              <ol className="grid gap-2 text-sm">
                {stepNames.map((n, i) => (
                  <li key={n} style={{ animationDelay: `${i * 150}ms` }} className="animate-fade-up flex items-center gap-3">
                    <span className={i === 5 ? "grid h-5 w-5 place-items-center rounded-full bg-danger" : i < 5 ? "grid h-5 w-5 place-items-center rounded-full bg-success" : "h-5 w-5 rounded-full border border-white/30"}>
                      {i === 5 ? <X className="h-3 w-3" /> : i < 5 ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <span>{i + 1} {n}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 rounded bg-white/5 p-3 font-mono text-xs text-white/80">
                <Highlight text={ERR} />
              </p>
            </WindowFrame>
            <FloatingCard className="static w-full max-w-xs justify-self-end lg:absolute lg:-bottom-2 lg:right-0 lg:w-64">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">7.2.0 vs 7.3.0</p>
              <p className="mt-1 font-mono text-xs">7.2.0: <span className="rounded bg-muted px-1">document.docx</span></p>
              <p className="mt-1 font-mono text-xs">7.3.0: <span className="rounded bg-muted px-1">/tmp/document.docx</span></p>
            </FloatingCard>
          </div>
        </div>
      </section>
      <StepSection />
      <Findings />
      <FixSection />
      <OutputSection />
    </main>
  );
}
