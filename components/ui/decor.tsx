import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Pieces for a page's own look, drawn with CSS instead of stock photos: the window a product mock sits in, a card
 * that floats over it, a soft glow, a grid behind the hero, rings that turn, and a small label above a heading.
 */

/** An app or browser window to draw the product in: dots, a title, an optional "live" badge. Put the mock inside. */
export function WindowFrame({ title, live, dark = false, children, className }: { title?: string; live?: string; dark?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border shadow-2xl", dark ? "border-white/10 bg-neutral-950 text-white" : "border-border bg-card", className)}>
      <div className={cn("flex items-center gap-3 border-b px-4 py-3 text-xs", dark ? "border-white/10 text-white/60" : "border-border text-muted-foreground")}>
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <i className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <i className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </span>
        {title ? <span className="truncate">{title}</span> : null}
        {live ? (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 font-semibold text-accent-foreground">
            <i className="h-1.5 w-1.5 animate-pulse-ring rounded-full bg-accent-foreground" /> {live}
          </span>
        ) : null}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

/** A small card that floats (gently bobbing) over a corner of a visual: a notification, a stat, a review. */
export function FloatingCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("absolute z-10 animate-float rounded-xl border border-border bg-card/95 p-3 text-sm shadow-xl backdrop-blur", className)}>{children}</div>;
}

/** A soft blurred glow in the theme's colour, behind a hero or a visual. Place it with `className` (e.g. "-top-20 right-0"). */
export function Glow({ className, tone = "primary" }: { className?: string; tone?: "primary" | "accent" }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute -z-10 h-80 w-80 rounded-full opacity-40 blur-3xl", tone === "primary" ? "bg-primary" : "bg-accent", className)}
    />
  );
}

/** Faint grid lines that fade out from the middle: a backdrop for a hero section (its parent needs `relative`). */
export function GridBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]",
        className,
      )}
    />
  );
}

/** Two thin rings with a dot travelling round them: a quiet moving accent for a dark call-to-action panel. */
export function Orbits({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute", className)}>
      <div className="relative h-80 w-80">
        <div className="absolute inset-0 rounded-full border border-current opacity-20" />
        <div className="absolute inset-12 rounded-full border border-current opacity-15" />
        <div className="absolute inset-0 animate-orbit">
          <i className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" />
        </div>
      </div>
    </div>
  );
}

/** The small label over a heading: a short line, then words in spaced capitals. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground", className)}>
      <span aria-hidden="true" className="h-px w-8 bg-current" />
      {children}
    </p>
  );
}
