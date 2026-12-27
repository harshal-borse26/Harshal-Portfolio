const listeners = new Set();

function normalizePath(pathname) {
  if (!pathname || pathname === "/index.html") return "/";
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export function getRoute() {
  const path = normalizePath(window.location.pathname);
  if (path === "/archive") return "/archive";
  if (path === "/admin" || path.startsWith("/admin/")) return "/admin";
  return "/";
}

export function getHash() {
  return window.location.hash.replace(/^#/, "");
}

function emit() {
  const route = getRoute();
  listeners.forEach((listener) => listener(route));
}

export function subscribe(listener) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("popstate", emit);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("popstate", emit);
    }
  };
}

export function navigate(to, { replace = false } = {}) {
  const url = new URL(to, window.location.origin);
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history[replace ? "replaceState" : "pushState"](null, "", next);
  }
  emit();
}

const NAV_OFFSET = 84;

function findSectionElement(sectionId) {
  const targetId = sectionId.toLowerCase();
  return (
    document.getElementById(targetId) ||
    (targetId === "skills" ? document.getElementById("tech") : null) ||
    (targetId === "tech" ? document.getElementById("skills") : null)
  );
}

export function scrollToSection(sectionId, behavior = "smooth") {
  if (!sectionId || sectionId === "home") {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  // Below-fold sections are lazy-loaded, so the target may not exist yet on
  // the first frames after navigation. Poll briefly until it mounts, then
  // scroll with an explicit navbar offset so the eyebrow is never clipped.
  const deadline = performance.now() + 3000;
  const attempt = () => {
    const el = findSectionElement(sectionId);
    if (!el) {
      if (performance.now() < deadline) requestAnimationFrame(attempt);
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
    window.scrollTo({ top: Math.max(0, top), behavior });
  };
  attempt();
}

/**
 * Navigate to a homepage section (or /archive). When already on the homepage,
 * smooth-scrolls in place and updates the hash without a route change.
 * When on /archive (or another route), pushes the homepage URL and lets App
 * scroll once the homepage has rendered.
 */
export function navigateToSection(sectionId) {
  const target = String(sectionId || "home").toLowerCase();

  if (target === "archive") {
    navigate("/archive");
    return;
  }

  const hashPath = target === "home" ? "/" : `/#${target}`;

  if (getRoute() === "/") {
    const currentHash = `#${getHash()}`;
    if ((target === "home" && window.location.hash) || currentHash !== `#${target}`) {
      window.history.replaceState(null, "", hashPath);
    }
    scrollToSection(target, "smooth");
    return;
  }

  navigate(hashPath);
}

/** Start fetching the code-split Archive page chunk ahead of navigation. */
export function preloadArchivePage() {
  return import("../pages/ArchivePage.jsx");
}
