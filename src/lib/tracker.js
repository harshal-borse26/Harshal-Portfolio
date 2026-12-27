import { subscribe } from "./router.js";

// DOM section id -> analytics section name. Hero's section id is "home".
const SECTION_MAP = [
  { domId: "home", section: "hero" },
  { domId: "about", section: "about" },
  { domId: "projects", section: "projects" },
  { domId: "skills", section: "skills" },
  { domId: "journey", section: "journey" },
  { domId: "contact", section: "contact" },
];
const SESSION_KEY = "hb_session_id";

let started = false;
let sessionId = null;
let buffer = [];
let visibleSince = performance.now();
let visibleAccumMs = 0;
let maxScrollPct = 0;
let scrollTicking = false;
let lastSessionEndAt = 0;
const seenSections = new Set();

function safe(fn) {
  try {
    fn();
  } catch {
    // Tracking must never throw or degrade UX.
  }
}

function randomSessionId() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function getOrCreateSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id || !/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
      id = randomSessionId();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return randomSessionId();
  }
}

function normalizedPath() {
  const p = window.location.pathname;
  return (p.length > 1 ? p.replace(/\/+$/, "") : p).slice(0, 120);
}

function flush() {
  safe(() => {
    if (buffer.length === 0) return;
    const events = buffer;
    buffer = [];
    const body = JSON.stringify({ sessionId, events });
    let sent = false;
    if (navigator.sendBeacon) {
      sent = navigator.sendBeacon(
        "/api/analytics/collect",
        new Blob([body], { type: "application/json" })
      );
    }
    if (!sent) {
      fetch("/api/analytics/collect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  });
}

function push(event) {
  safe(() => {
    buffer.push(event);
    if (buffer.length >= 10) flush();
  });
}

function currentDurationMs() {
  return Math.round(
    visibleAccumMs +
      (document.visibilityState === "visible" ? performance.now() - visibleSince : 0)
  );
}

function pushSessionEnd() {
  const now = performance.now();
  if (now - lastSessionEndAt < 1000) return;
  lastSessionEndAt = now;
  push({
    type: "session_end",
    path: normalizedPath(),
    durationMs: currentDurationMs(),
    maxScrollPct: Math.round(maxScrollPct),
  });
}

function parseUtm() {
  const params = new URLSearchParams(window.location.search);
  const get = (k) => (params.get(k) || "").slice(0, 80) || undefined;
  return {
    utmSource: get("utm_source"),
    utmMedium: get("utm_medium"),
    utmCampaign: get("utm_campaign"),
  };
}

function trackArchiveView() {
  if (seenSections.has("archive")) return;
  seenSections.add("archive");
  push({ type: "section_view", section: "archive", path: "/archive" });
}

function trackPageview(withAttribution) {
  if (window.location.pathname.startsWith("/admin")) return;
  const event = { type: "pageview", path: normalizedPath() };
  if (withAttribution) {
    if (document.referrer) event.referrer = document.referrer.slice(0, 300);
    Object.assign(event, parseUtm());
  }
  push(event);
}

function classifyHref(href) {
  try {
    const url = new URL(href, window.location.origin);
    if (/\.pdf($|\?)/i.test(url.pathname) || /resume/i.test(url.pathname)) {
      return { target: "resume_pdf", label: "Resume" };
    }
    if (url.pathname.startsWith("/archive")) return { target: "archive_open", label: "Photo Archive" };
    if (url.protocol === "mailto:") return { target: "email", label: "Email" };
    const host = url.hostname;
    if (host && host !== window.location.hostname) {
      if (host.includes("github.com")) return { target: "github", label: "GitHub" };
      if (host.includes("linkedin.com")) return { target: "linkedin", label: "LinkedIn" };
      return { target: host, label: host };
    }
  } catch {
    // ignore
  }
  return null;
}

export function initTracker() {
  if (started) return;
  started = true;
  safe(() => {
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    if (window.location.pathname.startsWith("/admin")) return;

    sessionId = getOrCreateSessionId();
    visibleSince = performance.now();
    visibleAccumMs = 0;

    // Initial pageview carries UTM + external referrer attribution.
    trackPageview(true);
    if (window.location.pathname.startsWith("/archive")) trackArchiveView();

    // SPA route transitions (e.g. / -> /archive).
    subscribe((route) => {
      const path = window.location.pathname;
      if (path.startsWith("/admin")) return;
      trackPageview(route === "/archive");
      if (route === "/archive") trackArchiveView();
    });

    // Section views — once per session per section. Threshold 0 with a
    // shrunk root so tall sections (Projects) trigger reliably anywhere.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const section = entry.target.dataset.trackSection;
          if (!section || seenSections.has(section)) continue;
          seenSections.add(section);
          push({ type: "section_view", section, path: normalizedPath() });
        }
      },
      { threshold: 0, rootMargin: "-15% 0px -15% 0px" }
    );

    // Sections are lazy-loaded, so (re)scan on DOM mutations to attach the
    // observer to each section as soon as it mounts.
    const observedEls = new Set();
    const scanSections = () => {
      for (const { domId, section } of SECTION_MAP) {
        const el = document.getElementById(domId);
        if (el && !observedEls.has(el)) {
          observedEls.add(el);
          el.dataset.trackSection = section;
          observer.observe(el);
        }
      }
    };
    scanSections();
    const mutationObserver = new MutationObserver(() => scanSections());
    if (document.body) {
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    // Delegated click tracking.
    document.addEventListener(
      "click",
      (e) => {
        safe(() => {
          const tracked = e.target.closest?.("[data-track]");
          if (tracked) {
            push({
              type: "click",
              target: (tracked.getAttribute("data-track") || "").slice(0, 160),
              label: (tracked.getAttribute("data-track-label") || tracked.getAttribute("data-track") || "").slice(0, 100),
              path: normalizedPath(),
            });
            return;
          }
          const anchor = e.target.closest?.("a[href]");
          if (!anchor) return;
          const classified = classifyHref(anchor.getAttribute("href") || "");
          if (classified) push({ type: "click", ...classified, path: normalizedPath() });
        });
      },
      { passive: true }
    );

    // Visible-time accumulation.
    document.addEventListener("visibilitychange", () => {
      safe(() => {
        if (document.visibilityState === "visible") {
          visibleSince = performance.now();
        } else {
          visibleAccumMs += performance.now() - visibleSince;
          pushSessionEnd();
          flush();
        }
      });
    });
    window.addEventListener("pagehide", () => {
      safe(() => {
        pushSessionEnd();
        flush();
      });
    });

    // Max scroll depth, rAF-throttled passive listener.
    window.addEventListener(
      "scroll",
      () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
          scrollTicking = false;
          safe(() => {
            const doc = document.documentElement;
            const total = doc.scrollHeight - window.innerHeight;
            if (total > 0) {
              maxScrollPct = Math.max(maxScrollPct, (window.scrollY / total) * 100);
            }
          });
        });
      },
      { passive: true }
    );
  });
}
