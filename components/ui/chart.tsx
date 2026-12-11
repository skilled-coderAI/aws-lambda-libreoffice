import * as React from "react";

type Point = { label: string; value: number };

/** A bar chart in plain SVG: `<BarChart data={[{ label: "Jan", value: 120 }, …]} />`. */
export function BarChart({ data, height = 220, format = (v: number) => String(v) }: { data: Point[]; height?: number; format?: (v: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const width = Math.max(320, data.length * 56);
  const bar = (width - 40) / Math.max(1, data.length);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Bar chart">
      {data.map((d, i) => {
        const h = ((height - 40) * d.value) / max;
        const x = 20 + i * bar + bar * 0.15;
        return (
          <g key={d.label}>
            <rect x={x} y={height - 24 - h} width={bar * 0.7} height={h} rx={4} className="fill-primary" />
            <text x={x + bar * 0.35} y={height - 8} textAnchor="middle" className="fill-muted-foreground text-[11px]">
              {d.label}
            </text>
            <text x={x + bar * 0.35} y={height - 30 - h} textAnchor="middle" className="fill-foreground text-[11px]">
              {format(d.value)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** A line chart in plain SVG, same data shape as BarChart. */
export function LineChart({ data, height = 220 }: { data: Point[]; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const width = Math.max(320, data.length * 56);
  const step = (width - 40) / Math.max(1, data.length - 1);
  const points = data.map((d, i) => [20 + i * step, height - 24 - ((height - 40) * d.value) / max] as const);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Line chart">
      <polyline points={points.map((p) => p.join(",")).join(" ")} className="fill-none stroke-primary" strokeWidth={2.5} />
      {points.map(([x, y], i) => (
        <g key={data[i].label}>
          <circle cx={x} cy={y} r={3.5} className="fill-primary" />
          <text x={x} y={height - 8} textAnchor="middle" className="fill-muted-foreground text-[11px]">
            {data[i].label}
          </text>
        </g>
      ))}
    </svg>
  );
}
