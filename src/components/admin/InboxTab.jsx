import { useCallback, useEffect, useRef, useState } from "react";
import { FiCopy, FiCheck, FiArrowUpRight, FiTrash2 } from "react-icons/fi";

function formatTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const FILTERS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "read", label: "Read" },
];

export default function InboxTab({ refreshKey, onUnauthorized, onUnreadChange }) {
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ status, page: "1", limit: "50" });
      if (q.trim()) params.set("q", q.trim().slice(0, 80));
      const res = await fetch(`/api/admin/messages?${params.toString()}`, {
        credentials: "same-origin",
      });
      if (res.status === 401 || res.status === 403) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to load messages.");
      setItems(json.items || []);
      setTotal(json.total || 0);
      onUnreadChange?.(json.unreadCount ?? 0);
      setSelectedId((prev) =>
        prev && (json.items || []).some((m) => m._id === prev) ? prev : null
      );
    } catch (err) {
      setError(err.message || "Failed to load messages.");
    } finally {
      setLoading(false);
    }
  }, [status, q, onUnauthorized, onUnreadChange]);

  useEffect(() => {
    const id = setTimeout(load, q ? 350 : 0);
    return () => clearTimeout(id);
  }, [load, refreshKey, q]);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    []
  );

  const selected = items.find((m) => m._id === selectedId) || null;

  const handleFilter = (key) => {
    setStatus(key);
    setSelectedId(null);
    setConfirmingDelete(false);
  };

  const toggleRead = async () => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/messages/${selected._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ read: !selected.read }),
      });
      if (res.status === 401 || res.status === 403) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to update message.");
      const updated = json.message;
      setItems((prev) => prev.map((m) => (m._id === updated._id ? updated : m)));
      onUnreadChange?.(json.unreadCount ?? 0);
      if (status !== "all") {
        setItems((prev) => prev.filter((m) => m._id !== updated._id));
        setTotal((t) => Math.max(0, t - 1));
        setSelectedId(null);
      }
    } catch (err) {
      setError(err.message || "Failed to update message.");
    } finally {
      setBusy(false);
    }
  };

  const copyEmail = async () => {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(selected.email);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const deleteMessage = async () => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/messages/${selected._id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.status === 401 || res.status === 403) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to delete message.");
      setItems((prev) => prev.filter((m) => m._id !== selected._id));
      setTotal((t) => Math.max(0, t - 1));
      onUnreadChange?.(json.unreadCount ?? 0);
      setSelectedId(null);
      setConfirmingDelete(false);
    } catch (err) {
      setError(err.message || "Failed to delete message.");
    } finally {
      setBusy(false);
    }
  };

  const actionBtn =
    "inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 font-jetbrains text-[10px] uppercase tracking-[0.16em] text-text-secondary transition-colors hover:border-accent/50 hover:text-white disabled:opacity-50";

  return (
    <div>
      {/* Controls */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-2" role="tablist" aria-label="Message filter">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={status === f.key}
              onClick={() => handleFilter(f.key)}
              className={`rounded-full border px-4 py-2 font-jetbrains text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                status === f.key
                  ? "border-accent bg-accent text-white"
                  : "border-white/10 bg-white/[0.03] text-text-secondary hover:border-accent/40 hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email, or message…"
          aria-label="Search messages"
          className="h-9 min-w-[200px] flex-1 rounded-full border border-white/10 bg-white/[0.03] px-4 font-body text-[13px] text-text-primary placeholder:text-text-muted focus:border-accent/60 focus:outline-none sm:max-w-sm"
        />
        <span className="font-jetbrains text-[10px] uppercase tracking-[0.2em] text-text-muted">
          {total} {total === 1 ? "message" : "messages"}
        </span>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 font-body text-[13px] text-red-400" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[380px_1fr] md:gap-6">
        {/* List */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0c]">
          {loading ? (
            <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading messages">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-white/[0.04]" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="p-8 text-center font-body text-sm text-text-muted">
              No messages match this view yet.
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.05]">
              {items.map((m) => {
                const isSelected = m._id === selectedId;
                return (
                  <li key={m._id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(m._id);
                        setConfirmingDelete(false);
                        setCopied(false);
                      }}
                      aria-current={isSelected ? "true" : undefined}
                      className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                        isSelected ? "bg-accent/[0.08]" : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          m.read ? "bg-white/15" : "bg-accent shadow-[0_0_8px_rgba(166,78,36,0.8)]"
                        }`}
                        aria-label={m.read ? "Read" : "Unread"}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className={`truncate font-body text-[13px] ${m.read ? "text-text-secondary" : "font-semibold text-text-primary"}`}>
                            {m.name}
                          </span>
                          <span className="shrink-0 font-jetbrains text-[10px] text-text-muted">
                            {formatTime(m.createdAt)}
                          </span>
                        </span>
                        <span className="block truncate font-body text-[12px] text-text-muted">{m.email}</span>
                        <span className="mt-0.5 block truncate font-body text-[12px] text-text-secondary/80">
                          {m.message}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Reader */}
        <div className="min-h-[320px] rounded-2xl border border-white/10 bg-[#0a0a0c] p-5 md:p-6">
          {selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-heading text-xl font-bold text-text-primary">{selected.name}</h3>
                  <p className="mt-1 truncate font-body text-[13px] text-text-secondary">{selected.email}</p>
                  <p className="mt-0.5 font-jetbrains text-[10px] uppercase tracking-[0.18em] text-text-muted">
                    {formatTime(selected.createdAt)} · {selected.read ? "Read" : "Unread"}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-1 font-jetbrains text-[9px] uppercase tracking-[0.2em] ${
                    selected.read
                      ? "border-white/10 text-text-muted"
                      : "border-accent/40 bg-accent/10 text-accent"
                  }`}
                >
                  {selected.read ? "Read" : "New"}
                </span>
              </div>

              <p className="mt-5 whitespace-pre-wrap break-words border-t border-white/[0.06] pt-5 font-body text-[14px] leading-relaxed text-text-primary">
                {selected.message}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-5">
                <button type="button" onClick={toggleRead} disabled={busy} className={actionBtn}>
                  {selected.read ? "Mark Unread" : "Mark Read"}
                </button>
                <button type="button" onClick={copyEmail} className={actionBtn}>
                  {copied ? <FiCheck size={13} className="text-emerald-400" /> : <FiCopy size={13} />}
                  {copied ? "Copied" : "Copy Email"}
                </button>
                <a href={`mailto:${selected.email}`} className={actionBtn}>
                  Reply <FiArrowUpRight size={13} />
                </a>

                {confirmingDelete ? (
                  <span className="ml-auto flex items-center gap-2">
                    <span className="font-body text-[12px] text-text-muted">Delete this message?</span>
                    <button
                      type="button"
                      onClick={deleteMessage}
                      disabled={busy}
                      className="inline-flex h-9 items-center rounded-full border border-red-500/50 bg-red-500/10 px-3.5 font-jetbrains text-[10px] uppercase tracking-[0.16em] text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      disabled={busy}
                      className={actionBtn}
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    disabled={busy}
                    className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 font-jetbrains text-[10px] uppercase tracking-[0.16em] text-text-secondary transition-colors hover:border-red-500/50 hover:text-red-400 disabled:opacity-50"
                  >
                    <FiTrash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[260px] items-center justify-center">
              <p className="text-center font-body text-sm text-text-muted">
                Select a message to read it here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
