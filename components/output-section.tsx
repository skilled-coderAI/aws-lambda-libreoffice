import { Eyebrow } from "@/components/ui/decor";
import { sampleKey, sampleMetadata } from "@/lib/data";

export function OutputSection() {
  const pdfKey = sampleKey.replace(".docx", ".pdf");
  return (
    <section className="mx-auto max-w-6xl px-6 pb-12 pt-14">
      <Eyebrow>Output</Eyebrow>
      <h2 className="mt-3 font-display text-3xl font-semibold">What lands in <em className="text-accent">S3</em></h2>
      <div className="mt-8 grid gap-4 rounded-lg border border-border bg-card p-6 md:grid-cols-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground">Uploaded key</p>
          <p className="mt-2 break-all rounded bg-muted px-2 py-1 font-mono text-xs">{pdfKey}</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground">Metadata carried over</p>
          <ul className="mt-2 grid gap-1 font-mono text-xs">
            {Object.entries(sampleMetadata).map(([k, v]) => (
              <li key={k}>{k}={v}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground">PDF size</p>
          <p className="mt-2 text-2xl font-semibold">184 KB</p>
          <p className="font-mono text-xs text-muted-foreground">application/pdf</p>
        </div>
      </div>
    </section>
  );
}
