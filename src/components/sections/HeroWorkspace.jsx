import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import TechIcon from "../ui/TechIcon";

// Project data for terminal
const projects = [
  {
    name: "KidTales AI",
    status: "Deploying...",
    desc: "AWS Serverless Storytelling Platform",
    color: "text-blue-400",
  },
  {
    name: "EcoTrack",
    status: "Production Ready",
    desc: "Civic Issue Reporting & Resolution System",
    color: "text-green-500",
  },
  {
    name: "BookStore",
    status: "Live",
    desc: "Full-Stack MERN Application",
    color: "text-accent",
  },
];

// Orbit ring definitions
const orbitRings = [
  {
    radius: 90,          // inner ring
    speed: 0.6,          // degrees per frame (60fps → ~10 sec/rev clockwise)
    direction: 1,        // 1 = clockwise, -1 = counter‑clockwise
    items: [
      { name: "React", icon: "react", tooltip: "Frontend Library" },
      { name: "Node.js", icon: "nodejs", tooltip: "JavaScript Runtime" },
    ],
  },
  {
    radius: 140,         // medium ring
    speed: 0.4,
    direction: -1,       // counter‑clockwise
    items: [
      { name: "MongoDB", icon: "mongodb", tooltip: "NoSQL Database" },
      { name: "Express", icon: "express", tooltip: "Web Framework" },
      { name: "Git", icon: "git", tooltip: "Version Control" },
    ],
  },
  {
    radius: 190,         // outer ring
    speed: 0.25,
    direction: 1,
    items: [
      { name: "AWS", icon: "aws", tooltip: "Cloud Platform" },
      { name: "Lambda", icon: "lambda", tooltip: "Serverless Compute" },
      { name: "Docker", icon: "docker", tooltip: "Containerization" },
      { name: "JavaScript", icon: "javascript", tooltip: "Language" },
    ],
  },
];

// Helper to compute icon position from angle and radius
function getPosition(angleDeg, radius) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Math.cos(rad) * radius,
    y: Math.sin(rad) * radius,
  };
}

