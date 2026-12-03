/** Gráfica de líneas en SVG puro (sin dependencias), renderizable en servidor. Estética de telemetría. */
export type Series = { name: string; color: string; points: { x: number; y: number; label?: string }[]; dashed?: boolean };

const PALETTE = ["#B7F000", "#3DA9FC", "#FFB020", "#FF4D4D", "#FFFFFF", "#9AA0A6"];
export const seriesColor = (i: number) => PALETTE[i % PALETTE.length];

export function LineChart({
  series,
  height = 260,
  yFormat = (v: number) => String(v),
  xFormat = (v: number) => String(v),
  xTitle,
  yTitle,
  ariaLabel,
}: {
  series: Series[];
  height?: number;
  yFormat?: (v: number) => string;
  xFormat?: (v: number) => string;
  xTitle?: string;
  yTitle?: string;
  ariaLabel: string;
}) {
  const all = series.flatMap((s) => s.points);
  if (!all.length) return <p className="py-10 text-center text-sm text-graphite-400">Sin datos suficientes para la gráfica.</p>;
  const W = 800;
  const H = height;
  const pad = { l: 72, r: 34, t: 14, b: xTitle ? 42 : 28 };
  let minY = Math.min(...all.map((p) => p.y));
  let maxY = Math.max(...all.map((p) => p.y));
  if (minY === maxY) {
    minY -= 1;
    maxY += 1;
  }
  const spanY = maxY - minY;
  minY -= spanY * 0.08;
  maxY += spanY * 0.08;
  let minX = Math.min(...all.map((p) => p.x));
  let maxX = Math.max(...all.map((p) => p.x));
  if (minX === maxX) {
    minX -= 1;
    maxX += 1;
  }
  const sx = (x: number) => pad.l + ((x - minX) / (maxX - minX)) * (W - pad.l - pad.r);
  const sy = (y: number) => pad.t + (1 - (y - minY) / (maxY - minY)) * (H - pad.t - pad.b);
  const yTicks = Array.from({ length: 5 }, (_, i) => minY + ((maxY - minY) * i) / 4);
  const xVals = [...new Set(all.map((p) => p.x))].sort((a, b) => a - b);
  const step = Math.max(1, Math.ceil(xVals.length / 10));
  const xTicks = xVals.filter((_, i) => i % step === 0);

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={ariaLabel}>
        <rect x={pad.l} y={pad.t} width={W - pad.l - pad.r} height={H - pad.t - pad.b} fill="#0B0C0D" stroke="#2A2D31" />
        {yTicks.map((t, i) => (
          <g key={i}>
            <line x1={pad.l} x2={W - pad.r} y1={sy(t)} y2={sy(t)} stroke="#2A2D31" strokeDasharray="2 4" />
            <text x={pad.l - 8} y={sy(t) + 4} textAnchor="end" fontSize="11" fill="#9AA0A6" fontFamily="JetBrains Mono, monospace">
              {yFormat(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} x={sx(t)} y={H - pad.b + 16} textAnchor="middle" fontSize="11" fill="#9AA0A6" fontFamily="JetBrains Mono, monospace">
            {xFormat(t)}
          </text>
        ))}
        {xTitle && (
          <text x={(W + pad.l) / 2} y={H - 6} textAnchor="middle" fontSize="10" fill="#6B7178" letterSpacing="2">
            {xTitle.toUpperCase()}
          </text>
        )}
        {yTitle && (
          <text x={12} y={pad.t + 4} fontSize="10" fill="#6B7178" letterSpacing="2">
            {yTitle.toUpperCase()}
          </text>
        )}
        {series.map((s, si) => {
          const pts = [...s.points].sort((a, b) => a.x - b.x);
          return (
            <g key={si}>
              <polyline fill="none" stroke={s.color} strokeWidth={2.2} strokeDasharray={s.dashed ? "6 5" : undefined} strokeLinejoin="round" points={pts.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ")} />
              {pts.map((p, i) => (
                <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={3.2} fill="#111315" stroke={s.color} strokeWidth={2}>
                  <title>{`${s.name} · ${p.label ?? xFormat(p.x)}: ${yFormat(p.y)}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>
      {series.length > 1 && (
        <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-graphite-300">
          {series.map((s, i) => (
            <span key={i} className="inline-flex items-center gap-1.5">
              <span className="inline-block h-[3px] w-4" style={{ background: s.color }} />
              {s.name}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}

/** Barras horizontales de diferencias (positivo = más lento) */
export function DeltaBars({ items, format }: { items: { label: string; delta: number | null }[]; format: (v: number) => string }) {
  const max = Math.max(1, ...items.map((i) => Math.abs(i.delta ?? 0)));
  return (
    <ul className="space-y-2">
      {items.map((it) => (
        <li key={it.label} className="grid grid-cols-[72px_1fr_88px] items-center gap-3 text-sm">
          <span className="channel">{it.label}</span>
          <span className="relative h-3 rounded-sm bg-ink">
            <span className="absolute inset-y-0 left-1/2 w-px bg-graphite-500" />
            {it.delta != null && (
              <span
                className={`absolute inset-y-0 ${it.delta < 0 ? "right-1/2 bg-lime" : "left-1/2 bg-signal-red"}`}
                style={{ width: `${(Math.abs(it.delta) / max) * 50}%` }}
              />
            )}
          </span>
          <span className={`num text-right ${it.delta == null ? "text-graphite-400" : it.delta < 0 ? "text-lime" : it.delta > 0 ? "text-signal-red" : ""}`}>{it.delta == null ? "—" : format(it.delta)}</span>
        </li>
      ))}
    </ul>
  );
}
