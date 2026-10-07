import { useRef, useState, useEffect, memo } from "react";
import { motion, useTransform } from "framer-motion";
import { FiExternalLink, FiGithub, FiArrowUpRight, FiCheck, FiLayers } from "react-icons/fi";

const DOMAIN_MAP = {
  bookstore: "Full-Stack MERN",
  applytogether: "Collaborative Platform",
  "ecoaudit-ai": "AI & Sustainability",
  "facial-emotion-detection": "Serverless Computer Vision",
};

/**
 * StatusBadge — Micro technical status indicator
 */
function StatusBadge({ status }) {
  const isLive = status === "LIVE";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.16em] font-body font-medium rounded-full border transition-colors ${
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
 * ProjectStackCard — Expansive Widescreen Editorial Showcase Card
 * Engineered for Flawless Sticky Stacking on Desktop & Mobile:
 * - Proper scroll runway for all cards, including the final project card
 * - Compact responsive height on mobile so the card never clips or overflows
 * - Deterministic sticky top offset tailored for mobile (tight steps) and desktop
 * - Header tabs remain permanently visible (z-40) in a clean physical dossier deck
 * - Full browser mockup, live demo links, and Case Study modal trigger
 */
const ProjectStackCard = memo(function ProjectStackCard({
  project,
  index,
  total,
  progress,
  range,
  targetScale,
  onOpen,
}) {
  const cardRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Progressive scale down as user scrolls through the stack
  const scale = useTransform(progress, range, [1, targetScale]);

  // Subtle dark depth scrim for card body when subsequent cards stack on top
  const maxDim = Math.min(0.45, (total - 1 - index) * 0.14);
  const dimOpacity = useTransform(progress, range, [0, maxDim]);

  const indexLabel = String(index + 1).padStart(2, "0");
  const domainLabel = DOMAIN_MAP[project.id] || "Software Architecture";
  const isFeatured = project.featured;

  // Clean domain display for browser mockup address bar
  const displayHost = project.live
    ? project.live.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : project.github.replace(/^https?:\/\//, "");

  // Responsive sticky top tab offset:
  // Desktop: 4.75rem + index * 30px (clears navbar and gives a crisp tab deck)
  // Mobile: 3.75rem + index * 8px (stays right below mobile navbar and prevents tall overflow)
  const stickyTop = isMobile
    ? `calc(3.75rem + ${index * 8}px)`
    : `calc(4.75rem + ${index * 30}px)`;

  const isLast = index === total - 1;

  // Inter-card scroll spacing (the final card uses the parent container runway)
  const runwayMargin = isLast
    ? "0px"
    : (isMobile ? "20vh" : "28vh");


  const visibleTechCount = isMobile ? 4 : 6;

  return (
    <div
      ref={cardRef}
      style={{
        top: stickyTop,
        marginBottom: runwayMargin,
        zIndex: index + 10,
      }}
      className="sticky w-full max-w-5xl mx-auto"
    >
      <motion.article
        style={{
          scale,
          transformOrigin: "top center",
        }}
        className={`relative w-full rounded-2xl md:rounded-3xl border transition-colors duration-300 bg-[#0c0c11]/98 backdrop-blur-2xl overflow-hidden flex flex-col ${
          isFeatured
            ? "border-white/[0.15] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.9)]"
            : "border-white/[0.1] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)]"
        }`}
      >
        {/* ── Depth Scrim Overlay: Dims earlier cards when newer cards stack over them (z-30) ── */}
        <motion.div
          style={{ opacity: dimOpacity }}
          className="absolute inset-0 bg-black/60 z-30 pointer-events-none rounded-2xl md:rounded-3xl transition-opacity"
          aria-hidden="true"
        />

        {/* ── 1. Top Editorial Header & Dossier Index Rail (z-40: crisp & always visible) ── */}
        <header className="relative z-40 px-4 sm:px-6 md:px-7 py-2.5 sm:py-3 md:py-3.5 border-b border-white/[0.08] flex items-center justify-between text-xs bg-[#0e0e15] select-none">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span className="font-body text-xs font-bold text-accent tracking-widest">
              {indexLabel}
            </span>
            <span className="text-white/20">/</span>
            <span className="text-[9.5px] sm:text-[10px] md:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-text-muted font-body font-medium truncate max-w-[150px] sm:max-w-none">
              {domainLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {isFeatured && (
              <span className="hidden sm:inline-block px-2 py-0.5 text-[8.5px] uppercase tracking-widest font-body text-accent/90 border border-accent/30 rounded-full bg-accent/[0.08]">
                Featured
              </span>
            )}
            <StatusBadge status={project.status} />
          </div>
        </header>

        {/* ── 2. Card Content Layout (Compact Responsive Layout) ── */}
        <div className="relative z-20 p-3.5 sm:p-5 md:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-8 items-center">
          {/* Left Column: Narrative, Highlights, Tech Stack & CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-2.5 sm:space-y-3.5 md:space-y-4">
            <div>
              <p className="text-[9.5px] sm:text-[10px] md:text-[10.5px] uppercase font-nav tracking-[0.2em] text-accent font-semibold mb-0.5 sm:mb-1">
                {project.category}
              </p>
              <h3
                onClick={() => onOpen(project, cardRef.current)}
                className="text-lg sm:text-2xl lg:text-[1.85rem] font-heading font-bold text-white tracking-tight hover:text-accent transition-colors duration-200 cursor-pointer flex items-center gap-1.5 sm:gap-2"
              >
                <span>{project.title}</span>
                <FiArrowUpRight size={18} className="text-accent/60 shrink-0" />
              </h3>
            </div>

            {/* Short Narrative Description */}
            <p className="text-[11.5px] sm:text-[12.5px] md:text-[13px] text-zinc-300 font-body leading-relaxed font-light line-clamp-2 sm:line-clamp-3">
              {project.shortDescription}
            </p>

            {/* Key Engineering Highlights (Hidden on very small screens to maintain compact height) */}
            {project.keyHighlights && project.keyHighlights.length > 0 && (
              <div className="hidden xs:flex flex-col space-y-1 sm:space-y-1.5 pt-0.5">
                {project.keyHighlights.slice(0, 2).map((hl) => (
                  <div
                    key={hl}
                    className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11.5px] font-nav text-zinc-300"
                  >
                    <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center shrink-0">
                      <FiCheck size={9} className="text-accent" />
                    </span>
                    <span className="truncate">{hl}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Tech Stack Pills */}
            <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-0.5">
              {project.technologies.slice(0, visibleTechCount).map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] uppercase font-body font-medium rounded-md border border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-accent/50 hover:text-white transition-colors"
                >
                  {tech}
                </span>
              ))}
              {project.technologies.length > visibleTechCount && (
                <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 text-[8.5px] sm:text-[9.5px] font-body rounded-md border border-white/[0.06] text-text-muted bg-white/[0.01]">
                  +{project.technologies.length - visibleTechCount}
                </span>
              )}
            </div>

            {/* Action Bar */}
            <div className="pt-1 sm:pt-2 flex items-center flex-wrap gap-2 sm:gap-2.5">
              {/* Primary Live Demo CTA */}
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl text-[10.5px] sm:text-xs font-body font-semibold uppercase tracking-wider bg-accent text-white hover:bg-accent-hover transition-all duration-200 shadow-[0_4px_16px_rgba(177,90,43,0.3)] hover:shadow-[0_6px_22px_rgba(177,90,43,0.45)] hover:-translate-y-0.5"
                >
                  <span>Live Demo</span>
                  <FiExternalLink size={12} />
                </a>
              )}

              {/* Case Study Details Modal Trigger */}
              <button
                type="button"
                onClick={() => onOpen(project, cardRef.current)}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl text-[10.5px] sm:text-xs font-body font-medium uppercase tracking-wider text-zinc-200 border border-white/15 bg-white/[0.04] hover:border-accent/60 hover:text-white hover:bg-accent/[0.08] transition-all duration-200"
              >
                <FiLayers size={12} className="text-accent" />
                <span>Case Study</span>
              </button>

              {/* GitHub Source Code */}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:border-white/30 transition-all duration-200"
                  aria-label={`View ${project.title} on GitHub`}
                  title="View GitHub Repository"
                >
                  <FiGithub size={14} />
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Architectural Browser Canvas Mockup (Compact Height on Mobile) */}
          <div className="lg:col-span-6">
            <div
              onClick={() => onOpen(project, cardRef.current)}
              className="group/browser relative rounded-xl sm:rounded-2xl border border-white/[0.1] bg-[#08080c] overflow-hidden shadow-2xl cursor-pointer transition-all duration-300 hover:border-accent/50"
            >
              {/* Browser Window Bar */}
              <div className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 border-b border-white/[0.08] bg-[#0f0f16]/90 flex items-center justify-between gap-2 sm:gap-3">
                {/* Window Controls */}
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-red-500/70" />
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-amber-500/70" />
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500/70" />
                </div>

                {/* Simulated URL bar */}
                <div className="flex-1 max-w-[200px] sm:max-w-[280px] mx-auto px-2 sm:px-3 py-0.5 sm:py-1 rounded-md bg-black/40 border border-white/[0.06] flex items-center justify-center gap-1 sm:gap-1.5 text-[9px] sm:text-[10px] font-mono text-zinc-400 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="truncate">{displayHost}</span>
                </div>

                {/* Case Study Pill */}
                <span className="text-[8.5px] sm:text-[9.5px] font-nav uppercase tracking-wider text-accent group-hover/browser:text-white transition-colors">
                  Inspect
                </span>
              </div>

              {/* Screenshot Frame with Compact Responsive Height */}
              <div className="relative h-[125px] xs:h-[145px] sm:h-[175px] md:h-[200px] lg:h-auto lg:aspect-[16/10] overflow-hidden bg-[#07070a]">
                {!imgLoaded && (
                  <div className="absolute inset-0 bg-[#121218] animate-pulse flex items-center justify-center">
                    <span className="text-zinc-500 text-[10px] sm:text-xs font-body tracking-wider">
                      Loading preview...
                    </span>
                  </div>
                )}
                <img
                  src={project.image}
                  alt={project.title}
                  onLoad={() => setImgLoaded(true)}
                  className={`w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/browser:scale-[1.03] ${
                    imgLoaded ? "opacity-100" : "opacity-0"
                  }`}
                />

                {/* Ambient Bottom Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                {/* Hover Overlay Badge */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/browser:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <span className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10.5px] sm:text-xs font-nav font-medium uppercase tracking-wider bg-black/85 backdrop-blur-md text-white border border-accent/40 shadow-xl flex items-center gap-1.5 sm:gap-2">
                    <FiLayers size={12} className="text-accent" />
                    <span>View Architecture</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
});

export default ProjectStackCard;
