"use client";

import * as React from "react";
import { Copy, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/decor";
import { useToast } from "@/components/ui/toast";
import { beforeCode, afterCode } from "@/lib/data";

const safeguards = [
  "PDF exists before upload",
  "Cleanup in every outcome",
  "Content-Type application/pdf",
];

export function FixSection() {
  const toast = useToast();
  async function copy() {
    try {
      await navigator.clipboard.writeText(afterCode);
      toast("Fix copied");
    } catch {
      toast("Could not copy", "error");
    }
  }
  return (
    <section className="reveal mx-auto max-w-6xl px-6 py-14">
      <Eyebrow>Fix</Eyebrow>
      <h2 className="mt-3 font-display text-3xl font-semibold">Pass the full <em className="text-accent">path</em></h2>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <p className="border-b border-border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-danger">Before</p>
          <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs">{beforeCode}</pre>
          <p className="border-t border-border px-4 py-3 text-sm text-muted-foreground">The bare name makes 7.3.0 derive an empty name part, so the message reads <span className="rounded bg-accent px-1 font-mono text-accent-foreground">..docx</span>. No PDF check, no cleanup on failure.</p>
        </div>
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <p className="border-b border-border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-success">After</p>
          <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs">{afterCode}</pre>
        </div>
      </div>
      <ul className="mt-6 flex flex-wrap gap-3">
        {safeguards.map((s) => (
          <li key={s} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm">
            <ShieldCheck className="h-4 w-4 text-primary" /> {s}
          </li>
        ))}
      </ul>
      <Button className="mt-6" onClick={copy}>
        <Copy className="h-4 w-4" /> Copy fix
      </Button>
    </section>
  );
}
