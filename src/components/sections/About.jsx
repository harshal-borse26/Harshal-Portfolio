import { useRef, useEffect, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { FiCheck, FiCircle } from "react-icons/fi";
import { ShieldCheck, Boxes } from "lucide-react";
import { profile } from "../../data/about";

// ----------------------------------------------------------------------
// Individual animated counter
// ----------------------------------------------------------------------
function AnimatedCounter({ value, label, inView, delay = 0 }) {
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { stiffness: 50, damping: 15 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const timeout = setTimeout(() => {
      motionVal.set(value);
    }, delay * 1000);
    return () => clearTimeout(timeout);
  }, [inView, value, delay]);

  useEffect(() => {
    const unsubscribe = springVal.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
    return unsubscribe;
  }, [springVal]);

  return (
    <div className="group">
      <span className="block text-3xl font-heading font-bold text-text-primary">
        {display}+
      </span>
      <span className="text-xs text-text-secondary font-body uppercase tracking-wider">
        {label}
      </span>
      <motion.div className="mt-1 h-0.5 bg-accent w-0 group-hover:w-full transition-all duration-300" />
    </div>
  );
}

// ----------------------------------------------------------------------
// Statistics dashboard widget
// ----------------------------------------------------------------------
function StatsDashboard({ inView }) {
  const stats = profile.stats;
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
        {stats.map((stat, i) => (
          <AnimatedCounter
            key={i}
            value={stat.value}
            label={stat.label}
            inView={inView}
            delay={0.5 + i * 0.15}
          />
        ))}
      </div>
    </motion.div>
  );
}

// ----------------------------------------------------------------------
// Tech stack lists with brand SVGs and Lucide icons
// ----------------------------------------------------------------------
const frontendTech = [
  { name: "React.js", url: "https://icon.icepanel.io/Technology/svg/React.svg" },
  { name: "Next.js", url: "https://icon.icepanel.io/Technology/png-shadow-512/Next.js.png" },
  { name: "TypeScript", url: "https://icon.icepanel.io/Technology/svg/TypeScript.svg" },
  { name: "Tailwind CSS", url: "https://icon.icepanel.io/Technology/svg/Tailwind-CSS.svg" },
  { name: "HTML5", url: "https://icon.icepanel.io/Technology/svg/HTML5.svg" },
  { name: "CSS3", url: "https://icon.icepanel.io/Technology/svg/CSS3.svg" },
  { name: "Firebase", url: "https://icon.icepanel.io/Technology/svg/Firebase.svg" }
];

const backendTech = [
  { name: "Node.js", url: "https://icon.icepanel.io/Technology/svg/Node.js.svg" },
  { name: "Express.js", url: "https://cdn.simpleicons.org/express/ffffff" },
  { name: "MongoDB", url: "https://cdn.simpleicons.org/mongodb/47A248" },
  { name: "PostgreSQL", url: "https://icon.icepanel.io/Technology/svg/PostgresSQL.svg" },
  { name: "Redis", url: "https://icon.icepanel.io/Technology/svg/Redis.svg" },
  { name: "Docker", url: "https://icon.icepanel.io/Technology/svg/Docker.svg" },
  { name: "Postman", url: "https://icon.icepanel.io/Technology/png-shadow-512/Postman.png" },
  { name: "Vercel", url: "https://cdn.simpleicons.org/vercel/ffffff" },
  { name: "JWT Auth", isLucide: true, iconName: "ShieldCheck" }
];

const coreTech = [
  { name: "Python", url: "https://icon.icepanel.io/Technology/svg/Python.svg" },
  { name: "Java", url: "https://icon.icepanel.io/Technology/svg/Java.svg" },
  { name: "JavaScript", url: "https://cdn.simpleicons.org/javascript/F7DF1E" },
  { name: "Git", url: "https://cdn.simpleicons.org/git/F05032" },
  { name: "VS Code", url: "https://icon.icepanel.io/Technology/svg/Visual-Studio-Code-%28VS-Code%29.svg" },
  { name: "GitHub", url: "https://cdn.simpleicons.org/github/ffffff" },
  { name: "C Language", url: "https://icon.icepanel.io/Technology/svg/C.svg" },
  { name: "DSA", isLucide: true, iconName: "Boxes" }
];

