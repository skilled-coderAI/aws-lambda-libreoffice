import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Motion that needs no script: everything here is CSS (the animations are in app/globals.css) and stops for people
 * who ask their system for less motion.
 */

/** Fades its children up when the page loads; `delay` in ms staggers several. */
export function FadeIn({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <div className={cn("animate-fade-up", className)} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Fades a block up as it scrolls into view. */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("reveal", className)}>{children}</div>;
}

/**
 * A band of words or logos scrolling sideways forever (pauses on hover). `tilt` turns it a degree or two, like a
 * ribbon across the page.
 */
export function Marquee({ items, separator = "✳", tilt = false, className }: { items: React.ReactNode[]; separator?: React.ReactNode; tilt?: boolean; className?: string }) {
  const row = items.map((item, i) => (
    <span key={i} className="flex shrink-0 items-center gap-8">
      <span>{item}</span>
      <span aria-hidden="true" className="opacity-60">
        {separator}
      </span>
    </span>
  ));
  // The outer box clips the tilted band, so the page never scrolls sideways.
  return (
    <div className={cn("overflow-hidden", tilt && "py-6")}>
      <div className={cn("overflow-hidden border-y border-border py-4", tilt && "-mx-4 -rotate-1", className)}>
        <div className="flex w-max animate-marquee gap-8 pr-8 text-sm font-semibold uppercase tracking-[0.2em] hover:[animation-play-state:paused]">
          {row}
          <span aria-hidden="true" className="flex gap-8">
            {row}
          </span>
        </div>
      </div>
    </div>
  );
}
