import { useState, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { FiExternalLink, FiGithub, FiChevronRight, FiEye } from "react-icons/fi";
import { FaCircle } from "react-icons/fa";

/* ---- Status Badge (glow on hover) ---- */
function StatusBadge({ status }) {
  const color = status === "LIVE" ? "border-accent" : "border-text-muted";
  return (
    <motion.span
      whileHover={{ boxShadow: "0 0 8px rgba(177,90,43,0.3)" }}
      className={`ml-2 px-2 py-0.5 text-[10px] uppercase tracking-widest font-body border rounded-full ${color} text-text-secondary transition-shadow`}
    >
      {status}
    </motion.span>
  );
}

/* ---- Tech Badge (hover lift + border accent) ---- */
function TechBadge({ tech, index }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -2, borderColor: "rgba(177,90,43,0.5)", color: "#F5F5F5" }}
      className="px-2 py-0.5 text-[10px] uppercase tracking-wide font-body border border-border-primary rounded text-text-secondary transition-all duration-200"
    >
      {tech}
    </motion.span>
  );
}

/* ---- Image Skeleton / Fallback ---- */
function ProjectImage({ src, alt, onLoad, onError }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div className="relative w-full h-full bg-bg-secondary">
      {!loaded && !error && (
        <div className="absolute inset-0 animate-pulse bg-bg-card flex items-center justify-center">
          <span className="text-text-muted text-xs">Loading preview...</span>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center text-text-muted text-xs">
          Preview not available
        </div>
      )}
      {!error && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => { setError(true); setLoaded(true); }}
          className={`w-full h-full object-cover transition-all duration-700 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}

/* ---- Main WindowCard ---- */
export default function WindowCard({ project, index, isFeatured = false, onViewDetails }) {
  const cardRef = useRef(null);
  const [imageHover, setImageHover] = useState(false);

  // 3D tilt (subtle)
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [-3, 3]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [3, -3]), { stiffness: 200, damping: 20 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    setImageHover(false);
  };

  const filename = project.id.toUpperCase().replace(/-/g, "_") + ".tsx";

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.6,
        delay: isFeatured ? 0.2 : index * 0.1,
        ease: "easeInOut",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={`group flex flex-col bg-bg-card border border-border-primary hover:border-accent/30 transition-all duration-500 rounded-xl overflow-hidden shadow-lg shadow-black/20 ${
        isFeatured
          ? "md:scale-105 md:shadow-2xl md:shadow-black/40 md:z-10"
          : "hover:shadow-2xl hover:shadow-black/30"
      }`}
    >
      {/* ---- Window Header (animated controls) ---- */}
      <div className="flex items-center px-4 py-2.5 bg-bg-secondary border-b border-border-primary">
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.2 }} className="w-3 h-3 rounded-full bg-text-muted/40 cursor-pointer" />
          <motion.div whileHover={{ scale: 1.2 }} className="w-3 h-3 rounded-full bg-text-muted/40 cursor-pointer" />
          <motion.div whileHover={{ scale: 1.2 }} className="w-3 h-3 rounded-full bg-text-muted/40 cursor-pointer" />
        </div>
        <div className="ml-3 text-xs font-body text-text-muted tracking-wide flex-1">
          {filename}
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* ---- Image with hover overlay ---- */}
      <div
        className="relative h-48 md:h-56 overflow-hidden cursor-pointer"
        onMouseEnter={() => setImageHover(true)}
        onMouseLeave={() => setImageHover(false)}
      >
        <motion.div
          className="w-full h-full"
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.4 }}
        >
          <ProjectImage src={project.image} alt={project.title} />
        </motion.div>

        {/* Dark overlay with details */}
        <AnimatePresence>
          {imageHover && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col justify-center items-start p-6"
            >
              <span className="text-xs text-accent uppercase tracking-widest mb-2">{project.category}</span>
              <p className="text-sm text-text-primary font-medium mb-2 line-clamp-3">{project.shortDescription}</p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                onClick={() => onViewDetails(project)}
                className="mt-2 flex items-center gap-1 px-4 py-1.5 bg-white/10 border border-white/20 rounded-full text-xs text-white uppercase tracking-wider hover:bg-white/20 transition-colors"
              >
                <FiEye size={14} /> Quick View
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ---- Info Section ---- */}
      <div className="p-5 flex flex-col flex-1" style={{ transform: "translateZ(30px)" }}>
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-xl font-heading font-bold text-text-primary leading-tight">
            {project.title}
          </h3>
          {isFeatured && (
            <span className="text-[10px] uppercase tracking-widest text-accent border border-accent px-2 py-0.5 rounded-full">
              Featured
            </span>
          )}
        </div>
        <p className="text-xs text-text-secondary font-body mb-3">{project.category}</p>
        <p className="text-sm text-text-secondary leading-relaxed mb-4 flex-1">
          {project.shortDescription}
        </p>

        {/* ---- Tech Badges (stagger animation) ---- */}
        <div className="flex flex-wrap gap-2 mb-5">
          {project.technologies.map((tech, i) => (
            <TechBadge key={tech} tech={tech} index={i} />
          ))}
        </div>

        {/* ---- Action Bar ---- */}
        <div className="flex items-center gap-3 mt-auto pt-4 border-t border-border-primary">
          <motion.a
            href={project.github}
            whileHover={{ scale: 1.03, borderColor: "rgba(177,90,43,0.6)" }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-border-primary text-text-secondary hover:text-white transition-all duration-300 text-xs font-body uppercase tracking-wider"
          >
            <FiGithub size={14} /> GitHub
          </motion.a>
          <motion.a
            href={project.live}
            whileHover={{ scale: 1.03 }}
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-black rounded-full font-body text-xs font-medium uppercase tracking-wider hover:bg-gray-200 transition-colors duration-300"
          >
            <FiExternalLink size={14} /> Live
          </motion.a>
          <motion.button
            whileHover={{ scale: 1.03, color: "#F5F5F5" }}
            onClick={() => onViewDetails(project)}
            className="ml-auto flex items-center gap-1 text-xs font-body text-text-secondary hover:text-accent transition-colors uppercase tracking-wider"
          >
            Details <FiChevronRight size={14} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}