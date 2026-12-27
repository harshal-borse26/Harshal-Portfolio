import { useRef, useState, useEffect, useCallback, memo } from "react";
import { motion, useTransform, useMotionValue, useReducedMotion } from "framer-motion";
import { FiGithub, FiCheck, FiLayers, FiArrowUpRight } from "react-icons/fi";

const DOMAIN_MAP = {
  bookstore: "Full-Stack MERN",
  applytogether: "Collaborative Platform",
  "ecoaudit-ai": "AI & Sustainability",
  "facial-emotion-detection": "Serverless Computer Vision",
};

/**
 * StatusBadge — Clean status indicator
 */
function StatusBadge({ status }) {
  const isLive = status === "LIVE";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[9px] sm:text-[9.5px] uppercase tracking-[0.16em] font-body font-medium rounded-full border transition-colors ${
        isLive
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          : "border-amber-500/30 bg-amber-500/10 text-amber-400"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isLive ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
        }`}
      />
      {status}
    </span>
  );
}

/**
 * ProjectCard — Premium Editorial Case-Study Showcase Card
 * 
 * Supports Controlled Sticky Stacking:
 * - Preserves all existing typography, data, grid, and buttons
 * - Subtle progressive scale down when newer cards stack over it
 * - Subtle depth scrim on underlying card body while header stays crisp (z-40)
 * - Pure document flow on mobile (no stacking)
 */
const ProjectCard = memo(function ProjectCard({
  project,
  index = 0,
  total = 4,
  progress,
  isMobile = false,
  onOpen,
}) {
  const cardRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Fallback MotionValue for hook safety
  const fallbackProgress = useMotionValue(0);
  const activeProgress = progress || fallbackProgress;

  const isLast = index === total - 1;

  // Subtle scale transition as newer cards stack on top (top-center origin)
  const scale = useTransform(
    activeProgress,
    index === 0
      ? [0, 0.33, 0.66, 1]
      : index === 1
      ? [0, 0.33, 0.66, 1]
      : [0, 0.66, 0.85, 1],
    index === 0
      ? [1, 0.985, 0.97, 0.955]
      : index === 1
      ? [1, 1, 0.985, 0.97]
      : index === 2
      ? [1, 1, 1, 0.985]
      : [1, 1, 1, 1]
  );

  // Subtle depth scrim to keep active top card dominant
  const dimOpacity = useTransform(
    activeProgress,
    index === 0
      ? [0, 0.15, 0.33, 0.66, 1]
      : index === 1
      ? [0, 0.33, 0.48, 0.66, 1]
      : [0, 0.66, 0.82, 1],
    index === 0
      ? [0, 0, 0.14, 0.24, 0.30]
      : index === 1
      ? [0, 0, 0, 0.14, 0.24]
      : index === 2
      ? [0, 0, 0, 0.14]
      : [0, 0, 0, 0]
  );

  const activeScale = isMobile || shouldReduceMotion || isLast ? 1 : scale;
  const activeDim = isMobile || shouldReduceMotion || isLast ? 0 : dimOpacity;

  // Preload image
  useEffect(() => {
    const img = new Image();
    img.src = project.image;
    img.onload = () => setImgLoaded(true);
  }, [project.image]);

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, []);

  const indexLabel = String(index + 1).padStart(2, "0");
  const domainLabel = DOMAIN_MAP[project.id] || "Software Architecture";
  const isFeatured = Boolean(project.featured);

  // Clean domain display for the browser mockup address bar
  const displayHost = project.live
    ? project.live.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : project.github.replace(/^https?:\/\//, "");

  return (
    <motion.article
      ref={cardRef}
      style={{
        scale: activeScale,
        transformOrigin: "top center",
      }}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.08 }}
      onMouseMove={handleMouseMove}
      className={`group relative w-full rounded-2xl md:rounded-3xl border transition-all duration-300 bg-bg-primary overflow-hidden ${
        isFeatured
          ? "border-white/[0.15] shadow-[0_20px_50px_rgba(0,0,0,0.65)] hover:border-accent/60"
          : "border-white/[0.08] shadow-[0_16px_40px_rgba(0,0,0,0.55)] hover:border-white/25"
      } ${
        index > 0 ? "shadow-[0_-12px_40px_rgba(0,0,0,0.92)]" : ""
      } hover:-translate-y-1 hover:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8),0_0_35px_rgba(177,90,43,0.08)]`}
    >
      {/* ── Depth Scrim Overlay: Dims earlier cards when newer cards stack over them (z-30) ── */}
      {!isMobile && !shouldReduceMotion && !isLast && (
        <motion.div
          style={{ opacity: activeDim }}
          className="absolute inset-0 bg-black/75 z-30 pointer-events-none rounded-2xl md:rounded-3xl transition-opacity duration-150"
          aria-hidden="true"
        />
      )}

      {/* ── 1. Subtle Cursor-Following Radial Highlight (hovered card only) ── */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-0 group-hover:opacity-100 z-10"
        style={{
          background: `radial-gradient(550px circle at ${mousePos.x}px ${mousePos.y}px, rgba(166, 78, 36, 0.07), transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* ── 2. Top Header Rail (z-40 stays crisp and readable in stacked dossier deck) ── */}
      <header className="relative z-40 px-5 sm:px-7 md:px-8 py-3.5 border-b border-white/[0.07] flex items-center justify-between text-xs bg-[#0e0e15] select-none">
        <div className="flex items-center gap-2.5">
          <span className="font-body text-xs font-bold text-accent tracking-widest">
            {indexLabel}
          </span>
          <span className="text-white/20">/</span>
          <span className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-text-muted font-body font-medium">
            {domainLabel}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {isFeatured && (
            <span className="px-2.5 py-0.5 text-[8.5px] uppercase tracking-widest font-body text-accent border border-accent/40 rounded-full bg-accent/[0.08]">
              Featured
            </span>
          )}
          <StatusBadge status={project.status} />
        </div>
      </header>

      {/* ── 3. Main Card Grid (Desktop: 2-Column Side-by-Side | Mobile: Single-Column Stack) ── */}
      <div className="relative z-20 p-5 sm:p-7 md:p-8 lg:p-9 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Left Column: Structured Editorial Narrative */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4 sm:space-y-5">
          {/* Category & Title */}
          <div>
            <p className="text-[10px] sm:text-[10.5px] uppercase font-body tracking-[0.2em] text-accent font-semibold mb-1.5">
              {project.category}
            </p>
            <h3
              onClick={() => onOpen(project, cardRef.current)}
              className="text-2xl sm:text-3xl lg:text-[2rem] font-heading font-bold text-white tracking-tight hover:text-accent transition-colors duration-200 cursor-pointer flex items-center gap-2 group/title"
            >
              <span>{project.title}</span>
              <FiArrowUpRight size={22} className="text-accent/60 group-hover/title:text-accent transition-colors" />
            </h3>
          </div>

          {/* Short Narrative Description (Clean sans-serif, readable 2-3 lines) */}
          <p className="text-sm sm:text-[14.5px] text-zinc-300 font-body leading-relaxed font-light">
            {project.shortDescription}
          </p>

          {/* 2 Important Highlights */}
          {project.keyHighlights && project.keyHighlights.length > 0 && (
            <div className="space-y-2 pt-1 border-t border-white/[0.05]">
              {project.keyHighlights.slice(0, 2).map((hl) => (
                <div
                  key={hl}
                  className="flex items-center gap-2.5 text-xs sm:text-[13px] font-body text-zinc-300"
                >
                  <span className="w-4 h-4 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center shrink-0">
                    <FiCheck size={10} className="text-accent" />
                  </span>
                  <span className="truncate">{hl}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tech Stack Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.technologies.slice(0, 6).map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 text-[10px] sm:text-[10.5px] uppercase font-body font-medium rounded-md border border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-accent/40 hover:text-white transition-colors"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 6 && (
              <span className="px-2 py-1 text-[9.5px] font-body rounded-md border border-white/[0.06] text-text-muted bg-white/[0.01]">
                +{project.technologies.length - 6}
              </span>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="pt-2 flex items-center flex-wrap gap-3">
            {/* Primary Live Demo Button */}
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                data-track="project_live"
                data-track-label={project.title}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-body font-semibold uppercase tracking-wider bg-accent text-white hover:bg-accent-hover transition-all duration-200 shadow-[0_4px_16px_rgba(177,90,43,0.3)] hover:shadow-[0_6px_22px_rgba(177,90,43,0.45)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Live Demo</span>
                <FiArrowUpRight size={14} />
              </a>
            )}

            {/* Secondary Case Study Modal Trigger */}
            <button
              type="button"
              onClick={() => onOpen(project, cardRef.current)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-body font-medium uppercase tracking-wider text-zinc-200 border border-white/15 bg-white/[0.04] hover:border-accent/60 hover:text-white hover:bg-accent/[0.08] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <FiLayers size={13} className="text-accent" />
              <span>Case Study</span>
            </button>

            {/* GitHub Source Code */}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                data-track="project_github"
                data-track-label={project.title}
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:border-white/30 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={`View ${project.title} on GitHub`}
                title="View GitHub Repository"
              >
                <FiGithub size={16} />
              </a>
            )}
          </div>
        </div>

        {/* Right Column: Architectural Browser Mockup (Visual Focal Point) */}
        <div className="lg:col-span-6">
          <div
            onClick={() => onOpen(project, cardRef.current)}
            className="group/browser relative rounded-xl sm:rounded-2xl border border-white/[0.1] bg-[#08080c] overflow-hidden shadow-2xl cursor-pointer transition-all duration-300 hover:border-accent/50"
            title={`Click to view ${project.title} case study`}
          >
            {/* Browser Header Bar */}
            <div className="px-3.5 py-2.5 border-b border-white/[0.08] bg-[#0f0f16]/90 flex items-center justify-between gap-3 select-none">
              {/* Window Controls */}
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
              </div>

              {/* Simulated URL bar with real domain */}
              <div className="flex-1 max-w-[280px] mx-auto px-3 py-1 rounded-md bg-black/40 border border-white/[0.06] flex items-center justify-center gap-1.5 text-[10px] font-body text-zinc-400 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="truncate">{displayHost}</span>
              </div>

              {/* Secondary Inspect Indicator */}
              <span className="text-[9.5px] font-body uppercase tracking-wider text-text-muted group-hover/browser:text-accent transition-colors">
                Inspect
              </span>
            </div>

            {/* Screenshot Frame (Clean, high-visibility, no heavy dark overlay) */}
            <div className="relative aspect-[16/10] overflow-hidden bg-[#07070a]">
              {!imgLoaded && (
                <div className="absolute inset-0 bg-[#121218] animate-pulse flex items-center justify-center">
                  <span className="text-zinc-500 text-xs font-body tracking-wider">
                    Loading preview...
                  </span>
                </div>
              )}
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                decoding="async"
                onLoad={() => setImgLoaded(true)}
                className={`w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/browser:scale-[1.025] ${
                  imgLoaded ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Subtle hover overlay badge (Only appears on hover, compact, non-intrusive) */}
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/browser:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="px-4 py-2 rounded-full text-xs font-body font-medium uppercase tracking-wider bg-black/85 backdrop-blur-md text-white border border-accent/40 shadow-xl flex items-center gap-2">
                  <FiLayers size={13} className="text-accent" />
                  <span>View Case Study</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
});

export default ProjectCard;
