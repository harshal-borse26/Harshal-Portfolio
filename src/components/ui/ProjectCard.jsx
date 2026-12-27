import { useRef, useState, useEffect, useCallback, memo } from "react";
import { motion, useTransform, useMotionValue, useReducedMotion } from "framer-motion";
import { FiGithub, FiCheck, FiLayers, FiArrowUpRight } from "react-icons/fi";

const MOBILE_PILLS = 3;
const DESKTOP_PILLS = 6;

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

  const openCaseStudy = useCallback(() => {
    onOpen(project, cardRef.current);
  }, [onOpen, project]);

  const totalTech = (project.technologies || []).length;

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
      className={`group/card group relative w-full rounded-2xl md:rounded-3xl border transition-colors duration-300 bg-bg-primary overflow-hidden focus-within:border-[#d95f24]/80 focus-within:ring-2 focus-within:ring-[#d95f24]/40 active:border-[#d95f24]/70 active:bg-[#0e0e12] [@media(hover:hover)]:hover:border-[#d95f24]/60 ${
        isFeatured
          ? "border-white/[0.15] shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
          : "border-white/[0.08] shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
      } ${index > 0 ? "shadow-[0_-12px_40px_rgba(0,0,0,0.92)]" : ""}`}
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
      <header className="relative z-40 px-4 py-3 sm:px-5 lg:px-7 lg:py-3.5 border-b border-white/[0.07] flex items-center justify-between gap-3 text-[10px] sm:text-xs bg-[#0e0e15] select-none">
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <span className="font-body text-xs font-bold text-accent tracking-widest shrink-0">
            {indexLabel}
          </span>
          <span className="text-white/20 shrink-0">/</span>
          <span className="min-w-0 truncate text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-text-muted font-body font-medium">
            {domainLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {isFeatured && (
            <span className="shrink-0 whitespace-nowrap px-2.5 py-0.5 text-[8.5px] uppercase tracking-widest font-body text-accent border border-accent/40 rounded-full bg-accent/[0.08]">
              Featured
            </span>
          )}
          <StatusBadge status={project.status} />
        </div>
      </header>

      {/* ── 3. Main Card Grid (Desktop: 2-Column Side-by-Side | Mobile: Single-Column Stack) ── */}
      <div className="relative z-20 grid grid-cols-1 items-center gap-3.5 p-4 sm:gap-4 sm:p-5 lg:grid-cols-12 lg:gap-10 lg:p-8">
        {/* Text Column: desktop left (order swaps via CSS only — single DOM tree) */}
        <div className="order-2 flex flex-col justify-between gap-3.5 sm:gap-4 lg:order-1 lg:col-span-6 lg:gap-5">
          {/* Subtitle (desktop-first via order; single-line clamp on mobile) */}
          <p className="order-2 truncate text-[10px] font-body font-semibold uppercase tracking-[0.14em] text-[#d95f24] lg:order-1 lg:whitespace-normal">
            {project.category}
          </p>

          {/* Title — stretched-link button opens the Case Study from anywhere on the card */}
          <h3 className="order-1 text-2xl font-heading font-bold leading-tight tracking-tight text-white sm:text-[26px] lg:order-2 lg:text-4xl">
            <button
              type="button"
              data-card-trigger="true"
              aria-label={`Open ${project.title} case study`}
              onClick={openCaseStudy}
              className="after:absolute after:inset-0 after:z-[1] after:cursor-pointer after:rounded-[inherit] after:content-[''] inline-flex max-w-full items-center gap-2 rounded text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d95f24]/70"
            >
              <span className="min-w-0">{project.title}</span>
              <FiArrowUpRight
                aria-hidden="true"
                size={22}
                className="shrink-0 text-[#d95f24]/70 transition-all duration-200 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 [@media(hover:hover)]:group-hover/card:text-[#d95f24]"
              />
            </button>
          </h3>

          {/* Short Narrative Description — clamped on mobile, full on desktop */}
          <p className="order-3 line-clamp-3 text-[13px] font-body font-light leading-relaxed text-text-secondary sm:text-sm lg:line-clamp-none lg:text-zinc-300">
            {project.shortDescription}
          </p>

          {/* 2 Important Highlights (desktop only — also in the Case Study modal) */}
          {project.keyHighlights && project.keyHighlights.length > 0 && (
            <div className="order-4 hidden flex-col gap-2 border-t border-white/[0.05] pt-1 lg:flex">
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

          {/* Tech Stack Pills — accurate overflow math per breakpoint:
              mobile shows MOBILE_PILLS + "+{total-MOBILE_PILLS}";
              desktop shows DESKTOP_PILLS + "+{total-DESKTOP_PILLS}" (never +0). */}
          <div className="order-5 flex flex-nowrap items-center gap-1.5 overflow-hidden pt-1 lg:flex-wrap lg:gap-2">
            {(project.technologies || []).slice(0, DESKTOP_PILLS).map((tech, idx) => (
              <span
                key={tech}
                className={`max-w-[115px] items-center truncate px-2 py-1 text-[10px] uppercase font-body font-medium rounded-md border border-white/[0.08] bg-white/[0.03] text-zinc-300 whitespace-nowrap transition-colors hover:border-accent/40 hover:text-white sm:px-2.5 sm:text-[10.5px] lg:max-w-none ${
                  idx >= MOBILE_PILLS ? 'hidden lg:inline-flex' : 'inline-flex'
                }`}
              >
                <span className="truncate">{tech}</span>
              </span>
            ))}
            {totalTech > MOBILE_PILLS && (
              <span className="inline-flex shrink-0 items-center px-2 py-1 text-[9.5px] font-body rounded-md border border-white/[0.06] text-text-muted bg-white/[0.01] lg:hidden">
                +{totalTech - MOBILE_PILLS}
              </span>
            )}
            {totalTech > DESKTOP_PILLS && (
              <span className="hidden shrink-0 items-center px-2 py-1 text-[9.5px] font-body rounded-md border border-white/[0.06] text-text-muted bg-white/[0.01] lg:inline-flex">
                +{totalTech - DESKTOP_PILLS}
              </span>
            )}
          </div>

          {/* Primary Action Buttons — z-10 above the stretched title hit-layer */}
          <div className="relative z-10 order-6 flex flex-nowrap items-center gap-2 pt-1 sm:gap-2.5 lg:gap-3 lg:pt-2">
            {/* Primary Live Demo Button */}
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                data-track="project_live"
                data-track-label={project.title}
                aria-label={`View ${project.title} live demo (opens in new tab)`}
                className="relative z-10 inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#d95f24] px-3 font-body text-[11px] font-semibold uppercase tracking-wider text-white shadow-[0_4px_16px_rgba(217,95,36,0.3)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:h-11 sm:gap-2 sm:px-5 sm:text-xs [@media(hover:hover)]:hover:bg-accent-hover [@media(hover:hover)]:hover:shadow-[0_6px_22px_rgba(217,95,36,0.45)] [@media(hover:hover)]:hover:-translate-y-0.5"
              >
                <span>Live Demo</span>
                <FiArrowUpRight aria-hidden="true" size={14} />
              </a>
            )}

            {/* Secondary Case Study Modal Trigger */}
            <button
              type="button"
              onClick={openCaseStudy}
              aria-label={`Open ${project.title} case study`}
              className="relative z-10 inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.04] px-3 font-body text-[11px] font-semibold uppercase tracking-wider text-zinc-200 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:h-11 sm:gap-2 sm:px-5 sm:text-xs [@media(hover:hover)]:hover:border-accent/60 [@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:bg-accent/[0.08]"
            >
              <FiLayers aria-hidden="true" size={13} className="text-accent" />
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
                className="relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:h-11 sm:w-11 [@media(hover:hover)]:hover:border-white/30 [@media(hover:hover)]:hover:text-white"
                aria-label={`View ${project.title} on GitHub`}
                title="View GitHub Repository"
              >
                <FiGithub aria-hidden="true" size={16} />
              </a>
            )}
          </div>
        </div>

        {/* Browser Preview: first on mobile, right column on desktop.
            Purely decorative — clicks pass through to the stretched title layer. */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="group/browser relative overflow-hidden rounded-xl border border-white/[0.1] bg-[#08080c] shadow-2xl transition-colors duration-300 [@media(hover:hover)]:hover:border-[#d95f24]/50 sm:rounded-2xl">
            {/* Browser Header Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0f0f16]/90 px-3 py-2 select-none lg:px-4 lg:py-2.5">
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

              {/* Secondary Inspect Indicator (decorative) */}
              <span className="pointer-events-none text-[9.5px] font-body uppercase tracking-wider text-text-muted transition-colors [@media(hover:hover)]:group-hover/browser:text-accent">
                Inspect
              </span>
            </div>

            {/* Screenshot Frame (Clean, high-visibility, no heavy dark overlay) */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111]">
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
                width={1600}
                height={1000}
                loading="lazy"
                decoding="async"
                onLoad={() => setImgLoaded(true)}
                className={`h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover/card:scale-[1.02] ${
                  imgLoaded ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Subtle hover overlay badge (desktop hover only, never blocks clicks) */}
              <div className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-black/30 opacity-0 transition-opacity duration-300 group-hover/browser:opacity-100 lg:flex">
                <span className="flex items-center gap-2 rounded-full border border-accent/40 bg-black/85 px-4 py-2 text-xs font-body font-medium uppercase tracking-wider text-white shadow-xl backdrop-blur-md">
                  <FiLayers aria-hidden="true" size={13} className="text-accent" />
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
