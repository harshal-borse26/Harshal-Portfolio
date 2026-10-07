import { useEffect, useCallback, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiExternalLink,
  FiGithub,
  FiArrowUpRight,
  FiArrowLeft,
  FiCheckCircle,
  FiLayers,
  FiServer,
  FiDatabase,
  FiCpu,
  FiGlobe,
  FiCopy,
  FiCheck,
} from "react-icons/fi";

/**
 * ProjectModal — Full-Screen Immersive Case Study Page Overlay
 * 
 * Solves:
 * 1. Navbar Stacking Context Flaw:
 *    - Mounted via React createPortal at z-[99999] directly on document.body.
 *    - Completely covers the viewport, ensuring zero collision or overlap with the fixed top navbar.
 * 2. Distraction-Free Immersion:
 *    - Functions as a dedicated, focused Case Study Page.
 *    - Replaces the site navigation with a sleek Case-Study top bar:
 *      [← Back to Projects] | [Title & Status] | [Live Demo ↗] [GitHub] [✕]
 * 3. Editorial Layout:
 *    - Realistic browser mockup window with live URL address bar
 *    - 4-column metrics overview
 *    - Two-column deep dive: Problem/Solution narrative + Architecture + Features + Live Launchpad
 * 4. Effortless Usability:
 *    - Escape key or [← Back to Projects] returns cleanly to the portfolio grid without losing scroll position.
 */
