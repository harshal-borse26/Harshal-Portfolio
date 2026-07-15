import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";

// --- Realistic Deployment Steps for Terminal ---
const terminalLogs = [
  { text: "> npm run build", type: "cmd" },
  { text: "Creating production build...", type: "info" },
  { text: "✓ Compiled successfully (1.4s)", type: "success" },
  { text: "> serverless deploy --stage prod", type: "cmd" },
  { text: "Deploying KidTales AI to AWS Cloud...", type: "info" },
  { text: "✓ Uploading serverless assets (100%)", type: "info" },
  { text: "✓ CloudFormation stack update complete", type: "success" },
  { text: "✓ KidTales AI is Live", type: "header" },
  { text: "AWS Serverless Storytelling Platform", type: "desc" },
  { text: "Status: Live / Active", type: "status" },
  { text: "URL: https://kidtales.ai", type: "url" }
];

// --- Tech Orbit Configurations ---
const orbits = [
  // Small Ellipse
  {
    name: "React",
    url: "https://icon.icepanel.io/Technology/svg/React.svg",
    tooltip: "Frontend Library",
    rx: 130, ry: 65,
    size: 44,
    opacity: 0.65,
    zIndex: 25, // In front
    duration: 24,
    startAngle: 0,
    direction: 1, // Clockwise
    blur: false
  },
  {
    name: "MongoDB",
    url: "https://icon.icepanel.io/Technology/svg/MongoDB.svg",
    tooltip: "NoSQL Database",
    rx: 130, ry: 65,
    size: 42,
    opacity: 0.45,
    zIndex: 7, // Behind
    duration: 24,
    startAngle: Math.PI,
    direction: 1,
    blur: true
  },
  // Medium Ellipse
  {
    name: "Node.js",
    url: "https://icon.icepanel.io/Technology/svg/Node.js.svg",
    tooltip: "JavaScript Runtime",
    rx: 210, ry: 105,
    size: 46,
    opacity: 0.65,
    zIndex: 24, // In front
    duration: 32,
    startAngle: Math.PI / 4,
    direction: -1, // Counter-clockwise
    blur: false
  },
  {
    name: "Docker",
    url: "https://icon.icepanel.io/Technology/svg/Docker.svg",
    tooltip: "Containerization",
    rx: 210, ry: 105,
    size: 40,
    opacity: 0.55,
    zIndex: 21, // In front
    duration: 32,
    startAngle: (5 * Math.PI) / 4,
    direction: -1,
    blur: false
  },
  {
    name: "AWS",
    url: "https://icon.icepanel.io/Technology/svg/AWS.svg",
    tooltip: "Cloud Platform",
    rx: 210, ry: 105,
    size: 44,
    opacity: 0.45,
    zIndex: 8, // Behind
    duration: 32,
    startAngle: (3 * Math.PI) / 4,
    direction: -1,
    blur: true
  },
  {
    name: "TypeScript",
    url: "https://icon.icepanel.io/Technology/svg/TypeScript.svg",
    tooltip: "Typed JS",
    rx: 210, ry: 105,
    size: 40,
    opacity: 0.50,
    zIndex: 9, // Behind
    duration: 32,
    startAngle: (7 * Math.PI) / 4,
    direction: -1,
    blur: false
  },
  // Large Ellipse
  {
    name: "Next.js",
    url: "https://cdn.simpleicons.org/nextdotjs/ffffff",
    tooltip: "React Framework",
    rx: 290, ry: 145,
    size: 42,
    opacity: 0.60,
    zIndex: 22, // In front
    duration: 40,
    startAngle: Math.PI / 6,
    direction: 1, // Clockwise
    blur: false
  },
  {
    name: "JavaScript",
    url: "https://cdn.simpleicons.org/javascript/F7DF1E",
    tooltip: "Language",
    rx: 290, ry: 145,
    size: 38,
    opacity: 0.55,
    zIndex: 23, // In front
    duration: 40,
    startAngle: (5 * Math.PI) / 6,
    direction: 1,
    blur: false
  },
  {
    name: "GitHub",
    url: "https://cdn.simpleicons.org/github/ffffff",
    tooltip: "Version Control",
    rx: 290, ry: 145,
    size: 36,
    opacity: 0.40,
    zIndex: 6, // Behind
    duration: 40,
    startAngle: (7 * Math.PI) / 6,
    direction: 1,
    blur: true
  },
  {
    name: "PostgreSQL",
    url: "https://icon.icepanel.io/Technology/svg/PostgresSQL.svg",
    tooltip: "Database",
    rx: 290, ry: 145,
    size: 36,
    opacity: 0.45,
    zIndex: 5, // Behind
    duration: 40,
    startAngle: (11 * Math.PI) / 6,
    direction: 1,
    blur: true
  },
  {
    name: "Redis",
    url: "https://icon.icepanel.io/Technology/svg/Redis.svg",
    tooltip: "Caching",
    rx: 290, ry: 145,
    size: 38,
    opacity: 0.50,
    zIndex: 10, // Behind
    duration: 40,
    startAngle: Math.PI / 2,
    direction: 1,
    blur: false
  },
  {
    name: "Postman",
    url: "https://cdn.simpleicons.org/postman/FF6C37",
    tooltip: "API Testing",
    rx: 290, ry: 145,
    size: 38,
    opacity: 0.55,
    zIndex: 20, // In front
    duration: 40,
    startAngle: (3 * Math.PI) / 2,
    direction: 1,
    blur: false
  }
];

