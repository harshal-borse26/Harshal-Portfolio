import { lazy, Suspense, useEffect, useRef, useState } from "react";
import Navbar from "./components/layout/Navbar";
import Hero from "./components/sections/Hero";
import Footer from "./components/layout/Footer";
import CustomCursor from "./components/ui/CustomCursor";
import { getHash, getRoute, scrollToSection, subscribe } from "./lib/router";
import { initTracker } from "./lib/tracker";

// Below-the-fold sections are code-split so the initial bundle (Navbar + Hero)
// paints immediately. simple-icons is imported by name only (tree-shaken).
const About = lazy(() => import("./components/sections/About"));
const Projects = lazy(() => import("./components/sections/Projects"));
const Skills = lazy(() => import("./components/sections/Skills/index"));
const Journey = lazy(() => import("./components/sections/Journey"));
const Contact = lazy(() => import("./components/sections/Contact"));
const ConstellationField = lazy(() => import("./components/ui/ConstellationField"));
const ArchivePage = lazy(() => import("./pages/ArchivePage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));

function ArchivePageFallback() {
  return (
    <main
      className="min-h-screen bg-[#050505] text-text-primary px-6 md:px-10 lg:px-12 pt-28 md:pt-32 pb-20"
      aria-busy="true"
      aria-label="Loading photo archive"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 flex items-center justify-between">
          <div className="h-9 w-40 animate-pulse rounded-full border border-border-primary/60 bg-bg-card/60" />
          <div className="h-3 w-24 animate-pulse rounded bg-white/5" />
        </div>
        <div className="mb-4 h-3 w-20 animate-pulse rounded bg-white/5" />
        <div className="mb-4 h-12 w-72 max-w-full animate-pulse rounded bg-white/5" />
        <div className="mb-12 h-4 w-96 max-w-full animate-pulse rounded bg-white/5" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[4/3] animate-pulse rounded-2xl border border-border-primary/60 bg-bg-card/60"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState(getRoute);
  const previousRoute = useRef(route);

  useEffect(() => subscribe(setRoute), []);

  // Privacy-safe analytics: init on idle after first paint so it never
  // competes with LCP. Never runs on /admin.
  useEffect(() => {
    if (route !== "/") return undefined;
    const start = () => initTracker();
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 1200);
    return () => clearTimeout(id);
  }, [route]);

  // /admin is private: noindex + admin title while active, restored on exit.
  useEffect(() => {
    if (route !== "/admin") return undefined;
    const previousTitle = document.title;
    document.title = "Admin | Harshal Borse";
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    const previousContent = meta.getAttribute("content");
    meta.setAttribute("content", "noindex, nofollow");
    return () => {
      document.title = previousTitle;
      if (created) meta.remove();
      else if (previousContent) meta.setAttribute("content", previousContent);
      else meta.removeAttribute("content");
    };
  }, [route]);

  // Fresh loads of `/` always start at the Hero top (never mid-scroll), and
  // manual scroll restoration prevents the browser from resurrecting an old
  // offset when navigating back from /archive.
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (getRoute() === "/" && !getHash()) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    const previous = previousRoute.current;
    previousRoute.current = route;

    if (route === "/archive" || route === "/admin") {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const hash = getHash();
    if (!hash) {
      if (previous !== route) window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const behavior = previous === "/archive" ? "smooth" : "auto";
    let raf1;
    let raf2;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => scrollToSection(hash, behavior));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [route]);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary font-body">
      <CustomCursor />
      {route !== "/admin" && <Navbar />}

      {route === "/admin" ? (
        <Suspense
          fallback={
            <main className="min-h-screen bg-[#050505] flex items-center justify-center" aria-busy="true" aria-label="Loading admin">
              <div className="h-3 w-40 animate-pulse rounded bg-white/5" />
            </main>
          }
        >
          <AdminPage />
        </Suspense>
      ) : route === "/archive" ? (
        <Suspense fallback={<ArchivePageFallback />}>
          <ArchivePage />
        </Suspense>
      ) : (
        <>
          <Hero />

          {/* â”€â”€ Editorial Portfolio Flow with Unified Technical Background â”€â”€ */}
          <div id="content-flow" className="relative bg-[#050505] overflow-x-clip">
            <Suspense fallback={null}>
              <ConstellationField />
            </Suspense>
            <div className="relative z-10">
              <Suspense fallback={null}>
                <About />
              </Suspense>
              <Suspense fallback={null}>
                <Projects />
              </Suspense>
              <Suspense fallback={null}>
                <Skills />
              </Suspense>
              <Suspense fallback={null}>
                <Journey />
              </Suspense>
              <Suspense fallback={null}>
                <Contact />
              </Suspense>
            </div>
          </div>
        </>
      )}

      {route !== "/admin" && <Footer />}
    </div>
  );
}
