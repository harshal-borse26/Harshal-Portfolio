import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    // Prevent body scroll
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  useEffect(() => {
    if (!project) return;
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
    }, 500);
    return () => clearTimeout(timer);
  }, [project]);

  if (!project) return null;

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
          exit={initial}
          transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="bg-bg-card border border-border-primary overflow-y-auto"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="fixed top-4 right-4 md:top-6 md:right-6 z-50 p-2.5 md:p-3 rounded-full bg-bg-primary/80 border border-border-primary text-text-secondary hover:text-white transition-colors touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <FiX size={20} />
          </button>

          <div className="min-h-screen flex flex-col">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="font-body text-sm text-green-500 space-y-2 px-6">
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
                className="px-5 md:px-10 lg:px-12 py-10 md:py-12 max-w-5xl mx-auto w-full"
              >
                {/* Hero Screenshot */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="rounded-2xl overflow-hidden border border-border-primary mb-8 md:mb-10"
                >
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-48 sm:h-64 md:h-80 lg:h-96 object-cover"
                  />
                </motion.div>

                {/* Title & Status */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-7 md:mb-8"
                >
                  <div>
                    <h1 className="text-[clamp(1.75rem,6vw,3rem)] font-heading font-bold text-text-primary leading-tight">
                      {project.title}
                    </h1>
                    <p className="text-text-secondary text-sm mt-1.5">{project.category}</p>
                  </div>
                  <span className="px-4 py-1.5 text-xs uppercase font-body border border-accent text-accent rounded-full self-start">
                    {project.status}
                  </span>
                </motion.div>

                {/* Quick Stats */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-10"
                >
                  {[
                    { val: project.technologies.length, label: "Tech Stack" },
                    { val: project.features.length, label: "Features" },
                    { val: project.status === "LIVE" ? "✓" : "–", label: "Deployed" },
                    { val: "●", label: "Active", accent: true },
                  ].map((stat, i) => (
                    <div key={i} className="bg-bg-card/60 border border-border-primary rounded-xl p-3.5 md:p-4 text-center">
                      <div className={`text-xl md:text-2xl font-heading font-bold ${stat.accent ? "text-accent" : "text-text-primary"}`}>
                        {stat.val}
                      </div>
                      <div className="text-[10px] md:text-xs text-text-secondary uppercase tracking-wider mt-0.5">{stat.label}</div>
                    </div>
                  ))}
                </motion.div>

                {/* Overview */}
                <motion.section
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="mb-8 md:mb-10"
                >
                  <h2 className="text-xl md:text-2xl font-heading font-bold text-text-primary mb-3 md:mb-4">Overview</h2>
                  <p className="text-[15px] md:text-base text-text-secondary leading-relaxed">{project.detailedDescription}</p>
                </motion.section>

                {/* Features */}
                <motion.section
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="mb-8 md:mb-10"
                >
                  <h2 className="text-xl md:text-2xl font-heading font-bold text-text-primary mb-3 md:mb-4">Key Features</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3">
                    {project.features.map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-text-secondary">
                        <span className="text-accent mt-0.5 shrink-0">▹</span>
                        <span className="text-[14px] md:text-base">{f}</span>
                      </div>
                    ))}
                  </div>
                </motion.section>

                {/* Architecture */}
                {project.architecture && (
                  <motion.section
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    className="mb-8 md:mb-10"
                  >
                    <h2 className="text-xl md:text-2xl font-heading font-bold text-text-primary mb-3 md:mb-4">Architecture</h2>
                    <div className="flex flex-wrap gap-4 md:gap-6 text-sm font-body">
                      {Object.entries(project.architecture).map(([key, val]) => (
                        <div key={key} className="flex items-center gap-2">
                          <span className="text-text-muted uppercase text-[10px] md:text-xs">{key}</span>
                          <span className="text-text-primary font-medium">{val}</span>
                        </div>
                      ))}
                    </div>
                  </motion.section>
                )}

                {/* Tech Stack */}
                <motion.section
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="mb-8 md:mb-10"
                >
                  <h2 className="text-xl md:text-2xl font-heading font-bold text-text-primary mb-3 md:mb-4">Tech Stack</h2>
                  <div className="flex flex-wrap gap-2 md:gap-3">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 md:px-4 py-1.5 md:py-2 text-xs font-body border border-border-primary rounded-full text-text-secondary hover:border-accent hover:text-white transition-all duration-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </motion.section>

                {/* Action Buttons */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="flex flex-col sm:flex-row gap-3 mt-10 md:mt-12"
                >
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 h-12 px-6 bg-white text-black rounded-xl text-sm font-body font-medium hover:bg-gray-200 transition-colors touch-manipulation"
                  >
                    Live Demo <FiExternalLink size={16} />
                  </a>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 h-12 px-6 border border-border-primary rounded-xl text-sm font-body hover:border-accent transition-colors touch-manipulation"
                  >
                    GitHub <FiGithub size={16} />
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