import { useCallback, useEffect, useState } from "react";
import TrafficChart from "./TrafficChart.jsx";

const BREAKDOWNS = [
  { key: "referrers", label: "Referrers" },
  { key: "utmSources", label: "UTM Sources" },
  { key: "countries", label: "Countries" },
  { key: "cities", label: "Cities" },
  { key: "devices", label: "Devices" },
  { key: "browsers", label: "Browsers" },
  { key: "os", label: "Operating Systems" },
];

function formatDuration(sec) {
  if (!sec || sec < 1) return "0s";
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function formatTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Delta({ value }) {
  if (value === null || value === undefined) return null;
  const positive = value >= 0;
  return (
    <span
      className={`font-jetbrains text-[10px] tracking-[0.14em] ${positive ? "text-emerald-400" : "text-red-400"}`}
    >
      {positive ? "▲" : "▼"} {Math.abs(value)}% <span className="text-text-muted">vs prev</span>
    </span>
  );
}

function KpiCard({ label, value, sub, delta }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0a0a0c] p-4 md:p-5">
      <p className="font-jetbrains text-[9px] uppercase tracking-[0.24em] text-text-muted">{label}</p>
      <p className="mt-2 font-heading text-3xl font-bold leading-none text-text-primary tabular-nums">
        {value}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {sub && <span className="font-body text-[11px] text-text-secondary">{sub}</span>}
        <Delta value={delta} />
      </div>
    </div>
  );
}