const terminalSession = [
  { cmd: "whoami", output: ["Harshal Borse"] },
  { cmd: "role", output: ["MERN Stack & Cloud Engineer"] },
  { cmd: "focus", output: ["Full Stack Development", "Backend Engineering", "Cloud Computing", "AWS", "Clean Architecture"] },
  { cmd: "currently-learning", output: ["Docker", "Kubernetes", "AWS Serverless", "System Design"] },
  { cmd: "current-project", output: ["KidTales AI", "AWS Serverless Storytelling Platform"] },
  { cmd: "status", output: ["🚀 Always Learning.", "Always Building."] }
];

function TechSquare({ tech }) {
  return (
    <div
      style={{ transition: "all 250ms ease-out" }}
      className="group w-[38px] h-[38px] bg-white/[0.02] border border-border-primary/80 rounded-xl flex items-center justify-center shadow-md cursor-pointer hover:-translate-y-1 hover:border-accent hover:bg-white/[0.06] hover:shadow-[0_0_15px_rgba(177,90,43,0.15)] relative"
      title={tech.name}
    >
      {tech.isLucide ? (
        tech.iconName === "ShieldCheck" ? (
          <ShieldCheck className="w-5 h-5 text-green-500 transition-transform duration-250 ease-out group-hover:scale-[1.08]" />
        ) : (
          <Boxes className="w-5 h-5 text-accent transition-transform duration-250 ease-out group-hover:scale-[1.08]" />
        )
      ) : (
        <img
          src={tech.url}
          alt={tech.name}
          className="w-5 h-5 object-contain transition-transform duration-250 ease-out group-hover:scale-[1.08]"
        />
      )}
    </div>
  );
}

