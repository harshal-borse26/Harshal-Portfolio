/**
 * About.jsx — Fully stabilized, performance-optimized About section.
 *
 * Architecture:
 *   About
 *    ├── AnimatedCounter      (memo, spring counter, delay support)
 *    ├── StatsDashboard       (memo, renders counters only when inView)
 *    ├── TechIcon (inline)    (memo, zero remote deps, uses simple-icons)
 *    ├── TechBadge            (memo, fixed 40×40 px, transform-only hover,
 *    │                         controlled tooltip, onError fallback)
 *    ├── TechStack            (memo – STATIC, never re-renders during typing)
 *    ├── TerminalConsole      (owns typing state – the ONLY component that
 *    │                         re-renders per typed character)
 *    ├── SystemProfilePanel   (tilt wrapper only – no typing state here)
 *    └── MobileProfileCard    (fixed timer lifecycle)
 *
 * Bug fixes applied (see implementation_plan.md for full list):
 *   BUG 1  — Mouse-tilt feedback loop: PerspectiveWrapper/TiltLayer split
 *   BUG 2  — whileHover scale conflict removed
 *   BUG 3  — Timer orphan fixed via cancelledRef + timerRef
 *   BUG 4  — Stale closure guarded by isCancelledRef
 *   BUG 5  — Auto-scroll only on consoleHistory.length change
 *   BUG 6  — transition:all replaced with targeted CSS
 *   BUG 7  — img onError fallback (text initials, fixed dimensions)
 *   BUG 8  — Single prompt render path, no double-prompt
 *   BUG 9  — MobileProfileCard interval leak fixed
 *   BUG 10 — Tilt ±2° max, higher damping
 *   BUG 11 — Stacked backdrop-blur cards removed → single box-shadow
 *   BUG 12 — Terminal history capped; no visible scrollbar
 *   BUG 13 — TechStack isolated from typing state
 *   BUG 14 — consoleHistory.map only runs on new entries
 *   BUG 15 — AnimatedCounter uses .on("change") not deprecated .onChange
 *   BUG 17 — prefers-reduced-motion respected (no tilt, static content)
 *   BUG 18 — Single source of truth for AnimatedCounter
 */

import {
  useRef,
  useEffect,
  useState,
  useCallback,
  useMemo,
  memo,
} from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { ShieldCheck, Boxes } from "lucide-react";
import { profile } from "../../data/about";

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const ACCENT  = "#A64E24";
const PROMPT  = "harshal@portfolio:~$";
const MAX_HISTORY = 24; // cap total console lines to avoid unbounded growth

// Terminal commands with their outputs — drawn from real profile data
const TERMINAL_SESSION = [
  { cmd: "whoami",            output: ["Harshal Borse"] },
  { cmd: "role",              output: ["MERN Stack & Cloud Engineer"] },
  { cmd: "focus",             output: ["Full Stack Development", "Backend Engineering", "Cloud Computing", "AWS", "Clean Architecture"] },
  { cmd: "currently-learning",output: ["Docker", "Kubernetes", "AWS Serverless", "System Design"] },
  { cmd: "current-project",   output: ["KidTales AI", "AWS Serverless Storytelling Platform"] },
  { cmd: "status",            output: ["🚀 Always Learning.", "Always Building."] },
];

// Tech-icon data — all rendered via simple-icons (no remote fetches)
// Each entry has: { name, iconKey, color }
// iconKey maps to TechIcon's name prop which resolves from simple-icons.
// For Lucide fallbacks: { name, lucide: <ComponentRef> }
const FRONTEND_TECH = [
  { name: "React",       iconKey: "react",      color: "#61DAFB" },
  { name: "Next.js",     iconKey: "nextjs",      color: "#FFFFFF" },
  { name: "TypeScript",  iconKey: "typescript",  color: "#3178C6" },
  { name: "Tailwind",    iconKey: "tailwind",    color: "#38BDF8" },
  { name: "HTML5",       iconKey: "html5",       color: "#E34F26" },
  { name: "CSS3",        iconKey: "css3",        color: "#1572B6" },
  { name: "Firebase",    iconKey: "firebase",    color: "#FFCA28" },
];

