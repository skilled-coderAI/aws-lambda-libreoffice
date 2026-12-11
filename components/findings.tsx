import { findings } from "@/lib/data";
import { Eyebrow } from "@/components/ui/decor";

export function Findings() {
  return (
    <section className="reveal mx-auto max-w-6xl px-6 py-14">
      <Eyebrow>Findings</Eyebrow>
      <h2 className="mt-3 font-display text-3xl font-semibold">Why 7.3.0 says <em className="text-accent">..docx</em></h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {findings.map((f) => (
          <article key={f.id} className="rounded-lg border border-border bg-card p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{f.label}</p>
            <h3 className="mt-2 font-display text-lg font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
