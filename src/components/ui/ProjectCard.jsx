import { useRef, useState, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import { FiExternalLink, FiGithub, FiArrowUpRight } from "react-icons/fi";

function StatusBadge({ status }) {
  const color = status === "LIVE" ? "bg-green-500" : "bg-text-muted";
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase tracking-widest font-body border border-border-primary rounded-full text-text-secondary">
      <span className={`w-1.5 h-1.5 rounded-full ${color} animate-pulse`} />
      {status}
    </span>
  );
}

export default function ProjectCard({ project, onOpen }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  // Mouse position for tilt (normalized 0..1)
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  // Spring‑animated transforms
  const rotateX = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const cardY = useSpring(0, { stiffness: 300, damping: 30 });
  const cardScale = useSpring(1, { stiffness: 300, damping: 30 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);

    // Tilt: max ±5° based on distance from center
    rotateX.set((y - 0.5) * 5);
    rotateY.set((x - 0.5) * 5);
  };

  const handleMouseEnter = () => {
    setHovered(true);
    cardY.set(-14);
    cardScale.set(1.02);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
    rotateX.set(0);
    rotateY.set(0);
    cardY.set(0);
    cardScale.set(1);
  };

  // Image loading state
  useEffect(() => {
    const img = new Image();
    img.src = project.image;
    img.onload = () => setImgLoaded(true);
  }, [project.image]);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        y: cardY,
        scale: cardScale,
        transformStyle: "preserve-3d",
        perspective: 1000,
      }}
      className="relative group w-full max-w-[420px] cursor-pointer select-none"
    >
      {/* Ambient glow on hover */}
      <motion.div
        className="absolute -inset-4 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(177,90,43,0.15) 0%, transparent 70%)",
        }}
      />

      <div className="relative bg-bg-card/90 backdrop-blur-xl border border-border-primary rounded-2xl overflow-hidden shadow-2xl shadow-black/30 group-hover:shadow-[0_30px_60px_rgba(0,0,0,0.5),0_0_30px_rgba(177,90,43,0.1)] transition-shadow duration-300">
        {/* Browser header */}
        <div className="flex items-center px-4 py-2.5 bg-bg-secondary/80 border-b border-border-primary">
          <div className="flex gap-1.5">
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0 }}
              className="w-3 h-3 rounded-full bg-text-muted/40"
            />
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.3 }}
              className="w-3 h-3 rounded-full bg-text-muted/40"
            />
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.6 }}
              className="w-3 h-3 rounded-full bg-text-muted/40"
            />
          </div>
          <div className="ml-3 text-xs font-body text-text-muted">
            {project.id.toUpperCase()}.tsx
          </div>
          <div className="ml-auto">
            <StatusBadge status={project.status} />
          </div>
        </div>

        {/* Screenshot with hover overlay */}
        <div className="relative h-52 overflow-hidden group/screenshot">
          {!imgLoaded && (
            <div className="absolute inset-0 bg-bg-secondary animate-pulse flex items-center justify-center">
              <span className="text-text-muted text-xs font-body">
                Loading preview...
              </span>
            </div>
          )}
          <motion.img
            src={project.image}
            alt={project.title}
            onLoad={() => setImgLoaded(true)}
            className={`w-full h-full object-cover transition-all duration-500 ${
              imgLoaded ? "opacity-100 blur-0" : "opacity-0 blur-md"
            }`}
            style={{ transform: "translateZ(20px)" }}
            whileHover={{ scale: 1.05 }}
          />
          {/* Glass highlight */}
          <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

          {/* Overlay on screenshot hover */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-4 pointer-events-none group-hover/screenshot:pointer-events-auto"
          >
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-white text-black rounded-full text-xs font-body font-medium uppercase tracking-wider hover:bg-gray-200 transition-colors shadow-lg"
            >
              Live Demo <FiArrowUpRight size={14} className="inline ml-1" />
            </a>
            <button
              onClick={(e) => {
                e.stopPropagation();
                // In the overlay button and "View Details" button, call:
onOpen(project, cardRef.current);
              }}
              className="px-5 py-2.5 border border-white/30 rounded-full text-xs font-body font-medium uppercase tracking-wider text-white hover:bg-white/10 transition-colors"
            >
              View Details
            </button>
          </motion.div>
        </div>

        {/* Card content */}
        <div className="p-5" style={{ transform: "translateZ(30px)" }}>
          <h3 className="text-xl font-heading font-bold text-text-primary mb-1">
            {project.title}
          </h3>
          <p className="text-xs text-text-secondary font-body mb-4 leading-relaxed line-clamp-2">
            {project.shortDescription}
          </p>

          {/* Tech pills */}
          <div className="flex flex-wrap gap-2 mb-4">
            {project.technologies.map((tech, idx) => (
              <motion.span
                key={tech}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.03 }}
                whileHover={{
                  y: -2,
                  borderColor: "rgba(177,90,43,0.6)",
                  color: "#F5F5F5",
                }}
                className="px-2 py-0.5 text-[10px] uppercase font-body border border-border-primary rounded-full text-text-secondary transition-all duration-200"
              >
                {tech}
              </motion.span>
            ))}
          </div>

          {/* Action buttons (always visible, but subtle) */}
          <div className="flex items-center gap-3 pt-4 border-t border-border-primary">
            <motion.a
              href={project.github}
              whileHover={{ y: -2 }}
              className="flex items-center gap-1.5 px-4 py-2 border border-border-primary rounded-full text-xs font-body text-text-secondary hover:text-white hover:border-accent transition-all duration-200"
            >
              <FiGithub size={14} />
              <span className="hidden sm:inline">GitHub</span>
            </motion.a>
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                // In the overlay button and "View Details" button, call:
onOpen(project, cardRef.current);
              }}
              whileHover={{ y: -2 }}
              className="flex items-center gap-1.5 px-4 py-2 bg-white text-black rounded-full text-xs font-body font-medium uppercase tracking-wider hover:bg-gray-200 transition-colors ml-auto"
            >
              <FiArrowUpRight size={14} />
              <span className="hidden sm:inline">Details</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
