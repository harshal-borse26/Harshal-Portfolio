import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { FiX, FiExternalLink, FiGithub } from "react-icons/fi";

const loadingSteps = [
  "> Initializing Project...",
  "Loading Assets...",
  "Loading Documentation...",
  "Ready.",
];

export default function ProjectModal({ project, initialRect, onClose }) {
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [contentVisible, setContentVisible] = useState(false);

  // Close on ESC
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );
  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Loading sequence (start after expansion completes)
  useEffect(() => {
    if (!project) return;
    // Small delay so the expansion animation finishes
    const timer = setTimeout(() => {
      setLoading(true);
      setStep(0);
      const interval = setInterval(() => {
        setStep((prev) => {
          if (prev + 1 < loadingSteps.length) return prev + 1;
          clearInterval(interval);
          setLoading(false);
          setContentVisible(true);
          return prev;
        });
      }, 150);
      return () => clearInterval(interval);
    }, 500); // expansion duration ~0.5s
    return () => clearTimeout(timer);
  }, [project]);

  if (!project) return null;

  // Animation values for the card‑to‑fullscreen transition
  const initial = initialRect
    ? {
        position: "fixed",
        left: initialRect.left,
        top: initialRect.top,
        width: initialRect.width,
        height: initialRect.height,
        borderRadius: 16,
        opacity: 0.8,
      }
    : { opacity: 0, scale: 0.95 };

  return (
    <AnimatePresence>
      <motion.div
        key="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          key="modal-content"
          initial={initial}
          animate={{
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            width: "100%",
            height: "100%",
            borderRadius: 0,
            opacity: 1,
            position: "fixed",
          }}
          exit={initial} // reverse back to card position
          transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="bg-bg-card border border-border-primary overflow-y-auto"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="fixed top-6 right-6 z-50 p-3 rounded-full bg-bg-primary/50 border border-border-primary text-text-secondary hover:text-white transition-colors"
          >
            <FiX size={22} />
          </button>

          <div className="min-h-screen flex flex-col">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="font-body text-sm text-green-500 space-y-2">
                  {loadingSteps.slice(0, step + 1).map((line, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      {line}
                      {i === step && <span className="animate-pulse ml-1">|</span>}
                    </motion.p>
                  ))}
                </div>
              </div>
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
                }}
                className="px-6 md:px-12 py-12 max-w-5xl mx-auto w-full"
              >
                {/* Hero Screenshot */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="rounded-2xl overflow-hidden border border-border-primary mb-10"
                >
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-64 md:h-96 object-cover"
                  />
                </motion.div>

                {/* Title & Status */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="flex flex-col md:flex-row md:items-end justify-between mb-8"
                >
                  <div>
                    <h1 className="text-4xl md:text-5xl font-heading font-bold text-text-primary">
                      {project.title}
                    </h1>
                    <p className="text-text-secondary text-sm mt-2">{project.category}</p>
                  </div>
                  <span className="mt-4 md:mt-0 px-4 py-1 text-xs uppercase font-body border border-accent text-accent rounded-full self-start md:self-auto">
                    {project.status}
                  </span>
                </motion.div>

                {/* Quick Stats */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10"
                >
                  <div className="bg-bg-card/60 border border-border-primary rounded-xl p-4 text-center">
                    <div className="text-2xl font-heading font-bold text-text-primary">
                      {project.technologies.length}
                    </div>
                    <div className="text-xs text-text-secondary uppercase tracking-wider">Tech Stack</div>
                  </div>
                  <div className="bg-bg-card/60 border border-border-primary rounded-xl p-4 text-center">
                    <div className="text-2xl font-heading font-bold text-text-primary">
                      {project.features.length}
                    </div>
                    <div className="text-xs text-text-secondary uppercase tracking-wider">Features</div>
                  </div>
                  <div className="bg-bg-card/60 border border-border-primary rounded-xl p-4 text-center">
                    <div className="text-2xl font-heading font-bold text-text-primary">
                      {project.status === "LIVE" ? "✓" : "–"}
                    </div>
                    <div className="text-xs text-text-secondary uppercase tracking-wider">Deployed</div>
                  </div>
                  <div className="bg-bg-card/60 border border-border-primary rounded-xl p-4 text-center">
                    <div className="text-2xl font-heading font-bold text-accent">●</div>
                    <div className="text-xs text-text-secondary uppercase tracking-wider">Active</div>
                  </div>
                </motion.div>

                {/* Overview */}
                <motion.section
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="mb-10"
                >
                  <h2 className="text-2xl font-heading font-bold text-text-primary mb-4">Overview</h2>
                  <p className="text-text-secondary leading-relaxed">{project.detailedDescription}</p>
                </motion.section>

                {/* Features */}
                <motion.section
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="mb-10"
                >
                  <h2 className="text-2xl font-heading font-bold text-text-primary mb-4">Key Features</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {project.features.map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-text-secondary">
                        <span className="text-accent mt-0.5">▹</span>
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </motion.section>

                {/* Architecture */}
                {project.architecture && (
                  <motion.section
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    className="mb-10"
                  >
                    <h2 className="text-2xl font-heading font-bold text-text-primary mb-4">Architecture</h2>
                    <div className="flex flex-wrap gap-6 text-sm font-body">
                      {Object.entries(project.architecture).map(([key, val]) => (
                        <div key={key} className="flex items-center gap-2">
                          <span className="text-text-muted uppercase text-xs">{key}</span>
                          <span className="text-text-primary font-medium">{val}</span>
                        </div>
                      ))}
                    </div>
                  </motion.section>
                )}

                {/* Tech Stack */}
                <motion.section
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="mb-10"
                >
                  <h2 className="text-2xl font-heading font-bold text-text-primary mb-4">Tech Stack</h2>
                  <div className="flex flex-wrap gap-3">
                    {project.technologies.map((tech) => (
                      <motion.span
                        key={tech}
                        whileHover={{ y: -2 }}
                        className="px-4 py-2 text-xs font-body border border-border-primary rounded-full text-text-secondary hover:border-accent hover:text-white transition-all duration-200"
                      >
                        {tech}
                      </motion.span>
                    ))}
                  </div>
                </motion.section>

                {/* Action Buttons */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="flex gap-4 mt-12"
                >
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full text-sm font-body font-medium hover:bg-gray-200 transition-colors"
                  >
                    Live Demo <FiExternalLink size={18} />
                  </a>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-6 py-3 border border-border-primary rounded-full text-sm font-body hover:border-accent transition-colors"
                  >
                    GitHub <FiGithub size={18} />
                  </a>
                </motion.div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}