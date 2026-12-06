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
  FiShield,
  FiTerminal,
  FiBox,
  FiMail,
  FiArrowRight,
  FiArrowDown,
  FiZap,
  FiAlertCircle,
  FiActivity,
  FiCheckSquare,
} from "react-icons/fi";

/**
 * Helper to get appropriate icon & meta for architecture layers
 */
function getLayerMeta(layerName) {
  const l = layerName.toLowerCase();
  if (l.includes("database") || l.includes("data") || l.includes("sql") || l.includes("mongo")) {
    return { icon: FiDatabase, label: "Data Persistence", desc: "Structured schemas & documents" };
  }
  if (l.includes("backend") || l.includes("compute") || l.includes("server") || l.includes("lambda")) {
    return { icon: FiServer, label: "Server & Runtime", desc: "RESTful APIs & business logic" };
  }
  if (l.includes("ai") || l.includes("ml") || l.includes("vision") || l.includes("ocr") || l.includes("rekognition")) {
    return { icon: FiCpu, label: "AI & Intelligence", desc: "Model inference & extraction" };
  }
  if (l.includes("auth") || l.includes("jwt") || l.includes("security") || l.includes("bcrypt")) {
    return { icon: FiShield, label: "Security & Auth", desc: "Session guards & RBAC" };
  }
  if (l.includes("api") || l.includes("gateway")) {
    return { icon: FiGlobe, label: "API Gateway", desc: "Routing & traffic control" };
  }
  if (l.includes("storage") || l.includes("s3") || l.includes("bucket") || l.includes("cloudinary")) {
    return { icon: FiBox, label: "Cloud Document Vault", desc: "Resume & media assets" };
  }
  if (l.includes("email") || l.includes("nodemailer") || l.includes("mail")) {
    return { icon: FiMail, label: "Email Dispatcher", desc: "Automated invitation workflows" };
  }
  if (l.includes("orm") || l.includes("prisma") || l.includes("mongoose")) {
    return { icon: FiLayers, label: "Data Modeling", desc: "Schema validation & ORM mapping" };
  }
  return { icon: FiLayers, label: "User Interface", desc: "Component architecture & state" };
}

/**
 * ProjectModal — Interactive Architecture & Case Study Viewport
 * Structured with:
 * 01 Project Overview
 * 02 System Architecture
 * 03 Key Features
 * 04 Tech Stack
 * 05 Project Workflow
 */