function Panel({ title, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-white/10 bg-[#0a0a0c] p-4 md:p-6 ${className}`}>
      <h3 className="mb-4 font-jetbrains text-[10px] font-medium uppercase tracking-[0.28em] text-text-muted">
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function AnalyticsTab({ range, refreshKey, onUnauthorized }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State is only set in async continuations (never synchronously in the
  // effect), keeping the fetch pattern lint-clean like AdminPage's /me check.
  const runFetch = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/analytics?range=${range}`, { credentials: "same-origin" });
      if (res.status === 401 || res.status === 403) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to load analytics.");
      setData(json);
    } catch (err) {
      setError(err.message || "Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  }, [range, onUnauthorized]);

  useEffect(() => {
    const id = setTimeout(runFetch, 0);
    return () => clearTimeout(id);
  }, [runFetch, refreshKey]);

  const load = () => {
    setLoading(true);
    setError("");
    runFetch();
  };

  if (loading && !data) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6" aria-busy="true" aria-label="Loading analytics">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
        ))}
        <div className="col-span-full h-72 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0a0a0c] p-8 text-center">
        <p className="font-body text-sm text-red-400" role="alert">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 rounded-full border border-white/15 px-4 py-2 font-jetbrains text-[10px] uppercase tracking-[0.2em] text-text-secondary transition-colors hover:border-accent/50 hover:text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { summary, trafficSeries, funnel, sections, topClicks, recentSessions } = data;
  const isEmpty = summary.uniqueVisitors === 0 && summary.pageviews === 0 && summary.messagesCount === 0;
  const funnelTop = funnel?.[0]?.value || 0;

  return (
    <div className="space-y-4 md:space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Unique Visitors" value={summary.uniqueVisitors} delta={summary.deltas?.visitors} />
        <KpiCard label="Pageviews" value={summary.pageviews} delta={summary.deltas?.pageviews} />
        <KpiCard label="Avg Duration" value={formatDuration(summary.avgDurationSec)} />
        <KpiCard label="Avg Scroll Depth" value={`${Math.round(summary.avgScrollPct)}%`} />
        <KpiCard label="Engaged Sessions" value={summary.engagedSessions} />
        <KpiCard
          label="Messages"
          value={summary.messagesCount}
          sub={`${summary.conversionRate}% conversion`}
        />
      </div>

      {isEmpty && (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center">
          <p className="font-body text-sm text-text-secondary">
            No traffic recorded in this range yet. Visits from your own admin browser and bots are excluded by design.
          </p>
        </div>
      )}

      <Panel title={`Traffic — Last ${trafficSeries.length} days`}>
        <TrafficChart series={trafficSeries} />
      </Panel>

      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
        {/* Recruiter funnel */}
        <Panel title="Recruiter Funnel">
          <div className="space-y-4">
            {(funnel || []).map((step, i) => {
              const pctOfFirst = funnelTop > 0 ? Math.min(100, (step.value / funnelTop) * 100) : 0;
              const prev = i > 0 ? funnel[i - 1].value : null;
              const stepConv = prev ? Math.round((step.value / prev) * 100) : null;
              return (
                <div key={step.label}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="font-body text-[13px] text-text-primary">
                      <span className="mr-2 font-jetbrains text-[10px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                      {step.label}
                    </span>
                    <span className="font-jetbrains text-[11px] text-text-secondary tabular-nums">
                      {step.value}
                      {stepConv !== null && i > 0 && (
                        <span className="ml-2 text-text-muted">· {stepConv}% step</span>
                      )}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
                      style={{ width: `${pctOfFirst}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        {/* Section reach */}
        <Panel title="Section Reach (% of sessions)">
          <div className="space-y-3.5">
            {(sections || []).map((row) => (
              <div key={row.section} className="flex items-center gap-3">
                <span className="w-20 shrink-0 font-jetbrains text-[10px] uppercase tracking-[0.18em] text-text-secondary">
                  {row.section}
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-white/70 transition-[width] duration-500 ease-out"
                    style={{ width: `${Math.min(100, row.pct)}%` }}
                  />
                </div>
                <span className="w-16 shrink-0 text-right font-jetbrains text-[11px] text-text-secondary tabular-nums">
                  {row.sessions} · {row.pct}%
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Top clicks */}
      <Panel title="Top Clicked Links">
        {topClicks?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] font-jetbrains text-[9px] uppercase tracking-[0.2em] text-text-muted">
                  <th className="pb-2 pr-4 font-medium">Target</th>
                  <th className="pb-2 pr-4 font-medium">Label</th>
                  <th className="pb-2 pr-4 text-right font-medium">Clicks</th>
                  <th className="pb-2 text-right font-medium">Sessions</th>
                </tr>
              </thead>
              <tbody>
                {topClicks.map((row, i) => (
                  <tr key={`${row.target}-${row.label}-${i}`} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-2.5 pr-4 font-jetbrains text-[12px] text-accent">{row.target}</td>
                    <td className="py-2.5 pr-4 font-body text-[13px] text-text-primary">{row.label || "—"}</td>
                    <td className="py-2.5 pr-4 text-right font-jetbrains text-[12px] text-text-primary tabular-nums">{row.clicks}</td>
                    <td className="py-2.5 text-right font-jetbrains text-[12px] text-text-secondary tabular-nums">{row.uniqueSessions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="font-body text-sm text-text-muted">No clicks recorded in this range yet.</p>
        )}
      </Panel>

      {/* Breakdown grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6">
        {BREAKDOWNS.map(({ key, label }) => {
          const rows = data[key] || [];
          return (
            <Panel key={key} title={label}>
              {rows.length ? (
                <ul className="space-y-2">
                  {rows.map((row) => (
                    <li key={row.value} className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate font-body text-[13px] text-text-primary">{row.value}</span>
                      <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-jetbrains text-[10px] text-text-secondary tabular-nums">
                        {row.count}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-[13px] text-text-muted">—</p>
              )}
            </Panel>
          );
        })}
      </div>

      {/* Recent sessions */}
      <Panel title="Recent Sessions (Anonymous)">
        {recentSessions?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] font-jetbrains text-[9px] uppercase tracking-[0.2em] text-text-muted">
                  <th className="pb-2 pr-4 font-medium">Session</th>
                  <th className="pb-2 pr-4 font-medium">Location</th>
                  <th className="pb-2 pr-4 font-medium">Browser / OS</th>
                  <th className="pb-2 pr-4 font-medium">Device</th>
                  <th className="pb-2 pr-4 font-medium">Duration</th>
                  <th className="pb-2 pr-4 font-medium">Scroll</th>
                  <th className="pb-2 pr-4 font-medium">Key Actions</th>
                  <th className="pb-2 font-medium">Last Active</th>
                </tr>
              </thead>
              <tbody>
                {recentSessions.map((s) => (
                  <tr key={s.sessionTag + String(s.lastActive)} className="border-b border-white/[0.04] align-top last:border-0">
                    <td className="py-2.5 pr-4 font-jetbrains text-[12px] text-accent">#{s.sessionTag}</td>
                    <td className="py-2.5 pr-4 font-body text-[13px] text-text-primary">
                      {s.city}
                      <span className="text-text-muted">, {s.country}</span>
                    </td>
                    <td className="py-2.5 pr-4 font-body text-[13px] text-text-secondary">
                      {s.browser} · {s.os}
                    </td>
                    <td className="py-2.5 pr-4 font-jetbrains text-[11px] uppercase tracking-wider text-text-secondary">
                      {s.deviceType}
                    </td>
                    <td className="py-2.5 pr-4 font-jetbrains text-[12px] text-text-primary tabular-nums">
                      {formatDuration(s.durationSec)}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="block h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.08]">
                        <span className="block h-full bg-accent" style={{ width: `${Math.min(100, s.maxScrollPct)}%` }} />
                      </span>
                      <span className="mt-1 block font-jetbrains text-[10px] text-text-muted tabular-nums">{s.maxScrollPct}%</span>
                    </td>
                    <td className="max-w-[220px] py-2.5 pr-4">
                      <span className="font-jetbrains text-[10px] leading-relaxed text-text-secondary">
                        {[...new Set(s.actions || [])].join(" · ")}
                      </span>
                      {s.submittedForm && (
                        <span className="ml-2 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 align-middle font-jetbrains text-[9px] uppercase tracking-[0.16em] text-accent">
                          Form
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap py-2.5 font-jetbrains text-[11px] text-text-muted">
                      {formatTime(s.lastActive)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="font-body text-sm text-text-muted">No sessions recorded in this range yet.</p>
        )}
      </Panel>
    </div>
  );
}
