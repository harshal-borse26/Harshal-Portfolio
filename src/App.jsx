import { lazy, Suspense, useEffect, useRef, useState } from "react";
import Navbar from "./components/layout/Navbar";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import Projects from "./components/sections/Projects";
import Skills from "./components/sections/Skills/index"; 
import Journey from "./components/sections/Journey";
import Contact from "./components/sections/Contact";
import Footer from "./components/layout/Footer";
import CustomCursor from "./components/ui/CustomCursor";
import ConstellationField from "./components/ui/ConstellationField";
import { getHash, getRoute, scrollToSection, subscribe } from "./lib/router";

const ArchivePage = lazy(() => import("./pages/ArchivePage.jsx"));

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

  useEffect(() => {
    const previous = previousRoute.current;
    previousRoute.current = route;

    if (route === "/archive") {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const hash = getHash();
    if (!hash) {
      if (previous !== route) window.scrollTo({ top: 0, behavior: "auto" });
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
      <Navbar route={route} />

      {route === "/archive" ? (
        <Suspense fallback={<ArchivePageFallback />}>
          <ArchivePage />
        </Suspense>
      ) : (
        <>
          <Hero />

          {/* ── Editorial Portfolio Flow with Unified Technical Background ── */}
          <div id="content-flow" className="relative bg-[#050505] overflow-x-clip">
            <ConstellationField />
            <div className="relative z-10">
              <About />
              <Projects />
              <Skills />
              <Journey />
              <Contact />
            </div>
          </div>
        </>
      )}

      <Footer />
    </div>
  );
}
