import { useRef, useState, useEffect, useCallback, memo } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { FiGithub, FiArrowUpRight, FiExternalLink } from "react-icons/fi";

const DOMAIN_MAP = {
  bookstore: "Full-Stack MERN",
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
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[9.5px] uppercase tracking-[0.16em] font-body font-medium rounded-full border transition-colors ${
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
 * ProjectCard — Premium Editorial Case-Study Card
 * Features:
 * - Direct "Live Demo" button on the card footer and preview image
 * - Direct "Details" button to open technical case study modal
 * - Direct "GitHub" button to view source code
 * - Refined 1px architectural borders with inset canvas preview frame
 * - Mouse-following radial spotlight (restrained warm highlight)
 * - Spring-damped subtle 3D perspective (capped at ±2.5°)
 * - Clear editorial typography hierarchy & structured metadata
 */
const ProjectCard = memo(function ProjectCard({ project, index = 0, onOpen }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [canTilt, setCanTilt] = useState(true);

  // Check prefers-reduced-motion & touch capability
  useEffect(() => {
    const isTouch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isNarrow = window.innerWidth < 1024;
    setCanTilt(!isTouch && !isReduced && !isNarrow);
  }, []);

  // Preload image
  useEffect(() => {
    const img = new Image();
    img.src = project.image;
    img.onload = () => setImgLoaded(true);
  }, [project.image]);

  // Subtle spring physics for 3D perspective (capped at ±2.5° max)
  const rotateX = useSpring(useMotionValue(0), { stiffness: 280, damping: 28 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 280, damping: 28 });
  const cardY = useSpring(0, { stiffness: 280, damping: 28 });

  const handleMouseMove = useCallback(
    (e) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;
      setMousePos({ x: clientX, y: clientY });

      if (canTilt) {
        const xNorm = clientX / rect.width - 0.5;
        const yNorm = clientY / rect.height - 0.5;
        rotateX.set(-yNorm * 4);
        rotateY.set(xNorm * 4);
      }
    },
    [canTilt, rotateX, rotateY]
  );

  const handleMouseEnter = useCallback(() => {
    setHovered(true);
    if (canTilt) {
      cardY.set(-6);
    }
  }, [canTilt, cardY]);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    if (canTilt) {
      rotateX.set(0);
      rotateY.set(0);
      cardY.set(0);
    }
  }, [canTilt, rotateX, rotateY, cardY]);

  const indexLabel = String(index + 1).padStart(2, "0");
  const domainLabel = DOMAIN_MAP[project.id] || "Software Architecture";
  const isFeaturedMiddle = project.id === "ecoaudit-ai";

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        y: cardY,
        transformStyle: "preserve-3d",
      }}
      className={`relative group w-full max-w-[420px] h-full flex flex-col rounded-2xl border transition-all duration-300 bg-[#0c0c0e]/95 select-none ${
        isFeaturedMiddle
          ? "border-white/[0.14] hover:border-accent/60 shadow-[0_16px_36px_rgba(0,0,0,0.7)]"
          : "border-white/[0.08] hover:border-accent/40 shadow-[0_14px_32px_rgba(0,0,0,0.6)]"
      } hover:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.85),0_0_30px_rgba(177,90,43,0.12)]`}
    >
      {/* ── 1. Cursor-following radial spotlight (restrained warm highlight) ── */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300 opacity-0 group-hover:opacity-100 z-10"
        style={{
          background: `radial-gradient(420px circle at ${mousePos.x}px ${mousePos.y}px, rgba(177, 90, 43, 0.08), transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* ── 2. Top Editorial Metadata Rail ── */}
      <header className="relative z-20 px-5 py-3.5 border-b border-white/[0.06] flex items-center justify-between text-xs bg-[#0e0e12]/60 rounded-t-2xl">
        <div className="flex items-center gap-2">
          <span className="font-body text-xs font-bold text-accent tracking-widest">
            {indexLabel}
          </span>
          <span className="text-white/20">/</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-text-muted font-body font-medium">
            {domainLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isFeaturedMiddle && (
            <span className="px-2 py-0.5 text-[8.5px] uppercase tracking-widest font-body text-accent/90 border border-accent/30 rounded-full bg-accent/[0.08]">
              Featured
            </span>
          )}
          <StatusBadge status={project.status} />
        </div>
      </header>

      {/* ── 3. Image Showcase Frame (Inset Focal Point) ── */}
      <div className="p-3 pb-0 relative z-20">
        <div
          className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#070709] border border-white/[0.07] cursor-pointer group/image"
          onClick={() => onOpen(project, cardRef.current)}
          title="Click to view full project case study"
        >
          {/* Loading shimmer fallback */}
          {!imgLoaded && (
            <div className="absolute inset-0 bg-[#121216] animate-pulse flex items-center justify-center">
              <span className="text-text-muted text-xs font-body tracking-wider">Loading preview...</span>
            </div>
          )}

          {/* Project mockup image with smooth micro-scale on card hover */}
          <img
            src={project.image}
            alt={project.title}
            onLoad={() => setImgLoaded(true)}
            className={`w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Subtle bottom vignette to blend image base */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e]/80 via-transparent to-transparent opacity-50 pointer-events-none" />

          {/* Direct Live Demo / Preview Link Badge on Hover */}
          {project.live && (
            <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-body uppercase tracking-wider bg-black/85 backdrop-blur-md text-white border border-accent/40 hover:border-accent hover:bg-black transition-all shadow-lg"
              >
                <span>Live Demo</span>
                <FiExternalLink size={12} className="text-accent" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* ── 4. Card Content Body ── */}
      <div className="relative z-20 p-5 sm:p-6 flex flex-col flex-grow justify-between gap-5">
        <div>
          {/* Title & Live Link */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3
              onClick={() => onOpen(project, cardRef.current)}
              className="text-xl sm:text-2xl font-heading font-bold text-text-primary tracking-tight group-hover:text-white transition-colors duration-200 cursor-pointer"
            >
              {project.title}
            </h3>
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-text-muted hover:text-accent transition-colors p-1 -mr-1"
                aria-label={`Open ${project.title} live preview`}
                title="Open Live Preview"
              >
                <FiExternalLink size={16} />
              </a>
            )}
          </div>

          {/* Description */}
          <p className="text-[12.5px] sm:text-[13px] text-text-secondary/80 font-body leading-relaxed line-clamp-2 mb-4 font-light">
            {project.shortDescription}
          </p>

          {/* Tech Stack Pills */}
          <div>
            <div className="flex flex-wrap gap-1.5">
              {project.technologies.slice(0, 5).map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 text-[10px] uppercase font-body font-medium rounded-md border border-white/[0.07] bg-white/[0.02] text-text-secondary/90 transition-all duration-200 group-hover:border-white/[0.12] hover:!border-accent/50 hover:!text-white"
                >
                  {tech}
                </span>
              ))}
              {project.technologies.length > 5 && (
                <span className="px-2 py-1 text-[9.5px] font-body rounded-md border border-white/[0.05] text-text-muted bg-white/[0.01]">
                  +{project.technologies.length - 5}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── 5. Action Footer (GitHub, Details & Direct Live Demo CTA) ── */}
        <footer className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2 mt-auto">
          {/* GitHub Source Link */}
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] text-xs font-body text-text-secondary hover:text-white hover:border-accent/40 hover:bg-accent/[0.05] transition-all duration-200"
            aria-label={`View ${project.title} source on GitHub`}
            title="View Source on GitHub"
          >
            <FiGithub size={13} className="text-text-muted group-hover:text-accent transition-colors" />
            <span>Code</span>
          </a>

          {/* Action Pair: Details + Live Demo */}
          <div className="flex items-center gap-2">
            {/* Details Modal Trigger */}
            <button
              onClick={() => onOpen(project, cardRef.current)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/[0.12] bg-white/[0.03] text-xs font-body text-text-primary hover:bg-white/[0.08] hover:border-white/25 transition-all duration-200 active:scale-95"
              aria-label={`View technical case study for ${project.title}`}
            >
              <span>Details</span>
            </button>

            {/* Direct Live Demo CTA Button */}
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="group/live inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent text-white text-xs font-nav font-semibold tracking-wider uppercase hover:bg-accent/90 hover:shadow-[0_0_18px_rgba(177,90,43,0.35)] transition-all duration-200 active:scale-95"
                aria-label={`Open live demo for ${project.title}`}
                title="Launch Live Application"
              >
                <span>Live</span>
                <FiArrowUpRight
                  size={12}
                  className="group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5 transition-transform duration-200"
                />
              </a>
            )}
          </div>
        </footer>
      </div>
    </motion.article>
  );
});

export default ProjectCard;
