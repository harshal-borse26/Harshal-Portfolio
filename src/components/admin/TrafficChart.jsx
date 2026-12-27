import { useMemo, useRef, useState } from "react";

const W = 720;
const H = 220;
const PAD = { top: 14, right: 24, bottom: 26, left: 40 };

function formatDateLabel(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
}

export default function TrafficChart({ series = [] }) {
  const [mode, setMode] = useState("area");
  const [hoverIdx, setHoverIdx] = useState(null);
  const wrapRef = useRef(null);

  const model = useMemo(() => {
    const maxVisitors = Math.max(1, ...series.map((s) => s.visitors));
    const maxPageviews = Math.max(1, ...series.map((s) => s.pageviews));
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;
    const n = Math.max(series.length, 1);
    const stepX = series.length > 1 ? innerW / (series.length - 1) : innerW;
    const xAt = (i) => PAD.left + i * stepX;
    const yVisitors = (v) => PAD.top + innerH - (v / maxVisitors) * innerH;
    const yPageviews = (v) => PAD.top + innerH - (v / maxPageviews) * innerH;

    const points = series.map((s, i) => ({
      x: xAt(i),
      visitorsY: yVisitors(s.visitors),
      pageviewsY: yPageviews(s.pageviews),
      barH: (s.visitors / maxVisitors) * innerH,
      barW: Math.max(2, Math.min(22, (innerW / n) * 0.55)),
    }));

    const linePath = (key) =>
      points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p[key].toFixed(1)}`).join(" ");
    const areaPath =
      points.length > 0
        ? `${linePath("visitorsY")} L${points[points.length - 1].x.toFixed(1)},${(PAD.top + innerH).toFixed(1)} L${points[0].x.toFixed(1)},${(PAD.top + innerH).toFixed(1)} Z`
        : "";

    // Unique integer ticks only — deduped so low maxima render [0, 1] or
    // [0, 1, 2] instead of duplicating labels like "1, 1, 0".
    const tickValues = [...new Set([0, Math.round(maxVisitors / 2), maxVisitors])].sort(
      (a, b) => a - b
    );
    const yTicks = tickValues.map((value) => ({
      y: PAD.top + innerH - (value / maxVisitors) * innerH,
      label: value,
    }));

    return { points, linePath, areaPath, yTicks, innerH, maxVisitors };
  }, [series]);

  const handleMove = (e) => {
    const el = wrapRef.current;
    if (!el || series.length === 0) return;
    const rect = el.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const idx = Math.min(series.length - 1, Math.max(0, Math.round(ratio * (series.length - 1))));
    setHoverIdx(idx);
  };

  const hovered = hoverIdx !== null ? series[hoverIdx] : null;
  const hoverPoint = hoverIdx !== null ? model.points[hoverIdx] : null;
  const hoverLeftPct = hoverPoint ? (hoverPoint.x / W) * 100 : 50;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 font-jetbrains text-[10px] uppercase tracking-[0.2em] text-text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" /> Visitors
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-white/35" aria-hidden="true" /> Pageviews
          </span>
        </div>
        <div className="flex rounded-full border border-white/10 p-0.5" role="tablist" aria-label="Chart mode">
          {["area", "bars"].map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1 font-jetbrains text-[10px] uppercase tracking-[0.18em] transition-colors ${
                mode === m ? "bg-accent text-white" : "text-text-muted hover:text-white"
              }`}
            >
              {m === "area" ? "Area" : "Bars"}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={wrapRef}
        className="relative"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Daily traffic chart">
          {model.yTicks.map((tick, i) => (
            <g key={i}>
              <line x1={PAD.left} x2={W - PAD.right} y1={tick.y} y2={tick.y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              <text x={PAD.left - 8} y={tick.y + 3} textAnchor="end" fill="rgba(255,255,255,0.35)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                {tick.label}
              </text>
            </g>
          ))}

          {mode === "area" ? (
            <>
              {model.areaPath && <path d={model.areaPath} fill="rgba(166,78,36,0.16)" />}
              {model.linePath("pageviewsY") && (
                <path d={model.linePath("pageviewsY")} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
              )}
              {model.linePath("visitorsY") && (
                <path d={model.linePath("visitorsY")} fill="none" stroke="#A64E24" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              )}
            </>
          ) : (
            model.points.map((p, i) => (
              <rect
                key={i}
                x={p.x - p.barW / 2}
                y={PAD.top + model.innerH - p.barH}
                width={p.barW}
                height={Math.max(p.barH > 0 ? 2 : 0, p.barH)}
                rx="2"
                fill={hoverIdx === i ? "#C97B4B" : "#A64E24"}
                opacity={hoverIdx === null || hoverIdx === i ? 1 : 0.45}
              />
            ))
          )}

          {hoverPoint && (
            <g pointerEvents="none">
              <line x1={hoverPoint.x} x2={hoverPoint.x} y1={PAD.top} y2={PAD.top + model.innerH} stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
              <circle cx={hoverPoint.x} cy={hoverPoint.visitorsY} r="4" fill="#A64E24" stroke="#050505" strokeWidth="2" />
            </g>
          )}

          {series.map((s, i) =>
            i % Math.ceil(series.length / 6 || 1) === 0 || i === series.length - 1 ? (
              <text
                key={i}
                x={model.points[i]?.x || 0}
                y={H - 8}
                textAnchor={
                  i === series.length - 1 && series.length > 1
                    ? "end"
                    : i === 0
                      ? "start"
                      : "middle"
                }
                fill="rgba(255,255,255,0.35)"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatDateLabel(s.date)}
              </text>
            ) : null
          )}
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-white/10 bg-[#111113] px-3 py-2 shadow-xl shadow-black/60"
            style={{ left: `${Math.min(88, Math.max(12, hoverLeftPct))}%` }}
            role="status"
          >
            <p className="font-jetbrains text-[9px] uppercase tracking-[0.2em] text-text-muted">
              {formatDateLabel(hovered.date)}
            </p>
            <p className="mt-1 font-jetbrains text-[11px] text-text-primary">
              <span className="text-accent">{hovered.visitors}</span> visitors · {hovered.pageviews} pageviews
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
