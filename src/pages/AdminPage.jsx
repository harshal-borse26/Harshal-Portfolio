import { useCallback, useEffect, useState } from "react";
import { FiEye, FiEyeOff, FiRefreshCw, FiArrowUpRight } from "react-icons/fi";
import AnalyticsTab from "../components/admin/AnalyticsTab.jsx";
import InboxTab from "../components/admin/InboxTab.jsx";
import { navigate } from "../lib/router";

const RANGES = [
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
  { key: "90d", label: "90d" },
];

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 font-body text-[14px] text-text-primary placeholder:text-text-muted transition-colors focus:border-accent/60 focus:outline-none disabled:opacity-60";

export default function AdminPage() {
  const [authState, setAuthState] = useState("checking"); // checking | out | in
  const [email, setEmail] = useState("");
  const [configError, setConfigError] = useState("");

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Shell
  const [tab, setTab] = useState("analytics");
  const [range, setRange] = useState("30d");
  const [refreshKey, setRefreshKey] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/me", { credentials: "same-origin" })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok) {
          setEmail(json.email || "");
          setAuthState("in");
        } else {
          setAuthState("out");
          if (res.status === 503) setConfigError(json.error || "Admin auth is not configured.");
        }
      })
      .catch(() => {
        if (!cancelled) setAuthState("out");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUnauthorized = useCallback(() => {
    setAuthState("out");
    setPassword("");
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: loginEmail.trim(), password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        let message = json.error || "Invalid credentials.";
        if (res.status === 429) {
          const retry = res.headers.get("Retry-After");
          message = retry
            ? `Too many failed attempts. Try again in ${retry}s.`
            : "Too many failed attempts. Please try again later.";
        }
        throw new Error(message);
      }
      setEmail(json.email || loginEmail.trim());
      setPassword("");
      setAuthState("in");
    } catch (err) {
      setLoginError(err.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
    } catch {
      // Always reset local state.
    }
    setAuthState("out");
    setUnreadCount(0);
    setTab("analytics");
  };

  if (authState === "checking") {
    return (
      <main className="min-h-screen bg-[#050505] flex items-center justify-center" aria-busy="true" aria-label="Loading admin">
        <div className="h-3 w-40 animate-pulse rounded bg-white/5" />
      </main>
    );
  }

  // Single error slot: a fresh submit error takes precedence over the
  // session-check (config) error so duplicate banners never stack.
  const formError = loginError || configError;

  if (authState === "out") {
    return (
      <main className="min-h-screen bg-[#050505] text-text-primary flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0a0a0c] p-6 shadow-2xl shadow-black/60 md:p-8">
          <p className="font-jetbrains text-[10px] uppercase tracking-[0.3em] text-text-muted">
            Harshal Borse <span className="text-accent">//</span> Admin
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold leading-none">
            Sign <span className="text-accent">In</span>
          </h1>
          <div className="mt-4 h-0.5 w-12 bg-accent" />

          <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate={false}>
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block font-jetbrains text-[10px] uppercase tracking-[0.22em] text-text-muted">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                disabled={submitting}
                placeholder="you@example.com"
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block font-jetbrains text-[10px] uppercase tracking-[0.22em] text-text-muted">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  placeholder="••••••••"
                  className={`${inputClassName} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted transition-colors hover:text-white"
                >
                  {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
            </div>

            {formError && (
              <p className="rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 font-body text-[13px] text-red-400" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-accent font-nav text-[12px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing In…" : "Sign In"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="group mt-6 inline-flex items-center gap-1.5 font-jetbrains text-[10px] uppercase tracking-[0.22em] text-text-muted transition-colors hover:text-accent"
          >
            ← Back to Portfolio
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050505] text-text-primary">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10 lg:px-10">
        {/* Header */}
        <header className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-4 md:mb-8">
          <div className="min-w-0">
            <p className="font-jetbrains text-[12px] font-bold uppercase tracking-[0.24em]">
              Harshal Borse <span className="text-accent">//</span> Admin
            </p>
            {email && (
              <p className="mt-1 truncate font-body text-[12px] text-text-muted">{email}</p>
            )}
          </div>

          <nav className="flex items-center gap-2" aria-label="Admin sections">
            {[
              { key: "analytics", label: "Analytics" },
              { key: "inbox", label: "Inbox" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`relative rounded-full border px-4 py-2 font-jetbrains text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  tab === t.key
                    ? "border-accent bg-accent text-white"
                    : "border-white/10 bg-white/[0.03] text-text-secondary hover:border-accent/40 hover:text-white"
                }`}
              >
                {t.label}
                {t.key === "inbox" && unreadCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 font-jetbrains text-[10px] font-bold text-white shadow-lg shadow-accent/40">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {tab === "analytics" && (
              <div className="flex rounded-full border border-white/10 p-0.5" role="tablist" aria-label="Date range">
                {RANGES.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    role="tab"
                    aria-selected={range === r.key}
                    onClick={() => setRange(r.key)}
                    className={`rounded-full px-3 py-1.5 font-jetbrains text-[10px] uppercase tracking-[0.16em] transition-colors ${
                      range === r.key ? "bg-accent text-white" : "text-text-muted hover:text-white"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setRefreshKey((k) => k + 1)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 font-jetbrains text-[10px] uppercase tracking-[0.16em] text-text-secondary transition-colors hover:border-accent/50 hover:text-white"
            >
              <FiRefreshCw size={12} /> Refresh
            </button>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex h-9 items-center gap-1 font-jetbrains text-[10px] uppercase tracking-[0.16em] text-text-muted transition-colors hover:text-accent"
            >
              View Site <FiArrowUpRight size={12} />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center rounded-full border border-white/15 px-3.5 font-jetbrains text-[10px] uppercase tracking-[0.16em] text-text-secondary transition-colors hover:border-red-500/50 hover:text-red-400"
            >
              Sign Out
            </button>
          </div>
        </header>

        {tab === "analytics" ? (
          <AnalyticsTab
            range={range}
            refreshKey={refreshKey}
            onUnauthorized={handleUnauthorized}
          />
        ) : (
          <InboxTab
            refreshKey={refreshKey}
            onUnauthorized={handleUnauthorized}
            onUnreadChange={setUnreadCount}
          />
        )}
      </div>
    </main>
  );
}