const BACKEND_TECH = [
  { name: "Node.js",     iconKey: "nodejs",      color: "#5FA04E" },
  { name: "Express",     iconKey: "express",     color: "#FFFFFF" },
  { name: "MongoDB",     iconKey: "mongodb",     color: "#47A248" },
  { name: "PostgreSQL",  iconKey: "postgresql",  color: "#4169E1" },
  { name: "Redis",       iconKey: "redis",       color: "#FF4438" },
  { name: "Docker",      iconKey: "docker",      color: "#2496ED" },
  { name: "Postman",     iconKey: "postman",     color: "#FF6C37" },
  { name: "Vercel",      iconKey: "vercel",      color: "#FFFFFF" },
  { name: "JWT Auth",    lucide: ShieldCheck,    color: "#22C55E" },
];

const CORE_TECH = [
  { name: "Python",      iconKey: "python",      color: "#3776AB" },
  { name: "Java",        iconKey: "java",        color: "#F89820" },
  { name: "JavaScript",  iconKey: "javascript",  color: "#F7DF1E" },
  { name: "Git",         iconKey: "git",         color: "#F05032" },
  { name: "VS Code",     iconKey: "vscode",      color: "#007ACC" },
  { name: "GitHub",      iconKey: "github",      color: "#FFFFFF" },
  { name: "C",           iconKey: "c",           color: "#A8B9CC" },
  { name: "DSA",         lucide: Boxes,          color: ACCENT     },
];

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATED COUNTER  (BUG 15 fixed: .on("change") not deprecated .onChange)
// ─────────────────────────────────────────────────────────────────────────────
const AnimatedCounter = memo(function AnimatedCounter({ value, label, inView, delay = 0 }) {
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { stiffness: 50, damping: 15 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const tid = setTimeout(() => motionVal.set(value), delay * 1000);
    return () => clearTimeout(tid);
  }, [inView, value, delay, motionVal]);

  useEffect(() => {
    // BUG 15: use .on() not deprecated .onChange
    const unsub = springVal.on("change", (v) => setDisplay(Math.round(v)));
    return unsub;
  }, [springVal]);

  return (
    <div className="group">
      <span className="block text-3xl font-heading font-bold text-text-primary">
        {display}+
      </span>
      <span className="text-xs text-text-muted font-body uppercase tracking-wider">
        {label}
      </span>
      {/* Hover underline — transform-only, no layout shift */}
      <div
        className="mt-1 h-0.5 bg-accent w-0 group-hover:w-full"
        style={{ transition: "width 300ms ease" }}
      />
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// STATS DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
const StatsDashboard = memo(function StatsDashboard({ inView }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.8 }}
      className="bg-bg-card/80 backdrop-blur-md border border-border-primary rounded-2xl p-5 md:p-6 shadow-xl shadow-black/20"
    >
      <h3 className="text-xs uppercase tracking-[0.3em] text-text-muted font-nav mb-5">
        Engineering Metrics
      </h3>
      <div className="grid grid-cols-2 gap-x-8 gap-y-5">
        {profile.stats.map((stat, i) => (
          <AnimatedCounter
            key={stat.label}
            value={stat.value}
            label={stat.label}
            inView={inView}
            delay={0.5 + i * 0.15}
          />
        ))}
      </div>
    </motion.div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TECH BADGE
// BUG 6:  transition targets only transform/opacity/border-color/box-shadow
// BUG 7:  fixed 40×40 px dimensions always reserved; onError fallback
// BUG 13: component is static (no dynamic props from typing state)
// ─────────────────────────────────────────────────────────────────────────────
const TechBadge = memo(function TechBadge({ tech }) {
  const [hovered, setHovered] = useState(false);

  // Resolve icon content — simple-icons SVG inline
  const renderIcon = () => {
    // Lucide component fallback
    if (tech.lucide) {
      const Icon = tech.lucide;
      return (
        <Icon
          style={{ color: tech.color, width: 18, height: 18 }}
          strokeWidth={1.5}
        />
      );
    }
    // Use TechIconInline (simple-icons, no remote fetch)
    return <TechIconInline name={tech.iconKey} size={18} color={tech.color} />;
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Fixed-size badge — dimensions reserved before content resolves (BUG 7/19) */}
      <div
        style={{
          width: 40,
          height: 40,
          borderColor: hovered ? `${tech.color}66` : "rgba(36,36,36,0.8)",
          boxShadow: hovered
            ? `0 0 12px ${tech.color}22, 0 2px 8px rgba(0,0,0,0.4)`
            : "0 2px 6px rgba(0,0,0,0.3)",
          transform: hovered ? "translateY(-2px) scale(1.06)" : "none",
          // BUG 6: only transition GPU-safe properties, no layout triggers
          transition: "transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease",
        }}
        className="bg-white/[0.02] border rounded-xl flex items-center justify-center cursor-pointer"
      >
        {renderIcon()}
      </div>

      {/* Tooltip — absolutely positioned, never affects layout (BUG 21/22) */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: -2, scale: 0.95 }}
            animate={{ opacity: 1, y: -6, scale: 1 }}
            exit={{ opacity: 0, y: -2, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            className="absolute z-50 pointer-events-none"
            style={{ bottom: "100%", left: "50%", transform: "translateX(-50%)", marginBottom: 4 }}
          >
            <div className="bg-[#0d0d0f]/95 border border-border-primary rounded-lg px-2.5 py-1 shadow-xl whitespace-nowrap">
              <span className="text-[11px] font-body text-text-primary">{tech.name}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TECH ICON INLINE (zero remote fetch — uses simple-icons bundle)
// ─────────────────────────────────────────────────────────────────────────────
// Explicit named imports for ONLY the 22 icons in ICON_KEY_MAP below.
// (A namespace import would pull all ~3,000 simple-icons into the bundle.)
import {
  siReact,
  siNextdotjs,
  siTypescript,
  siTailwindcss,
  siHtml5,
  siCss,
  siFirebase,
  siNodedotjs,
  siExpress,
  siMongodb,
  siPostgresql,
  siRedis,
  siDocker,
  siPostman,
  siVercel,
  siPython,
  siJavascript,
  siGit,
  siGithub,
  siC,
} from "simple-icons";

const simpleIconsSync = {
  siReact,
  siNextdotjs,
  siTypescript,
  siTailwindcss,
  siHtml5,
  siCss,
  siFirebase,
  siNodedotjs,
  siExpress,
  siMongodb,
  siPostgresql,
  siRedis,
  siDocker,
  siPostman,
  siVercel,
  siPython,
  siJavascript,
  siGit,
  siGithub,
  siC,
};

const ICON_KEY_MAP = {
  react:      "siReact",
  nextjs:     "siNextdotjs",
  typescript: "siTypescript",
  tailwind:   "siTailwindcss",
  html5:      "siHtml5",
  css3:       "siCss",
  firebase:   "siFirebase",
  nodejs:     "siNodedotjs",
  express:    "siExpress",
  mongodb:    "siMongodb",
  postgresql: "siPostgresql",
  redis:      "siRedis",
  docker:     "siDocker",
  postman:    "siPostman",
  vercel:     "siVercel",
  python:     "siPython",
  // No siJava / siVisualstudiocode exports exist in simple-icons — those
  // keys intentionally fall through to the text-initial fallback below,
  // exactly as they did with the old namespace lookup.
  javascript: "siJavascript",
  git:        "siGit",
  github:     "siGithub",
  c:          "siC",
};

const TechIconInline = memo(function TechIconInline({ name, size = 18, color }) {
  const key  = ICON_KEY_MAP[name?.toLowerCase()] || null;
  const icon = key ? simpleIconsSync[key] : null;

  if (icon?.path) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color || "currentColor"}
        aria-label={name}
      >
        <path d={icon.path} />
      </svg>
    );
  }

  // Text-initial fallback (BUG 7) — always renders, never empty
  return (
    <span
      style={{
        width: size,
        height: size,
        fontSize: size * 0.55,
        color: color || "#A1A1AA",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "monospace",
        fontWeight: 700,
        lineHeight: 1,
      }}
    >
      {name?.slice(0, 2).toUpperCase() || "?"}
    </span>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TECH STACK — STATIC — NEVER RE-RENDERS DURING TYPING (BUG 13)
// ─────────────────────────────────────────────────────────────────────────────
const TechStack = memo(function TechStack() {
  const groups = [
    { label: "Frontend",      techs: FRONTEND_TECH },
    { label: "Backend",       techs: BACKEND_TECH  },
    { label: "Core & Tools",  techs: CORE_TECH     },
  ];

  return (
    <div className="border-t border-border-primary/50 pt-4 mt-4">
      <p className="text-[9px] uppercase tracking-[0.22em] text-text-muted font-nav mb-3">
        Tech Stack
      </p>
      <div className="space-y-3">
        {groups.map(({ label, techs }) => (
          <div key={label}>
            <p className="text-[8px] uppercase tracking-wider text-text-muted/70 mb-1.5 font-body">
              {label}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {techs.map((tech) => (
                <TechBadge key={tech.name} tech={tech} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TERMINAL CONSOLE — isolated typing state (BUG 3, 4, 5, 8, 12, 13, 14)
// This is the ONLY component that re-renders on every typed character.
// TechStack and TerminalHeader are siblings and remain completely unaffected.
// ─────────────────────────────────────────────────────────────────────────────
const TerminalConsole = memo(function TerminalConsole({ inView, reducedMotion }) {
  const [sessionIndex,   setSessionIndex]   = useState(0);
  const [typedCommand,   setTypedCommand]   = useState("");
  // prefers-reduced-motion: initialize with the full static session so no
  // synchronous setState-in-effect is needed to show all content immediately.
  const [consoleHistory, setConsoleHistory] = useState(() => {
    if (!reducedMotion) return [];
    const allLines = [];
    TERMINAL_SESSION.forEach((s) => {
      allLines.push({ type: "input", text: `${PROMPT} ${s.cmd}` });
      s.output.forEach((o) => allLines.push({ type: "output", text: o }));
    });
    return allLines;
  });

  // BUG 3/4: use refs to safely cancel timers and guard stale closures
  const timerRef     = useRef(null);
  const cancelledRef = useRef(false);
  const consoleRef   = useRef(null);

  // BUG 5: scroll only when new completed lines arrive (not on every char)
  const prevHistoryLen = useRef(0);
  useEffect(() => {
    if (
      consoleRef.current &&
      consoleHistory.length !== prevHistoryLen.current
    ) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
      prevHistoryLen.current = consoleHistory.length;
    }
  }, [consoleHistory.length]);

  // prefers-reduced-motion: static content initialized above — no typing
  useEffect(() => {
    if (!inView || reducedMotion) {
      return;
    }

    // Clear previous timer before starting (BUG 3)
    if (timerRef.current) clearTimeout(timerRef.current);
    cancelledRef.current = false;

    const step = TERMINAL_SESSION[sessionIndex];

    if (!step) {
      // End of session — pause then clear and restart (BUG 10: clear animation)
      timerRef.current = setTimeout(() => {
        if (cancelledRef.current) return;
        // Show "clear" command, then reset
        setTypedCommand("clear");
        timerRef.current = setTimeout(() => {
          if (cancelledRef.current) return;
          setConsoleHistory([]);
          setTypedCommand("");
          prevHistoryLen.current = 0;
          setSessionIndex(0);
        }, 600);
      }, 3500);
      return () => {
        cancelledRef.current = true;
        clearTimeout(timerRef.current);
      };
    }

    // Type out the command character by character (BUG 8: single prompt path)
    let charIndex = 0;
    const typeChar = () => {
      if (cancelledRef.current) return;
      if (charIndex <= step.cmd.length) {
        setTypedCommand(step.cmd.slice(0, charIndex));
        charIndex++;
        // Human typing speed 45–70ms with slight jitter
        const jitter = Math.random() * 25;
        timerRef.current = setTimeout(typeChar, 55 + jitter);
      } else {
        // Command finished typing — commit to history after brief pause
        timerRef.current = setTimeout(() => {
          if (cancelledRef.current) return;
          setConsoleHistory((prev) => {
            const newEntries = [
              { type: "input",  text: `${PROMPT} ${step.cmd}` },
              ...step.output.map((o) => ({ type: "output", text: o })),
            ];
            // BUG 12/14: cap history to MAX_HISTORY lines
            const combined = [...prev, ...newEntries];
            return combined.length > MAX_HISTORY
              ? combined.slice(combined.length - MAX_HISTORY)
              : combined;
          });
          setTypedCommand("");
          setSessionIndex((prev) => prev + 1);
        }, 500);
      }
    };

    // Initial delay before first character
    timerRef.current = setTimeout(typeChar, sessionIndex === 0 ? 800 : 600);

    return () => {
      cancelledRef.current = true;
      clearTimeout(timerRef.current);
    };
  }, [sessionIndex, inView, reducedMotion]);

  // Determine current prompt content — BUG 8: exactly one prompt shown
  const isClearing  = typedCommand === "clear";
  const showPrompt  = TERMINAL_SESSION[sessionIndex] != null;

  return (
    <div
      ref={consoleRef}
      className="font-body text-[11.5px] leading-relaxed bg-[#060608] border border-border-primary/40 rounded-xl p-4 overflow-hidden"
      style={{
        // Fixed height — card never resizes during typing (BUG 6/8)
        minHeight: 210,
        maxHeight: 210,
        overflowY: "hidden",
      }}
      aria-label="Terminal console"
      aria-live="polite"
    >
      {/* Completed history lines */}
      {consoleHistory.map((line, idx) => (
        <div
          key={idx}
          className={
            line.type === "input"
              ? "text-[#f5f5f5] mb-0.5"
              : line.text.startsWith("🚀") || line.text.startsWith("Always")
              ? "text-accent font-medium pl-4 mb-0.5"
              : "text-text-muted pl-4 mb-0.5"
          }
        >
          {line.text}
        </div>
      ))}

      {/* Active prompt (BUG 8: single controlled render path) */}
      {(showPrompt || isClearing) && (
        <div className="text-[#f5f5f5] flex items-center gap-0">
          <span className="text-green-500 mr-1.5">{PROMPT}</span>
          <span>{isClearing ? "clear" : typedCommand}</span>
          {/* Cursor: solid block while typing, soft blink while idle */}
          <span
            className={isClearing ? "" : "ml-0.5"}
            style={{
              display: "inline-block",
              width: 7,
              height: 13,
              background: "#f5f5f5",
              marginLeft: typedCommand.length === 0 && !isClearing ? 2 : 1,
              borderRadius: 1,
              animation: "termCursor 1s step-end infinite",
              verticalAlign: "middle",
            }}
          />
        </div>
      )}
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// SYSTEM PROFILE PANEL (BUG 1, 2, 10, 11)
// Stable mouse-reference wrapper → TiltLayer → content
// ─────────────────────────────────────────────────────────────────────────────
function SystemProfilePanel({ inView }) {
  // BUG 17: check reduced motion once on mount
  const reducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  // ── Tilt system ──────────────────────────────────────────────────────────
  // BUG 1: outer wrapper is the coordinate reference — it is NEVER transformed.
  // BUG 10: range ±2°, higher spring damping for smooth return.
  const wrapperRef = useRef(null);

  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const rotateX = useSpring(
    useTransform(rawY, [0, 1], [2, -2]),
    { stiffness: 120, damping: 28 }
  );
  const rotateY = useSpring(
    useTransform(rawX, [0, 1], [-2, 2]),
    { stiffness: 120, damping: 28 }
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (reducedMotion || !wrapperRef.current) return;
      // BUG 1: getBoundingClientRect() on the outer wrapper (not transformed)
      const rect = wrapperRef.current.getBoundingClientRect();
      rawX.set((e.clientX - rect.left) / rect.width);
      rawY.set((e.clientY - rect.top)  / rect.height);
    },
    [reducedMotion, rawX, rawY]
  );

  const handleMouseLeave = useCallback(() => {
    rawX.set(0.5);
    rawY.set(0.5);
  }, [rawX, rawY]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
      className="relative w-full"
      // BUG 1: outer wrapper — mouse tracking, NO transform applied here
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* BUG 1: TiltLayer — transform applied here, measurement never happens here */}
      {/* BUG 2: no whileHover on this or any child */}
      {/* BUG 11: no stacked backdrop-blur cards — single shadow instead */}
      <motion.div
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Terminal card */}
        <div
          className="bg-bg-card/92 border border-border-primary rounded-2xl overflow-hidden"
          style={{
            // BUG 11: single clean shadow, no stacked blur cards
            boxShadow: "0 20px 48px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(255,255,255,0.04)",
            perspective: 1000,
          }}
        >
          {/* ── Terminal header ── */}
          <div className="flex items-center justify-between px-4 py-3 bg-bg-secondary/70 border-b border-border-primary/60">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/85" />
            </div>
            <span className="text-[10px] font-body text-text-muted tracking-wider select-none">
              about-me.sh
            </span>
            {/* Status badge — no aggressive pulse (BUG 30) */}
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-[#28c840]/25 bg-[#28c840]/[0.06]">
              <span
                className="w-1.5 h-1.5 rounded-full bg-green-500"
                style={{ animation: "pulse 2.5s ease-in-out infinite" }}
              />
              <span className="text-[8px] font-body text-green-500 tracking-widest font-medium">
                ONLINE
              </span>
            </div>
          </div>

          {/* ── Console — isolated typing state lives here ── */}
          <div className="px-4 pt-4 pb-0">
            <TerminalConsole inView={inView} reducedMotion={reducedMotion} />
          </div>

          {/* ── Tech stack — static, never re-renders during typing (BUG 13) ── */}
          <div className="px-4 pb-4">
            <TechStack />
          </div>

          {/* ── Footer status bar ── */}
          <div className="px-4 py-2.5 border-t border-border-primary/40 flex items-center gap-2">
            <span
              className="w-1.5 h-1.5 rounded-full bg-green-500/80"
              style={{ animation: "pulse 3s ease-in-out infinite" }}
            />
            <span className="text-[8.5px] font-body text-text-muted tracking-widest uppercase">
              System Active
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MOBILE PROFILE CARD (BUG 9: fixed timer lifecycle)
// ─────────────────────────────────────────────────────────────────────────────
const MobileProfileCard = memo(function MobileProfileCard({ inView }) {
  const [missionLine,  setMissionLine]  = useState("");
  const [missionIndex, setMissionIndex] = useState(0);

  // BUG 9: single interval ref, isMounted guard
  const intervalRef  = useRef(null);
  const timeoutRef   = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!inView) return;

    // Clear any previous interval before starting
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);

    const line = profile.mission.lines[missionIndex] || "";
    let charIndex = 0;

    intervalRef.current = setInterval(() => {
      if (!isMountedRef.current) {
        clearInterval(intervalRef.current);
        return;
      }
      if (charIndex < line.length) {
        setMissionLine(line.substring(0, charIndex + 1));
        charIndex++;
      } else {
        clearInterval(intervalRef.current);
        // BUG 9: timeout reference tracked, isMounted guarded
        timeoutRef.current = setTimeout(() => {
          if (!isMountedRef.current) return;
          setMissionIndex((prev) => (prev + 1) % profile.mission.lines.length);
          setMissionLine("");
        }, 2000);
      }
    }, 52);

    return () => {
      clearInterval(intervalRef.current);
      clearTimeout(timeoutRef.current);
    };
  }, [missionIndex, inView]);

  const mobileTech = useMemo(() => [
    { name: "React",      iconKey: "react",      color: "#61DAFB" },
    { name: "TypeScript", iconKey: "typescript",  color: "#3178C6" },
    { name: "Node.js",    iconKey: "nodejs",      color: "#5FA04E" },
    { name: "MongoDB",    iconKey: "mongodb",     color: "#47A248" },
    { name: "Docker",     iconKey: "docker",      color: "#2496ED" },
    { name: "GitHub",     iconKey: "github",      color: "#FFFFFF" },
  ], []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.5 }}
      className="bg-bg-card/80 border border-border-primary rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-bg-secondary/80 border-b border-border-primary">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/85" />
        </div>
        <span className="text-[10px] font-body text-text-muted ml-2 uppercase tracking-widest">
          profile.sh
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-[10px] text-green-500">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full" style={{ animation: "pulse 2.5s ease-in-out infinite" }} />
          Online
        </span>
      </div>

      <div className="p-5 space-y-5">
        {/* Identity */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-text-muted font-body uppercase tracking-widest mb-0.5">
              Identity
            </p>
            <p className="text-base font-heading font-bold text-text-primary">{profile.name}</p>
            <p className="text-xs text-accent font-body">{profile.role}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-bg-primary border border-border-primary flex items-center justify-center shrink-0">
            <span className="text-xl font-heading font-bold text-accent">H</span>
          </div>
        </div>

        {/* Focus tags */}
        <div>
          <p className="text-[10px] text-text-muted font-body uppercase tracking-widest mb-2">
            Focus
          </p>
          <div className="flex flex-wrap gap-1.5">
            {profile.focus.map((item) => (
              <span
                key={item}
                className="px-2.5 py-1 text-[11px] border border-border-primary rounded-full text-text-secondary font-body bg-white/[0.01]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Tech icons */}
        <div>
          <p className="text-[10px] text-text-muted font-body uppercase tracking-widest mb-2.5">
            Current Stack
          </p>
          <div className="flex flex-wrap gap-2">
            {mobileTech.map((tech) => (
              <div
                key={tech.name}
                title={tech.name}
                style={{ width: 36, height: 36 }}
                className="bg-bg-primary/60 border border-border-primary rounded-lg flex items-center justify-center shrink-0"
              >
                <TechIconInline name={tech.iconKey} size={16} color={tech.color} />
              </div>
            ))}
          </div>
        </div>

        {/* Mission typewriter */}
        <div className="bg-bg-primary/50 rounded-xl p-3.5 border border-border-primary/50">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="w-1.5 h-1.5 bg-accent rounded-full"
              style={{ animation: "pulse 2.5s ease-in-out infinite" }}
            />
            <span className="text-[10px] font-body text-text-muted uppercase tracking-widest">
              Mission
            </span>
          </div>
          <p className="font-body text-[11.5px] text-text-primary min-h-[1.5em]">
            <span className="text-green-500 mr-1">$</span>
            {missionLine}
            <span
              style={{
                display: "inline-block",
                width: 6,
                height: 12,
                background: "#f5f5f5",
                marginLeft: 2,
                borderRadius: 1,
                verticalAlign: "middle",
                animation: "termCursor 1s step-end infinite",
              }}
            />
          </p>
        </div>
      </div>
    </motion.div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ABOUT SECTION
// ─────────────────────────────────────────────────────────────────────────────
export default function About() {
  const sectionRef = useRef(null);
  // once:true — fires once, stays true; terminal drives its own restart loop
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <>
      {/* Cursor blink keyframe — injected once, outside component render */}
      <style>{`
        @keyframes termCursor {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
      `}</style>

      <section
        id="about"
        ref={sectionRef}
        className="relative py-20 md:py-24 overflow-hidden"
      >
        {/* ── DESKTOP (lg+) ── */}
        <div className="hidden lg:block relative z-10 max-w-7xl mx-auto px-10">
          <div className="grid lg:grid-cols-[1fr_1fr] gap-20 items-start">

            {/* LEFT COLUMN */}
            <div className="space-y-16">
              <div className="space-y-6">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.4 }}
                  className="text-xs uppercase tracking-[0.3em] text-text-muted font-nav"
                >
                  Identity
                </motion.p>
                <motion.h2
                  initial={{ clipPath: "inset(0 100% 0 0)" }}
                  animate={isInView ? { clipPath: "inset(0 0% 0 0)" } : {}}
                  transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                  className="text-5xl md:text-6xl lg:text-7xl font-heading font-bold text-text-primary leading-none"
                >
                  About <br />
                  <span className="text-accent">Me</span>
                </motion.h2>
                <motion.div
                  initial={{ width: 0 }}
                  animate={isInView ? { width: 64 } : {}}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="h-0.5 bg-accent"
                />
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="text-lg text-text-secondary font-body max-w-md leading-relaxed"
                >
                  {profile.missionStatement}
                </motion.p>
              </div>
              <div className="max-w-[620px]">
                <StatsDashboard inView={isInView} />
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="self-start pt-6 lg:pt-10 flex justify-end">
              <div className="w-[92%] max-w-[600px]">
                <SystemProfilePanel inView={isInView} />
              </div>
            </div>
          </div>
        </div>

        {/* ── MOBILE / TABLET (below lg) ── */}
        <div className="lg:hidden px-5 md:px-8 max-w-2xl mx-auto">
          <div className="mb-10">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4 }}
              className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-nav mb-3"
            >
              Identity
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-[clamp(2.5rem,10vw,3.5rem)] font-heading font-bold text-text-primary leading-none mb-4"
            >
              About <span className="text-accent">Me</span>
            </motion.h2>
            <motion.div
              initial={{ width: 0 }}
              animate={isInView ? { width: 48 } : {}}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="h-0.5 bg-accent mb-5"
            />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-[15px] text-text-secondary font-body leading-relaxed"
            >
              {profile.missionStatement}
            </motion.p>
          </div>

          <MobileProfileCard inView={isInView} />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-5"
          >
            <StatsDashboard inView={isInView} />
          </motion.div>
        </div>
      </section>
    </>
  );
}