// ----------------------------------------------------------------------
// System Profile Panel (right side – desktop Linux Terminal simulation)
// ----------------------------------------------------------------------
function SystemProfilePanel({ inView }) {
  const cardRef = useRef(null);
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(y, [0, 1], [4, -4]), { stiffness: 200, damping: 25 });
  const rotateY = useSpring(useTransform(x, [0, 1], [-4, 4]), { stiffness: 200, damping: 25 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width);
    y.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  const [sessionIndex, setSessionIndex] = useState(0);
  const [typedCommand, setTypedCommand] = useState("");
  const [consoleHistory, setConsoleHistory] = useState([]);
  const consoleRef = useRef(null);

  // Auto-scroll terminal logs internally
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [consoleHistory, typedCommand]);

  useEffect(() => {
    if (!inView) return;
    let timer;
    const step = terminalSession[sessionIndex];

    if (!step) {
      // Loop ends: clear and restart after a delay
      timer = setTimeout(() => {
        setTypedCommand("clear");
        timer = setTimeout(() => {
          setConsoleHistory([]);
          setTypedCommand("");
          setSessionIndex(0);
        }, 800);
      }, 5000);
      return () => clearTimeout(timer);
    }

    // Type out command string
    let charIndex = 0;
    const type = () => {
      if (charIndex <= step.cmd.length) {
        setTypedCommand(step.cmd.slice(0, charIndex));
        charIndex++;
        timer = setTimeout(type, 85);
      } else {
        // Show command execution output
        timer = setTimeout(() => {
          setConsoleHistory((prev) => [
            ...prev,
            { type: "input", text: `user@harshal-portfolio:~$ ${step.cmd}` },
            ...step.output.map((o) => ({ type: "output", text: o }))
          ]);
          setTypedCommand("");
          setSessionIndex((prev) => prev + 1);
        }, 600);
      }
    };

    timer = setTimeout(type, 1000);
    return () => clearTimeout(timer);
  }, [sessionIndex, inView]);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1200 }}
      initial={{ opacity: 0, x: 50 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
      className="relative w-full"
    >
      <div className="absolute inset-0 bg-bg-card/30 backdrop-blur-sm border border-border-primary rounded-2xl -rotate-2 scale-95 -z-10" style={{ transform: "translateZ(-30px)" }} />
      <div className="absolute inset-0 bg-bg-card/15 backdrop-blur-sm border border-border-primary rounded-2xl rotate-1 scale-90 -z-20" style={{ transform: "translateZ(-50px)" }} />

      <motion.div
        whileHover={{ scale: 1.01 }}
        style={{
          boxShadow: "0 25px 50px rgba(0,0,0,0.45), 0 0 35px rgba(177,90,43,0.03)"
        }}
        className="bg-bg-card/90 backdrop-blur-xl border border-border-primary rounded-2xl p-5 shadow-2xl relative z-10"
      >
        {/* Terminal Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-border-primary/60">
          <div className="flex gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/80" />
          </div>
          <span className="text-[11px] font-body text-text-muted select-none">about-me.sh</span>
          <div className="flex items-center gap-1.5 bg-success/10 px-2 py-0.5 rounded-full border border-success/20">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
            <span className="text-[8px] font-body text-success font-semibold tracking-wider">ONLINE</span>
          </div>
        </div>

        {/* Dynamic Simulated Console Area */}
        <div
          ref={consoleRef}
          className="font-body text-[12px] leading-relaxed text-text-secondary bg-[#070709]/80 border border-border-primary/50 rounded-xl p-4 min-h-[200px] max-h-[240px] overflow-y-auto space-y-1.5 scrollbar-thin"
        >
          {consoleHistory.map((line, idx) => (
            <div
              key={idx}
              className={
                line.type === "input"
                  ? "text-text-primary"
                  : line.text.startsWith("🚀")
                  ? "text-accent font-semibold pl-4"
                  : "text-text-muted pl-4"
              }
            >
              {line.text}
            </div>
          ))}

          {/* Active typing prompt */}
          {terminalSession[sessionIndex] && (
            <div className="text-text-primary">
              user@harshal-portfolio:~$ {typedCommand}
              <span className="animate-pulse ml-0.5">|</span>
            </div>
          )}

          {typedCommand === "clear" && (
            <div className="text-text-primary">
              user@harshal-portfolio:~$ clear
              <span className="animate-pulse ml-0.5">|</span>
            </div>
          )}
        </div>

        {/* Tech Stack organized by category */}
        <div className="border-t border-border-primary pt-5 mt-5">
          <h4 className="text-xs uppercase tracking-[0.2em] text-text-muted font-nav mb-4">Tech Stack</h4>
          <div className="space-y-4">
            <div>
              <p className="text-[9px] uppercase tracking-wider text-text-muted mb-2 font-mono">Frontend</p>
              <div className="flex flex-wrap gap-2">
                {frontendTech.map((tech) => (
                  <TechSquare key={tech.name} tech={tech} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-wider text-text-muted mb-2 font-mono">Backend</p>
              <div className="flex flex-wrap gap-2">
                {backendTech.map((tech) => (
                  <TechSquare key={tech.name} tech={tech} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-wider text-text-muted mb-2 font-mono">Core &amp; Tools</p>
              <div className="flex flex-wrap gap-2">
                {coreTech.map((tech) => (
                  <TechSquare key={tech.name} tech={tech} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ----------------------------------------------------------------------
// Mobile Profile Card – compact, intentionally designed
// ----------------------------------------------------------------------
function MobileProfileCard({ inView }) {
  const [missionLine, setMissionLine] = useState("");
  const [missionIndex, setMissionIndex] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let charIndex = 0;
    const line = profile.mission.lines[missionIndex] || "";
    const interval = setInterval(() => {
      if (charIndex < line.length) {
        setMissionLine(line.substring(0, charIndex + 1));
        charIndex++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setMissionIndex((prev) => (prev + 1) % profile.mission.lines.length);
          setMissionLine("");
        }, 2000);
      }
    }, 50);
    return () => clearInterval(interval);
  }, [missionIndex, inView]);

  const mobileTech = [
    { name: "React.js", url: "https://icon.icepanel.io/Technology/svg/React.svg" },
    { name: "TypeScript", url: "https://icon.icepanel.io/Technology/svg/TypeScript.svg" },
    { name: "Node.js", url: "https://icon.icepanel.io/Technology/svg/Node.js.svg" },
    { name: "MongoDB", url: "https://cdn.simpleicons.org/mongodb/47A248" },
    { name: "Docker", url: "https://icon.icepanel.io/Technology/svg/Docker.svg" },
    { name: "GitHub", url: "https://cdn.simpleicons.org/github/ffffff" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.5 }}
      className="bg-bg-card/80 border border-border-primary rounded-2xl overflow-hidden"
    >
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-bg-secondary/80 border-b border-border-primary">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-text-muted/40" />
          <span className="w-2.5 h-2.5 rounded-full bg-text-muted/40" />
          <span className="w-2.5 h-2.5 rounded-full bg-text-muted/40" />
        </div>
        <span className="text-[10px] font-body text-text-muted ml-2 uppercase tracking-widest">profile.sys</span>
        <span className="ml-auto flex items-center gap-1.5 text-[10px] text-text-muted">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          Building
        </span>
      </div>

      <div className="p-5 space-y-5">
        {/* Identity row */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] text-text-muted font-body uppercase tracking-widest mb-0.5">Identity</p>
            <p className="text-base font-heading font-bold text-text-primary">{profile.name}</p>
            <p className="text-xs text-accent font-body">{profile.role}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-bg-primary border border-border-primary flex items-center justify-center">
            <span className="text-xl font-heading font-bold text-accent">H</span>
          </div>
        </div>

        {/* Focus tags */}
        <div>
          <p className="text-[10px] text-text-muted font-body uppercase tracking-widest mb-2">Focus</p>
          <div className="flex flex-wrap gap-1.5">
            {profile.focus.map((item) => (
              <span key={item} className="px-2.5 py-1 text-[11px] border border-border-primary rounded-full text-text-secondary font-body bg-white/[0.01]">
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Tech stack icons */}
        <div>
          <p className="text-[10px] text-text-muted font-body uppercase tracking-widest mb-2.5">Current Stack</p>
          <div className="flex flex-wrap gap-2">
            {mobileTech.map((tech) => (
              <div
                key={tech.name}
                className="w-9 h-9 bg-bg-primary/60 border border-border-primary rounded-lg flex items-center justify-center"
                title={tech.name}
              >
                <img src={tech.url} alt={tech.name} className="w-4 h-4 object-contain" />
              </div>
            ))}
          </div>
        </div>

        {/* Mission terminal */}
        <div className="bg-bg-primary/50 rounded-xl p-3.5 border border-border-primary/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
            <span className="text-[10px] font-body text-text-muted uppercase tracking-widest">Mission</span>
          </div>
          <p className="font-body text-xs text-text-primary">
            <span className="text-green-500">$ </span>{missionLine}
            <span className="animate-pulse">|</span>
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ----------------------------------------------------------------------
// Main About Section
// ----------------------------------------------------------------------
export default function About() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-20 md:py-24 overflow-hidden"
    >
      {/* ── DESKTOP LAYOUT (lg+) ── */}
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
            <div className="w-[92%] max-w-[620px]">
              <SystemProfilePanel inView={isInView} />
            </div>
          </div>
        </div>
      </div>

      {/* ── MOBILE / TABLET LAYOUT (below lg) ── */}
      <div className="lg:hidden px-5 md:px-8 max-w-2xl mx-auto">
        {/* Section header */}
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

        {/* Compact profile card */}
        <MobileProfileCard inView={isInView} />

        {/* Stats grid */}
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
  );
}