// Generate path coordinates dynamically for 60fps GPU acceleration
function generatePathKeyframes(rx, ry, startAngle, direction) {
  const steps = 60;
  const x = [];
  const y = [];
  for (let i = 0; i <= steps; i++) {
    const angle = startAngle + (i / steps) * 2 * Math.PI * direction;
    x.push(Math.cos(angle) * rx);
    y.push(Math.sin(angle) * ry);
  }
  return { x, y };
}

// Subtle slow particles
const particles = Array.from({ length: 15 }, (_, i) => ({
  id: i,
  x: Math.random() * 600 - 300,
  y: Math.random() * 400 - 200,
  size: Math.random() * 2 + 1,
  duration: Math.random() * 8 + 6,
  delay: Math.random() * -5
}));

export default function HeroWorkspace() {
  const containerRef = useRef(null);
  const [currentLine, setCurrentLine] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [terminalLines, setTerminalLines] = useState([]);
  
  // Parallax Values
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 100, damping: 20 });
  const py = useSpring(rawY, { stiffness: 100, damping: 20 });

  // Parallax offsets for depth layering
  const terminalX = useTransform(px, (v) => v * 6);
  const terminalY = useTransform(py, (v) => v * 6);
  const orbitsPX = useTransform(px, (v) => v * 10);
  const orbitsPY = useTransform(py, (v) => v * 10);
  const particlesPX = useTransform(px, (v) => v * 15);
  const particlesPY = useTransform(py, (v) => v * 15);

  // Command-line deployment script simulation
  useEffect(() => {
    let timer;
    const log = terminalLogs[currentLine];

    if (!log) {
      // Loop reset
      timer = setTimeout(() => {
        setTerminalLines([]);
        setTypedText("");
        setCurrentLine(0);
      }, 5000);
      return () => clearTimeout(timer);
    }

    if (log.type === "cmd") {
      let charIndex = 0;
      const type = () => {
        if (charIndex <= log.text.length) {
          setTypedText(log.text.slice(0, charIndex));
          charIndex++;
          timer = setTimeout(type, 60);
        } else {
          timer = setTimeout(() => {
            setTerminalLines((prev) => [...prev, log]);
            setTypedText("");
            setCurrentLine((c) => c + 1);
          }, 800);
        }
      };
      type();
    } else {
      timer = setTimeout(() => {
        setTerminalLines((prev) => [...prev, log]);
        setCurrentLine((c) => c + 1);
      }, log.type === "success" || log.type === "status" ? 1000 : 600);
    }

    return () => clearTimeout(timer);
  }, [currentLine]);

  const handleMouseMove = useCallback((e) => {
    if (!containerRef.current) return;
    const r = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    rawX.set(nx);
    rawY.set(ny);
  }, [rawX, rawY]);

  const handleMouseLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="absolute inset-0 w-full h-full flex items-center justify-center select-none overflow-visible"
    >
      {/* ── PARALLAX ORBITAL SYSTEM CENTERED ON SHIFTED MIDPOINT ── */}
      <motion.div
        style={{
          x: orbitsPX,
          y: orbitsPY,
          // Center terminal system inside the right column (perfect 50/50 balance)
          left: "12%",
          top: "17%"
        }}
        className="absolute w-[800px] h-[500px] flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        {/* Subtle Ellipse Guide Paths */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.08]" style={{ overflow: 'visible' }}>
          <ellipse cx="400" cy="250" rx="130" ry="65" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" fill="none" strokeDasharray="3 5" />
          <ellipse cx="400" cy="250" rx="210" ry="105" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" fill="none" strokeDasharray="3 5" />
          <ellipse cx="400" cy="250" rx="290" ry="145" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" fill="none" strokeDasharray="3 5" />
        </svg>

        {/* Orbiting Icons */}
        {orbits.map((item) => {
          const keyframes = generatePathKeyframes(item.rx, item.ry, item.startAngle, item.direction);
          const [hovered, setHovered] = useState(false);

          return (
            <motion.div
              key={item.name}
              style={{
                zIndex: item.zIndex,
                x: keyframes.x,
                y: keyframes.y,
              }}
              animate={{
                x: keyframes.x,
                y: keyframes.y,
              }}
              transition={{
                duration: item.duration,
                repeat: Infinity,
                ease: "linear"
              }}
              whileHover={{
                scale: 1.08,
                zIndex: 35,
                transition: { type: "spring", stiffness: 250, damping: 15 }
              }}
              onHoverStart={() => setHovered(true)}
              onHoverEnd={() => setHovered(false)}
              className="absolute cursor-pointer"
            >
              <div
                style={{
                  width: item.size,
                  height: item.size,
                  translateX: -item.size / 2,
                  translateY: -item.size / 2,
                  filter: item.blur ? "blur(0.8px)" : "none",
                }}
                className="relative group rounded-xl bg-bg-card/75 backdrop-blur-md border border-border-primary/50 shadow-md flex items-center justify-center transition-all duration-300 hover:border-accent/40 hover:shadow-[0_0_15px_rgba(177,90,43,0.15)]"
              >
                <img
                  src={item.url}
                  alt={item.name}
                  style={{ width: "50%", height: "50%" }}
                  className="object-contain"
                />

                {/* Tooltip */}
                <AnimatePresence>
                  {hovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 5, scale: 0.95 }}
                      transition={{ duration: 0.12 }}
                      className="absolute -top-11 bg-bg-card/95 border border-border-primary rounded-lg px-2.5 py-1 shadow-lg pointer-events-none whitespace-nowrap text-[10px] font-body text-text-primary"
                    >
                      {item.name}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}

        {/* ── macOS-Style Terminal Centerpiece ── */}
        <motion.div
          style={{
            x: terminalX,
            y: terminalY,
            boxShadow: "0 28px 60px rgba(0,0,0,0.6), 0 0 30px rgba(177,90,43,0.05)",
          }}
          animate={{
            y: [0, -5, 0]
          }}
          transition={{
            duration: 12,
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "mirror"
          }}
          className="relative z-20 w-[350px] bg-[#0c0c0e]/95 border border-border-primary rounded-xl overflow-hidden translate-x-[-175px] translate-y-[-125px]"
        >
          {/* Header Bar */}
          <div className="flex items-center px-4 py-2.5 bg-bg-secondary/90 border-b border-border-primary">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/80" />
            </div>
            <div className="ml-3 text-[10px] font-body text-text-muted">terminal.sh</div>
            <div className="ml-auto flex items-center gap-1.5 bg-success/10 px-2 py-0.5 rounded-full border border-success/20">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[8px] font-body text-success font-semibold tracking-wider">RUNNING</span>
            </div>
          </div>

          {/* Terminal Console Panel */}
          <div className="p-4 font-body text-[11px] leading-relaxed min-h-[140px] flex flex-col justify-end text-text-secondary">
            <div className="flex-1 overflow-y-auto space-y-1.5 flex flex-col justify-end">
              {terminalLines.map((log, index) => {
                if (log.type === "header") {
                  return (
                    <div key={index} className="text-text-primary font-bold flex items-center gap-1.5 mt-1">
                      <span className="text-green-500">✓</span> {log.text}
                    </div>
                  );
                }
                if (log.type === "desc") {
                  return (
                    <div key={index} className="text-text-muted pl-4">
                      {log.text}
                    </div>
                  );
                }
                if (log.type === "status") {
                  return (
                    <div key={index} className="text-accent pl-4 flex items-center gap-1.5 font-semibold">
                      <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
                      {log.text}
                    </div>
                  );
                }
                if (log.type === "url") {
                  return (
                    <div key={index} className="text-blue-400 pl-4 underline">
                      {log.text}
                    </div>
                  );
                }
                return (
                  <div
                    key={index}
                    className={
                      log.type === "cmd"
                        ? "text-text-primary"
                        : log.type === "success"
                        ? "text-green-400 font-semibold"
                        : "text-text-muted"
                    }
                  >
                    {log.text}
                  </div>
                );
              })}

              {/* Typing Line */}
              {terminalLogs[currentLine]?.type === "cmd" && (
                <div className="text-text-primary">
                  {typedText}
                  <span className="animate-pulse ml-0.5">|</span>
                </div>
              )}
            </div>
          </div>

          {/* Continuous Progress / Loader */}
          <div className="h-px bg-border-primary mx-4" />
          <div className="flex items-center gap-3 px-4 py-2.5">
            <div className="flex-1 h-0.5 bg-border-primary/50 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent rounded-full"
                animate={{ width: ["0%", "100%"] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
              />
            </div>
            <span className="text-[8px] font-body text-text-muted uppercase tracking-widest">
              deploying
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* ── SUBTLE SLOW ORANGE BACKGROUND PARTICLES ── */}
      <motion.div
        style={{
          x: particlesPX,
          y: particlesPY,
        }}
        className="absolute inset-0 pointer-events-none"
      >
        {particles.map((p) => (
          <motion.div
            key={p.id}
            style={{
              width: p.size,
              height: p.size,
              left: `calc(50% + ${p.x}px)`,
              top: `calc(50% + ${p.y}px)`,
            }}
            animate={{
              y: [0, -40, 0],
              opacity: [0.15, 0.45, 0.15]
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute rounded-full bg-accent"
          />
        ))}
      </motion.div>
    </div>
  );
}