export default function ProjectModal({ project, onClose }) {
  const [copied, setCopied] = useState(false);
  const [activeWorkflowIndex, setActiveWorkflowIndex] = useState(null);
  const containerRef = useRef(null);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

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

  return typeof document !== "undefined"
    ? createPortal(
        <AnimatePresence>
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="fixed inset-0 z-[99999] overflow-y-auto bg-[#07070a] text-text-primary selection:bg-accent selection:text-white"
            style={{ zIndex: 99999 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
          >
            {/* ── Ambient Radial Lighting Background ── */}
            <div
              className="fixed top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] pointer-events-none opacity-35 z-0"
              style={{
                background:
                  "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(166, 78, 36, 0.22), transparent 75%)",
              }}
              aria-hidden="true"
            />

            {/* ── Top Glass Navigation Rail ── */}
            <header className="sticky top-0 z-50 w-full bg-[#09090e]/85 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.6)]">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                {/* Left: Back Button */}
                <button
                  onClick={onClose}
                  className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-body font-medium text-zinc-300 hover:text-white hover:border-accent/50 hover:bg-accent/[0.08] transition-all"
                  aria-label="Back to projects"
                >
                  <FiArrowLeft
                    size={14}
                    className="group-hover:-translate-x-1 transition-transform duration-200 text-accent"
                  />
                  <span className="hidden xs:inline">Back to Projects</span>
                  <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[9px] font-body uppercase bg-white/[0.06] text-zinc-400 rounded border border-white/10">
                    ESC
                  </kbd>
                </button>

                {/* Center: Title Breadcrumb */}
                <div className="hidden md:flex items-center gap-2.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)] animate-pulse" />
                  <span className="text-xs font-body font-semibold text-white tracking-wide truncate">
                    {project.title}
                  </span>
                  <span className="text-white/20">/</span>
                  <span className="text-[11px] font-body text-zinc-400 uppercase tracking-widest truncate">
                    Case Study & Architecture
                  </span>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-accent to-[#c96a35] text-white text-xs font-body font-semibold tracking-wider uppercase hover:shadow-[0_0_22px_rgba(177,90,43,0.45)] hover:brightness-110 transition-all active:scale-95"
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
                    className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-body text-zinc-300 hover:text-white hover:border-white/25 hover:bg-white/[0.06] transition-all"
                    title="View GitHub Repository"
                  >
                    <FiGithub size={14} />
                    <span className="hidden sm:inline">Code</span>
                  </a>

                  <button
                    onClick={onClose}
                    className="p-2 rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors"
                    aria-label="Close Case Study"
                  >
                    <FiX size={17} />
                  </button>
                </div>
              </div>
            </header>

            {/* ── Main Content Canvas ── */}
            <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-14">
              {/* Hero Header */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-10 sm:mb-12"
              >
                {/* Metadata Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full text-[10.5px] font-body uppercase tracking-[0.18em] font-medium border border-accent/40 bg-accent/10 text-accent">
                    {project.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-body uppercase tracking-wider border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse" />
                    {project.status === "LIVE" ? "Production Live" : "Active Development"}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-body uppercase tracking-wider border border-white/10 bg-white/[0.02] text-zinc-400">
                    <FiTerminal size={11} className="text-accent" />
                    Verified Public Source
                  </span>
                </div>

                {/* Editorial Title */}
                <h1
                  id="case-study-title"
                  className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold text-white tracking-tight mb-4 leading-[1.1]"
                >
                  {project.title}
                </h1>

                {/* Lead Narrative */}
                <p className="text-base sm:text-lg md:text-xl text-zinc-300 font-body leading-relaxed max-w-3xl font-light">
                  {project.shortDescription}
                </p>
              </motion.div>

              {/* ── macOS Browser Window Mockup (100% Uncropped Showcase) ── */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="mb-14 rounded-2xl border border-white/[0.12] bg-[#0c0c12] overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.85)] group transition-all"
              >
                {/* macOS Browser Chrome */}
                <div className="px-4 py-3 bg-[#111119] border-b border-white/[0.08] flex items-center justify-between gap-3">
                  {/* Traffic Dots */}
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#ff5f56] shadow-[0_0_6px_rgba(255,95,86,0.5)]" />
                    <span className="w-3 h-3 rounded-full bg-[#ffbd2e] shadow-[0_0_6px_rgba(255,189,46,0.4)]" />
                    <span className="w-3 h-3 rounded-full bg-[#27c93f] shadow-[0_0_6px_rgba(39,201,63,0.5)]" />
                  </div>

                  {/* Centered Interactive Address Bar */}
                  <div
                    onClick={() => copyUrl(project.live || project.github)}
                    className="flex items-center justify-center gap-2 px-4 py-1.5 max-w-md w-full rounded-lg bg-[#07070a] border border-white/[0.08] text-xs font-body text-zinc-400 cursor-pointer hover:border-white/20 hover:text-zinc-200 transition-all select-none"
                    title="Click to copy URL"
                  >
                    <span className="text-emerald-400 text-xs">🔒</span>
                    <span className="truncate">{displayUrl}</span>
                    {copied ? (
                      <FiCheck size={12} className="text-emerald-400 shrink-0 ml-1" />
                    ) : (
                      <FiCopy size={12} className="text-zinc-500 hover:text-white shrink-0 ml-1" />
                    )}
                  </div>

                  {/* Quick Launch Link */}
                  <div className="flex items-center gap-2">
                    {project.live && (
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-accent/15 hover:bg-accent text-accent hover:text-white border border-accent/40 text-xs font-body font-medium transition-all"
                        title="Open live website in new tab"
                      >
                        <span>Visit</span>
                        <FiExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Uncropped Screenshot Frame */}
                <div className="relative w-full bg-[#050508] overflow-hidden">
                  <a
                    href={project.live || project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block relative group/preview cursor-pointer"
                    title={`Open ${project.title} live application`}
                  >
                    <img
                      src={project.image}
                      alt={`${project.title} live interface preview`}
                      className="w-full h-auto block select-none"
                      loading="eager"
                    />

                    {/* Subtle Hover Action Pill */}
                    <div className="absolute inset-0 bg-black/0 group-hover/preview:bg-black/25 transition-colors duration-300 flex items-center justify-center pointer-events-none">
                      <span className="opacity-0 group-hover/preview:opacity-100 transition-opacity duration-300 px-5 py-2.5 rounded-full bg-black/90 backdrop-blur-md border border-accent/60 text-white text-xs font-body font-semibold uppercase tracking-wider shadow-2xl flex items-center gap-2">
                        <span>Open Live Application</span>
                        <FiArrowUpRight size={14} className="text-accent" />
                      </span>
                    </div>
                  </a>
                </div>
              </motion.div>

              {/* ── Bento Key Metrics Strip ── */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-16">
                <div className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-white/[0.008] hover:border-white/[0.16] transition-colors">
                  <div className="text-[11px] uppercase font-body tracking-widest text-zinc-400 flex items-center gap-2">
                    <FiGlobe size={13} className="text-accent" />
                    <span>Deployment</span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold font-body text-emerald-400 mt-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse" />
                    {project.status === "LIVE" ? "Production Live" : "Active Preview"}
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-white/[0.008] hover:border-white/[0.16] transition-colors">
                  <div className="text-[11px] uppercase font-body tracking-widest text-zinc-400 flex items-center gap-2">
                    <FiLayers size={13} className="text-accent" />
                    <span>Technologies</span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold font-body text-white mt-2">
                    {project.technologies.length} Stack Tools
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-white/[0.008] hover:border-white/[0.16] transition-colors">
                  <div className="text-[11px] uppercase font-body tracking-widest text-zinc-400 flex items-center gap-2">
                    <FiCheckCircle size={13} className="text-accent" />
                    <span>Architecture</span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold font-body text-white mt-2">
                    {project.features.length} Core Modules
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-white/[0.008] hover:border-white/[0.16] transition-colors">
                  <div className="text-[11px] uppercase font-body tracking-widest text-zinc-400 flex items-center gap-2">
                    <FiGithub size={13} className="text-accent" />
                    <span>Repository</span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold font-body text-accent mt-2">
                    Public GitHub
                  </div>
                </div>
              </div>

              {/* ── Main Case Study & Workflow Deep Dive ── */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Left Column (8 cols): 01 Overview, 02 Architecture, 03 Features, 04 Tech Stack, 05 Workflow */}
                <div className="lg:col-span-8 space-y-16">
                  
                  {/* ── 01 / PROJECT OVERVIEW ── */}
                  <section className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="w-1 h-4 bg-accent rounded-full" />
                        <span className="text-[11px] uppercase font-body font-bold tracking-[0.22em] text-accent">
                          01 // Project Overview
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                        Problem, Context & Strategic Vision
                      </h2>
                    </div>

                    {/* Challenge vs Solution Bento Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* The Problem / Challenge */}
                      <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#0c0c13] hover:border-white/20 transition-all space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                            <FiAlertCircle size={15} />
                          </span>
                          <span className="text-xs uppercase font-body font-bold tracking-wider text-amber-400">
                            The Challenge
                          </span>
                        </div>
                        <p className="text-[13.5px] font-body text-zinc-300 leading-relaxed font-light">
                          {project.challenge || project.shortDescription}
                        </p>
                      </div>

                      {/* The Solution */}
                      <div className="p-5 rounded-2xl border border-accent/25 bg-accent/[0.03] hover:border-accent/40 transition-all space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/40 flex items-center justify-center text-accent">
                            <FiZap size={15} />
                          </span>
                          <span className="text-xs uppercase font-body font-bold tracking-wider text-accent">
                            The Engineering Solution
                          </span>
                        </div>
                        <p className="text-[13.5px] font-body text-zinc-300 leading-relaxed font-light">
                          {project.solution || project.detailedDescription}
                        </p>
                      </div>
                    </div>

                    {/* Full Detailed Description */}
                    <div className="p-5 rounded-2xl border border-white/[0.06] bg-white/[0.015]">
                      <p className="text-[14.5px] font-body text-zinc-300 leading-relaxed font-light">
                        {project.detailedDescription}
                      </p>
                    </div>

                    {/* Key Strategic Highlights */}
                    {project.keyHighlights && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] uppercase font-body tracking-wider text-zinc-500 mr-1">
                          Key Highlights:
                        </span>
                        {project.keyHighlights.map((hl) => (
                          <span
                            key={hl}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-body text-zinc-200 border border-white/10 bg-white/[0.02]"
                          >
                            <FiCheck size={12} className="text-accent" />
                            <span>{hl}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* ── 02 / SYSTEM ARCHITECTURE ── */}
                  <section className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="w-1 h-4 bg-accent rounded-full" />
                        <span className="text-[11px] uppercase font-body font-bold tracking-[0.22em] text-accent">
                          02 // System Architecture
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                        Modular Component Architecture
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-400 font-body mt-1 font-light">
                        Clean separation of concerns spanning the presentation, runtime, persistence, and external service layers.
                      </p>
                    </div>

                    {/* Architecture Layer Breakdown Grid */}
                    {project.architecture && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {Object.entries(project.architecture).map(([layer, tech]) => {
                          const meta = getLayerMeta(layer);
                          const IconComponent = meta.icon;

                          return (
                            <div
                              key={layer}
                              className="p-4 rounded-xl border border-white/[0.08] bg-[#0c0c12] hover:border-accent/40 transition-all flex flex-col gap-1.5 group"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10.5px] uppercase font-body font-semibold tracking-wider text-accent flex items-center gap-1.5">
                                  <IconComponent size={13} className="text-accent" />
                                  {layer}
                                </span>
                                <span className="text-[9.5px] font-body text-zinc-500">
                                  {meta.label}
                                </span>
                              </div>
                              <span className="text-sm font-body font-bold text-white group-hover:text-accent transition-colors truncate">
                                {tech}
                              </span>
                              <span className="text-[11px] font-body text-zinc-400 truncate">
                                {meta.desc}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {/* ── 03 / KEY FEATURES ── */}
                  <section className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="w-1 h-4 bg-accent rounded-full" />
                        <span className="text-[11px] uppercase font-body font-bold tracking-[0.22em] text-accent">
                          03 // Key Features
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                        Core Functional Modules & Capabilities
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-400 font-body mt-1 font-light">
                        Vetted capabilities engineered and verified in this application.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {project.features.map((feature, i) => (
                        <div
                          key={i}
                          className="p-3.5 rounded-xl border border-white/[0.07] bg-[#0d0d14] hover:border-accent/30 hover:bg-[#101018] transition-all flex items-start gap-3 text-xs sm:text-[13px] font-body text-zinc-200 leading-snug group"
                        >
                          <span className="w-5 h-5 rounded-md bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-accent group-hover:text-white transition-colors">
                            <FiCheck size={11} className="text-accent group-hover:text-white" />
                          </span>
                          <span className="font-medium group-hover:text-white transition-colors">
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* ── 04 / TECH STACK ── */}
                  <section className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="w-1 h-4 bg-accent rounded-full" />
                        <span className="text-[11px] uppercase font-body font-bold tracking-[0.22em] text-accent">
                          04 // Tech Stack
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                        Technologies, Frameworks & Libraries
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-400 font-body mt-1 font-light">
                        Complete technical stack leveraged across client, backend, data, and third-party integrations.
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#0c0c12] space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                        <span className="text-xs uppercase font-body font-semibold tracking-wider text-zinc-300">
                          Verified Toolchain
                        </span>
                        <span className="text-xs font-body text-accent">
                          {project.technologies.length} Technologies
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] text-xs font-body text-zinc-200 hover:border-accent/60 hover:text-white hover:bg-accent/[0.08] transition-all"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </section>

                  {/* ── 05 / PROJECT WORKFLOW ── */}
                  <section className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="w-1 h-4 bg-accent rounded-full" />
                        <span className="text-[11px] uppercase font-body font-bold tracking-[0.22em] text-accent">
                          05 // Project Workflow
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                        End-to-End Execution Pipeline
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-400 font-body mt-1 font-light">
                        Trace the complete lifecycle of data and interaction from discovery to coordination.
                      </p>
                    </div>

                    {/* Visual Workflow Pipeline Track */}
                    {project.workflow && (
                      <div className="relative space-y-3">
                        {project.workflow.map((item, idx) => {
                          const isLast = idx === project.workflow.length - 1;
                          const isHovered = activeWorkflowIndex === idx;

                          return (
                            <div key={item.step} className="relative">
                              {/* Workflow Step Card */}
                              <div
                                onMouseEnter={() => setActiveWorkflowIndex(idx)}
                                onMouseLeave={() => setActiveWorkflowIndex(null)}
                                className={`p-4 sm:p-5 rounded-2xl border transition-all duration-300 bg-[#0d0d14] relative z-10 ${
                                  isHovered
                                    ? "border-accent shadow-[0_8px_30px_rgba(177,90,43,0.18)] translate-x-1"
                                    : "border-white/[0.08] hover:border-white/20"
                                }`}
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2.5">
                                  {/* Step Badge & Title */}
                                  <div className="flex items-center gap-3">
                                    <span className="w-7 h-7 rounded-lg bg-accent/15 border border-accent/30 text-accent font-body text-xs font-bold flex items-center justify-center shrink-0">
                                      {item.step}
                                    </span>
                                    <div>
                                      <span className="text-[10px] uppercase font-body tracking-widest text-zinc-500 block">
                                        {item.phase}
                                      </span>
                                      <h3 className="text-sm sm:text-base font-body font-bold text-white leading-tight">
                                        {item.title}
                                      </h3>
                                    </div>
                                  </div>

                                  {/* Layer Badge & Tech Chip */}
                                  <div className="flex items-center gap-2 self-start sm:self-auto">
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-body font-medium border border-white/10 bg-white/[0.03] text-zinc-400">
                                      {item.badge}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-body text-accent border border-accent/30 bg-accent/[0.06]">
                                      {item.tech}
                                    </span>
                                  </div>
                                </div>

                                {/* Plain English Explanation */}
                                <p className="text-xs sm:text-[13.5px] font-body text-zinc-300 leading-relaxed font-light pl-0 sm:pl-10">
                                  {item.description}
                                </p>
                              </div>

                              {/* Connecting Directional Indicator */}
                              {!isLast && (
                                <div className="flex items-center justify-center py-1 text-accent/60">
                                  <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/[0.02] border border-white/[0.06] text-[10px] font-body text-zinc-500">
                                    <span>flows to next stage</span>
                                    <FiArrowDown size={11} className="text-accent animate-bounce" />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </div>

                {/* Right Column (4 cols): Sticky Launchpad & Tech Specs */}
                <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                  {/* Launchpad Card */}
                  <div className="p-6 rounded-2xl border border-accent/30 bg-gradient-to-b from-[#141420] to-[#0c0c14] shadow-2xl space-y-5 relative overflow-hidden">
                    <div
                      className="absolute top-0 right-0 w-36 h-36 bg-accent/10 rounded-full blur-2xl pointer-events-none"
                      aria-hidden="true"
                    />

                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse" />
                        <span className="text-[10px] uppercase font-body tracking-widest text-emerald-400 font-semibold">
                          Live Production Build
                        </span>
                      </div>
                      <h3 className="text-lg font-heading font-bold text-white tracking-tight">
                        Experience Application
                      </h3>
                      <p className="text-xs text-zinc-400 font-body mt-1 leading-relaxed">
                        Test the deployed production app or inspect verified source code on GitHub.
                      </p>
                    </div>

                    <div className="space-y-2.5 relative z-10">
                      {project.live && (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-accent to-[#c96a35] text-white text-xs font-body font-semibold tracking-wider uppercase hover:shadow-[0_0_24px_rgba(177,90,43,0.45)] hover:brightness-110 transition-all active:scale-95"
                        >
                          <span>Launch Live Application</span>
                          <FiArrowUpRight size={14} />
                        </a>
                      )}

                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/10 bg-white/[0.03] text-xs font-body font-medium text-zinc-300 hover:text-white hover:border-white/25 hover:bg-white/[0.06] transition-all"
                      >
                        <FiGithub size={14} />
                        <span>View GitHub Repository</span>
                      </a>
                    </div>
                  </div>

                  {/* Clean Specifications Box */}
                  <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#0c0c12] space-y-3.5 text-xs font-body">
                    <div className="space-y-1 pb-3 border-b border-white/[0.05]">
                      <span className="text-zinc-500 uppercase tracking-widest text-[9.5px] block">
                        Architecture Type
                      </span>
                      <span className="text-zinc-200 font-medium block leading-snug">
                        {project.category}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-white/[0.05]">
                      <span className="text-zinc-500 uppercase tracking-widest text-[9.5px]">
                        Access
                      </span>
                      <span className="text-emerald-400 font-medium flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                        Public Deployed
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1">
                      <span className="text-zinc-500 uppercase tracking-widest text-[9.5px]">
                        Deployment
                      </span>
                      <span className="text-zinc-300 font-medium">
                        Cloud Native
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Bottom Editorial Exit Banner ── */}
              <footer className="mt-16 pt-10 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-1 text-center md:text-left">
                  <h4 className="text-lg font-heading font-bold text-white">
                    Interested in {project.title}?
                  </h4>
                  <p className="text-xs text-zinc-400 font-body">
                    Explore the deployed live application or return to the project showcase.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={onClose}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs font-body text-zinc-300 hover:text-white hover:border-white/20 transition-all"
                  >
                    <FiArrowLeft size={14} />
                    <span>Return to Projects</span>
                  </button>

                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-accent to-[#c96a35] text-white text-xs font-body font-semibold tracking-wider uppercase hover:shadow-[0_0_20px_rgba(177,90,43,0.4)] transition-all active:scale-95"
                    >
                      <span>Launch Live Demo</span>
                      <FiArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </footer>
            </main>
          </motion.div>
        </AnimatePresence>,
        document.body
      )
    : null;
}