export default function ProjectModal({ project, onClose }) {
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    // Lock body scroll while case study is open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Scroll case study overlay to top on mount
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [handleKeyDown]);

  if (!project) return null;

  const copyUrl = (url) => {
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isLive = project.status === "LIVE";
  const displayUrl = project.live
    ? project.live.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : project.github.replace(/^https?:\/\//, "");

  const modalJSX = (
    <AnimatePresence>
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 z-[99999] overflow-y-auto bg-[#070709] text-text-primary selection:bg-accent selection:text-white"
        style={{ zIndex: 99999 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
      >
        {/* ── 1. Dedicated Case Study Navigation Rail (Replaces Site Navbar) ── */}
        <header className="sticky top-0 z-50 w-full bg-[#0a0a0f]/95 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            {/* Back Button */}
            <button
              onClick={onClose}
              className="group inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-nav font-medium text-text-secondary hover:text-white hover:border-accent/40 hover:bg-accent/[0.06] transition-all"
              aria-label="Back to projects grid"
            >
              <FiArrowLeft
                size={14}
                className="group-hover:-translate-x-1 transition-transform duration-200 text-accent"
              />
              <span className="hidden xs:inline">Back to Projects</span>
              <span className="text-[10px] text-text-muted px-1.5 py-0.5 rounded border border-white/10 bg-white/[0.02] hidden sm:inline">
                ESC
              </span>
            </button>

            {/* Center Breadcrumb & Active Indicator */}
            <div className="hidden md:flex items-center gap-2.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-nav font-semibold text-white tracking-wide truncate">
                {project.title}
              </span>
              <span className="text-white/20">/</span>
              <span className="text-[11px] font-nav text-text-muted uppercase tracking-wider truncate">
                Case Study
              </span>
            </div>

            {/* Top Right Action Group */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-lg bg-accent text-white text-xs font-nav font-semibold tracking-wider uppercase hover:bg-accent/90 hover:shadow-[0_0_20px_rgba(177,90,43,0.4)] transition-all active:scale-95"
                  title="Launch Deployed Application"
                >
                  <span>Live Demo</span>
                  <FiArrowUpRight size={14} />
                </a>
              )}

              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-nav text-text-secondary hover:text-white hover:border-white/25 transition-all"
                title="View Source on GitHub"
              >
                <FiGithub size={14} />
                <span className="hidden sm:inline">Code</span>
              </a>

              <button
                onClick={onClose}
                className="p-2 rounded-lg border border-white/10 bg-white/[0.03] text-text-muted hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close Case Study"
                title="Close"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* ── 2. Case Study Hero Presentation ── */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8 sm:mb-12"
          >
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-body uppercase tracking-[0.2em] font-medium border border-accent/40 bg-accent/10 text-accent">
                {project.category}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-body uppercase tracking-wider border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {project.status}
              </span>
            </div>

            <h1
              id="case-study-title"
              className="text-3xl sm:text-5xl md:text-6xl font-heading font-bold text-white tracking-tight mb-4 leading-tight"
            >
              {project.title}
            </h1>

            <p className="text-base sm:text-lg text-text-secondary font-nav leading-relaxed max-w-3xl font-light">
              {project.shortDescription}
            </p>
          </motion.div>

          {/* ── 3. Realistic Browser Window Mockup ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-12 rounded-2xl border border-white/[0.12] bg-[#0c0c11] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.9)] group"
          >
            {/* macOS Browser Chrome */}
            <div className="px-4 py-3 bg-[#111118] border-b border-white/[0.08] flex items-center justify-between gap-3">
              {/* Traffic Dots */}
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56]/90 border border-[#e0443e]" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e]/90 border border-[#dea123]" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f]/90 border border-[#1aab29]" />
              </div>

              {/* Centered Interactive Address Bar */}
              <div
                onClick={() => copyUrl(project.live || project.github)}
                className="flex items-center justify-center gap-2 px-4 py-1.5 max-w-md w-full rounded-md bg-[#07070a] border border-white/[0.06] text-xs font-body text-text-muted cursor-pointer hover:border-white/20 transition-all select-none"
                title="Click to copy URL"
              >
                <span className="text-emerald-400">🔒</span>
                <span className="text-text-secondary/90 truncate">{displayUrl}</span>
                {copied ? (
                  <FiCheck size={12} className="text-emerald-400 shrink-0 ml-1" />
                ) : (
                  <FiCopy size={12} className="text-text-muted hover:text-white shrink-0 ml-1" />
                )}
              </div>

              {/* Quick Launch Icon */}
              <div className="flex items-center gap-2">
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-muted hover:text-accent transition-colors p-1"
                    title="Open live link"
                  >
                    <FiExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>

            {/* Browser Content / Screenshot Frame */}
            <div className="relative w-full aspect-[16/9] sm:aspect-[16/10] bg-[#050507] overflow-hidden">
              <img
                src={project.image}
                alt={`${project.title} live interface preview`}
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.01]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

              {/* Floating Bottom Action Badge on Preview */}
              {project.live && (
                <div className="absolute bottom-5 right-5 z-20">
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs font-nav font-semibold uppercase tracking-wider bg-black/90 backdrop-blur-md text-white border border-accent/60 hover:border-accent hover:bg-black hover:shadow-[0_0_25px_rgba(177,90,43,0.4)] transition-all active:scale-95 shadow-2xl"
                  >
                    <span>Launch Live Site</span>
                    <FiExternalLink size={13} className="text-accent" />
                  </a>
                </div>
              )}
            </div>
          </motion.div>

          {/* ── 4. Key Metrics Grid ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-14">
            <div className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-white/[0.02]">
              <div className="text-[10px] sm:text-xs uppercase font-body tracking-wider text-text-muted flex items-center gap-1.5">
                <FiGlobe size={13} className="text-accent" />
                <span>Status</span>
              </div>
              <div className="text-sm sm:text-base font-semibold font-body text-emerald-400 mt-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {project.status === "LIVE" ? "Live Production" : "Active Development"}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-white/[0.02]">
              <div className="text-[10px] sm:text-xs uppercase font-body tracking-wider text-text-muted flex items-center gap-1.5">
                <FiLayers size={13} className="text-accent" />
                <span>Technologies</span>
              </div>
              <div className="text-sm sm:text-base font-semibold font-body text-white mt-2">
                {project.technologies.length} Stack Items
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-white/[0.02]">
              <div className="text-[10px] sm:text-xs uppercase font-body tracking-wider text-text-muted flex items-center gap-1.5">
                <FiCheckCircle size={13} className="text-accent" />
                <span>Architecture</span>
              </div>
              <div className="text-sm sm:text-base font-semibold font-body text-white mt-2">
                {project.features.length} Core Modules
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-white/[0.02]">
              <div className="text-[10px] sm:text-xs uppercase font-body tracking-wider text-text-muted flex items-center gap-1.5">
                <FiGithub size={13} className="text-accent" />
                <span>Source Code</span>
              </div>
              <div className="text-sm sm:text-base font-semibold font-body text-accent mt-2">
                Public Repository
              </div>
            </div>
          </div>

          {/* ── 5. Two-Column Editorial Deep Dive ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column (8 cols): Overview, Architecture & Features */}
            <div className="lg:col-span-8 space-y-12">
              {/* Detailed Narrative */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-5 bg-accent rounded-full" />
                  <h2 className="text-xs uppercase font-body font-bold tracking-[0.25em] text-accent">
                    01 / Project Overview & Engineering
                  </h2>
                </div>
                <p className="text-base sm:text-[17px] font-nav text-text-secondary leading-relaxed font-light">
                  {project.detailedDescription}
                </p>
              </section>

              {/* Architecture Breakdown */}
              {project.architecture && (
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-5 bg-accent rounded-full" />
                    <h2 className="text-xs uppercase font-body font-bold tracking-[0.25em] text-accent">
                      02 / System Architecture
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Object.entries(project.architecture).map(([layer, tech]) => (
                      <div
                        key={layer}
                        className="p-4 rounded-xl border border-white/[0.08] bg-white/[0.015] flex flex-col gap-1.5 hover:border-white/20 transition-colors"
                      >
                        <span className="text-[10.5px] uppercase font-body tracking-wider text-text-muted flex items-center gap-1.5">
                          {layer.toLowerCase().includes("database") || layer.toLowerCase().includes("data") ? (
                            <FiDatabase size={13} className="text-accent" />
                          ) : layer.toLowerCase().includes("backend") || layer.toLowerCase().includes("compute") ? (
                            <FiServer size={13} className="text-accent" />
                          ) : layer.toLowerCase().includes("ai") ? (
                            <FiCpu size={13} className="text-accent" />
                          ) : (
                            <FiLayers size={13} className="text-accent" />
                          )}
                          {layer}
                        </span>
                        <span className="text-sm font-nav font-semibold text-white">
                          {tech}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Key Capabilities */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-5 bg-accent rounded-full" />
                  <h2 className="text-xs uppercase font-body font-bold tracking-[0.25em] text-accent">
                    03 / Key Capabilities & Engineered Features
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.features.map((feature, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl border border-white/[0.07] bg-white/[0.015] flex items-start gap-3 text-xs sm:text-[13px] font-nav text-text-secondary leading-snug"
                    >
                      <FiCheckCircle size={15} className="text-accent shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column (4 cols): Sticky Action Launchpad & Stack */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              {/* Launchpad Card */}
              <div className="p-6 rounded-2xl border border-white/[0.12] bg-[#0c0c11] shadow-xl space-y-5">
                <div>
                  <h3 className="text-base font-nav font-bold text-white tracking-tight">
                    Experience Project Live
                  </h3>
                  <p className="text-xs text-text-muted font-nav mt-1 leading-relaxed">
                    Test the deployed production app or inspect the verified repository code.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent text-white text-xs font-nav font-semibold tracking-wider uppercase hover:bg-accent/90 hover:shadow-[0_0_24px_rgba(177,90,43,0.4)] transition-all active:scale-95"
                    >
                      <span>Launch Live Application</span>
                      <FiArrowUpRight size={14} />
                    </a>
                  )}

                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/10 bg-white/[0.03] text-xs font-nav font-medium text-text-secondary hover:text-white hover:border-white/25 transition-all"
                  >
                    <FiGithub size={14} />
                    <span>View GitHub Repository</span>
                  </a>
                </div>
              </div>

              {/* Technologies Breakdown */}
              <div className="p-6 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-4">
                <h3 className="text-xs uppercase font-body font-bold tracking-[0.2em] text-accent">
                  Full Technology Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] text-xs font-body text-text-secondary hover:border-accent/50 hover:text-white hover:bg-accent/[0.04] transition-all"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Project Metadata Specs */}
              <div className="p-5 rounded-2xl border border-white/[0.06] bg-white/[0.01] space-y-3 text-xs font-body">
                <div className="flex justify-between py-1 border-b border-white/[0.04]">
                  <span className="text-text-muted uppercase tracking-wider text-[10px]">Type</span>
                  <span className="text-text-primary font-medium">{project.category}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/[0.04]">
                  <span className="text-text-muted uppercase tracking-wider text-[10px]">Access</span>
                  <span className="text-emerald-400 font-medium">Public Deployed</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-text-muted uppercase tracking-wider text-[10px]">Deployment</span>
                  <span className="text-text-secondary font-medium">Production Cloud</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── 6. Bottom Case Study Exit & CTA Banner ── */}
          <footer className="mt-16 pt-10 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left">
              <h4 className="text-base font-nav font-bold text-white">
                Interested in {project.title}?
              </h4>
              <p className="text-xs text-text-muted font-nav">
                Explore the deployed live system or return to the project showcase.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onClose}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs font-nav text-text-secondary hover:text-white hover:border-white/20 transition-all"
              >
                <FiArrowLeft size={14} />
                <span>Return to Projects</span>
              </button>

              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-accent text-white text-xs font-nav font-semibold tracking-wider uppercase hover:bg-accent/90 hover:shadow-[0_0_20px_rgba(177,90,43,0.35)] transition-all active:scale-95"
                >
                  <span>Launch Live Demo</span>
                  <FiArrowUpRight size={14} />
                </a>
              )}
            </div>
          </footer>
        </main>
      </motion.div>
    </AnimatePresence>
  );

  return typeof document !== "undefined"
    ? createPortal(modalJSX, document.body)
    : modalJSX;
}