export default function HeroWorkspace() {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [currentProject, setCurrentProject] = useState(0);
  const [paused, setPaused] = useState(false);

  // Orbit angles (one per ring)
  const angles = useRef(orbitRings.map(() => 0));

  // Mouse parallax
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const workspaceTranslateX = useSpring(useTransform(mouseX, [0, 1], [-10, 10]), { stiffness: 200, damping: 20 });
  const workspaceTranslateY = useSpring(useTransform(mouseY, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 });

  // Responsive detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
      setIsTablet(window.innerWidth >= 640 && window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Rotate terminal projects every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentProject((prev) => (prev + 1) % projects.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Animation loop for orbits
  useEffect(() => {
    if (paused) return;
    let rafId;
    const loop = () => {
      orbitRings.forEach((ring, i) => {
        angles.current[i] = (angles.current[i] + ring.speed * ring.direction) % 360;
      });
      // Force re-render (we'll read angles.current in render)
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  const handleMouseMove = useCallback((e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  }, [mouseX, mouseY]);

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  // Adjust radii for tablet
  const scaleFactor = isTablet ? 0.7 : 1;
  const mobileRadii = isMobile;

  // Determine which icons to show on mobile (only 4)
  const mobileIcons = isMobile
    ? orbitRings.flatMap((ring) => ring.items).filter((_, idx) => idx < 4)
    : null;

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: workspaceTranslateX, y: workspaceTranslateY }}
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 3.2, duration: 0.8, ease: "easeOut" }}
      className="relative w-full h-[500px] md:h-[600px] flex items-center justify-center"
    >
      {/* Background noise */}
      <div className="absolute inset-0 bg-[url('/assets/noise.jpg')] opacity-[0.02] pointer-events-none" />

      {/* Terminal Window (floating) */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
        className="absolute z-30 w-[280px] sm:w-[320px] md:w-[360px] bg-bg-card/90 backdrop-blur-lg border border-border-primary rounded-xl shadow-2xl shadow-black/40 overflow-hidden"
      >
        <div className="flex items-center px-4 py-2 bg-bg-secondary border-b border-border-primary">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-text-muted/40" />
            <span className="w-3 h-3 rounded-full bg-text-muted/40" />
            <span className="w-3 h-3 rounded-full bg-text-muted/40" />
          </div>
          <div className="ml-3 text-xs font-body text-text-muted">terminal.sh</div>
        </div>
        <div className="p-5 min-h-[100px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentProject}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-green-500 text-sm">✓</span>
                <span className="text-sm font-body font-medium text-text-primary">
                  {projects[currentProject].name}
                </span>
              </div>
              <p className="text-xs text-text-secondary font-body mb-2">
                {projects[currentProject].desc}
              </p>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-text-muted">Status:</span>
                <span className={`text-xs font-medium ${projects[currentProject].color}`}>
                  {projects[currentProject].status}
                </span>
                {projects[currentProject].status === "Deploying..." && (
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Orbit rings (desktop/tablet) or simplified mobile icons */}
      {!isMobile ? (
        orbitRings.map((ring, ringIndex) => {
          const radius = ring.radius * scaleFactor;
          return ring.items.map((item, itemIndex) => {
            // Evenly distribute items around the circle
            const baseAngleOffset = (itemIndex / ring.items.length) * 360;
            const currentAngle = (angles.current[ringIndex] + baseAngleOffset) % 360;
            const { x, y } = getPosition(currentAngle, radius);

            return (
              <OrbitIcon
                key={item.name}
                item={item}
                x={x}
                y={y}
                ringIndex={ringIndex}
                depth={ringIndex}  // 0=inner(closest), 2=outer(far)
                onHoverStart={() => setPaused(true)}
                onHoverEnd={() => setPaused(false)}
              />
            );
          });
        })
      ) : (
        // Mobile: show only first 4 icons in a small cluster
        mobileIcons.map((item, i) => {
          const x = (i % 2 === 0 ? -60 : 60) * scaleFactor;
          const y = (i < 2 ? -60 : 60) * scaleFactor;
          return (
            <OrbitIcon
              key={item.name}
              item={item}
              x={x}
              y={y}
              ringIndex={0}
              depth={0}
              staticPosition
            />
          );
        })
      )}
    </motion.div>
  );
}

// Individual orbit icon with tooltip and micro‑animations
function OrbitIcon({ item, x, y, ringIndex, depth, staticPosition, onHoverStart, onHoverEnd }) {
  const [hovered, setHovered] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  // Depth scaling: inner ring icons are slightly larger and brighter
  const scale = depth === 0 ? 1.05 : depth === 1 ? 0.95 : 0.85;
  const opacity = depth === 0 ? 1 : depth === 1 ? 0.8 : 0.65;

  // Micro‑animations (subtle continuous motions)
  const microAnim = useMotionValue(0);
  useEffect(() => {
    const interval = setInterval(() => {
      microAnim.set((microAnim.get() + 0.02) % (Math.PI * 2));
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // Different animation per icon type
  let transformStyle = {};
  const phase = microAnim.get();
  switch (item.name) {
    case "React":
      transformStyle = { rotate: Math.sin(phase) * 3 };
      break;
    case "Node.js":
      transformStyle = { scale: 1 + Math.sin(phase * 2) * 0.02 };
      break;
    case "MongoDB":
      transformStyle = { y: Math.sin(phase * 1.5) * 3 };
      break;
    case "Git":
      transformStyle = { rotate: Math.cos(phase) * 2 };
      break;
    case "AWS":
      transformStyle = { boxShadow: `0 0 ${6 + Math.sin(phase) * 3}px rgba(177,90,43,0.2)` };
      break;
    default:
      transformStyle = {};
  }

  const handleClick = () => {
    // Interactive shortcuts
    switch (item.name) {
      case "React":
        document.getElementById("skills")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "AWS":
        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "MongoDB":
        document.getElementById("skills")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "Node.js":
        document.getElementById("philosophy")?.scrollIntoView({ behavior: "smooth" });
        break;
      default:
        // no action
    }
  };

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 z-10"
      style={{
        x: staticPosition ? x : x,
        y: staticPosition ? y : y,
        scale: scale,
        opacity: opacity,
        ...transformStyle,
      }}
      whileHover={{ scale: 1.15, rotate: 0, y: -6, transition: { type: "spring", stiffness: 300 } }}
      onHoverStart={() => {
        setHovered(true);
        setTooltipVisible(true);
        onHoverStart && onHoverStart();
      }}
      onHoverEnd={() => {
        setHovered(false);
        setTooltipVisible(false);
        onHoverEnd && onHoverEnd();
      }}
      onClick={handleClick}
    >
      <div className="relative -translate-x-1/2 -translate-y-1/2 group cursor-pointer">
        <div
          className={`w-10 h-10 md:w-12 md:h-12 bg-bg-primary/80 backdrop-blur-sm border rounded-xl flex items-center justify-center transition-all duration-300 ${
            hovered
              ? "border-accent shadow-lg shadow-accent/20"
              : "border-border-primary"
          }`}
        >
          <TechIcon
            name={item.icon}
            className={`transition-colors duration-300 ${
              hovered ? "text-accent" : "text-text-secondary"
            }`}
            size={20}
          />
        </div>
        {/* Tooltip */}
        <AnimatePresence>
          {tooltipVisible && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="absolute -top-14 left-1/2 -translate-x-1/2 bg-bg-card/90 backdrop-blur-md border border-border-primary rounded-lg px-3 py-1.5 shadow-xl pointer-events-none whitespace-nowrap"
            >
              <p className="text-xs font-body text-text-primary">{item.name}</p>
              <p className="text-[10px] text-text-secondary">{item.tooltip}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}