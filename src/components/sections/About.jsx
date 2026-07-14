import { useRef, useEffect, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { FiCheck, FiCircle } from "react-icons/fi";
import { profile } from "../../data/about";
import TechIcon from "../ui/TechIcon";

// ----------------------------------------------------------------------
// Individual animated counter (fixes hook & deprecation issues)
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
      <motion.div
        className="mt-1 h-0.5 bg-accent w-0 group-hover:w-full transition-all duration-300"
      />
    </div>
  );
}

// ----------------------------------------------------------------------
// Statistics dashboard widget (4 stats in a clean grid)
// ----------------------------------------------------------------------
function StatsDashboard({ inView }) {
  const stats = profile.stats;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.8 }}
      className="bg-bg-card/80 backdrop-blur-md border border-border-primary rounded-2xl p-6 shadow-xl shadow-black/20"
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
// Unified System Profile Panel (right side)
// ----------------------------------------------------------------------
function SystemProfilePanel({ inView }) {
  const cardRef = useRef(null);
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(y, [0, 1], [6, -6]), {
    stiffness: 300,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(x, [0, 1], [-6, 6]), {
    stiffness: 300,
    damping: 20,
  });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    x.set(mx);
    y.set(my);
  };

  const handleMouseLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  // Typing effect for mission lines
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
    }, 40);
    return () => clearInterval(interval);
  }, [missionIndex, inView]);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1200 }}
      initial={{ opacity: 0, x: 50 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
      className="relative"
    >
      {/* Ghost layers for depth */}
      <div
        className="absolute inset-0 bg-bg-card/30 backdrop-blur-sm border border-border-primary rounded-2xl -rotate-2 scale-95 -z-10"
        style={{ transform: "translateZ(-30px)" }}
      />
      <div
        className="absolute inset-0 bg-bg-card/15 backdrop-blur-sm border border-border-primary rounded-2xl rotate-1 scale-90 -z-20"
        style={{ transform: "translateZ(-50px)" }}
      />

      {/* Main unified card */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-bg-card/80 backdrop-blur-xl border border-border-primary rounded-2xl px-6 py-5 shadow-2xl shadow-black/40 relative z-10"
      >
        {/* System Profile Header */}
        <div className="flex items-center gap-2 mb-6">
          <FiCircle className="text-accent text-xs" />
          <span className="text-xs font-body text-text-muted uppercase tracking-widest">
            System Profile
          </span>
        </div>

        {/* Profile Info */}
        <div className="space-y-2.5 text-sm font-body mb-4">
          <div className="flex justify-between">
            <span className="text-text-muted">Name</span>
            <span className="text-text-primary font-medium">{profile.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Role</span>
            <span className="text-text-primary font-medium">{profile.role}</span>
          </div>
          <div>
            <span className="text-text-muted block mb-2">Focus</span>
            <div className="flex flex-wrap gap-x-2 gap-y-1">
              {profile.focus.map((item) => (
                <span
                  key={item}
                  className="px-2 py-0.5 text-xs border border-border-primary rounded-full text-text-secondary"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-muted">Status</span>
            <span className="flex items-center gap-1.5 text-text-primary font-medium">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />{" "}
              Building
            </span>
          </div>
        </div>

        <div className="border-t border-border-primary pt-5 mb-5">
          <h4 className="text-xs uppercase tracking-[0.2em] text-text-muted font-nav mb-3">
            Current Stack
          </h4>
          <div className="flex flex-wrap gap-2">
            {[
              "React",
              "Node.js",
              "Express",
              "MongoDB",
              "AWS",
              "Docker",
              "GitHub",
              "JavaScript",
              "Python",
              "Java",
            ].map((tech) => (
              <motion.div
                key={tech}
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-11 h-11 bg-bg-primary/60 backdrop-blur-sm border border-border-primary rounded-xl flex items-center justify-center group transition-all duration-200 hover:border-accent"
              >
                <TechIcon
                  name={tech.toLowerCase()}
                  className="text-text-secondary group-hover:text-accent transition-colors"
                  size={20}
                />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Current Mission (terminal widget inside panel) */}
        <div className="border-t border-border-primary pt-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            <span className="text-xs font-body text-text-muted uppercase tracking-widest">
              Current Mission
            </span>
          </div>
          <div className="font-body text-sm text-text-primary mb-2">
            <span className="text-green-500">$</span> {missionLine}
            <span className="animate-pulse ml-0.5">|</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Status:</span>
            <span className="font-medium text-accent">{profile.mission.status}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ----------------------------------------------------------------------
// Engineering Principles Timeline (left side)
// ----------------------------------------------------------------------
function PrinciplesTimeline({ inView }) {
  return (
    <div className="space-y-6">
      {profile.principles.map((principle, i) => (
        <motion.div
          key={principle}
          initial={{ opacity: 0, x: -10 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.4 + i * 0.1 }}
          className="flex items-center gap-3 group"
        >
          <motion.div
            whileHover={{ rotate: 15 }}
            className="w-4 h-4 rounded-full border border-accent flex items-center justify-center flex-shrink-0"
          >
            <FiCheck size={10} className="text-accent" />
          </motion.div>
          <span className="text-lg font-heading font-semibold text-text-primary group-hover:text-accent transition-colors">
            {principle}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

// ----------------------------------------------------------------------
// Background layers (engineering blueprint)
// ----------------------------------------------------------------------
function BackgroundLayers() {
  const words = ["ENGINEER", "SYSTEM", "ARCHITECTURE", "CLOUD", "BACKEND", "BUILD"];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {/* Huge transparent words */}
      {words.map((word, i) => (
        <motion.div
          key={word}
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear", delay: i * 2 }}
          className="absolute text-[10rem] md:text-[15rem] font-heading font-bold text-white/3 leading-none"
          style={{
            left: `${5 + (i % 3) * 30}%`,
            top: `${10 + (i < 3 ? 0 : 40)}%`,
          }}
        >
          {word}
        </motion.div>
      ))}

      {/* Technical grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Subtle scrolling terminal logs */}
      <div className="absolute bottom-0 right-0 w-64 h-full overflow-hidden opacity-[0.06] hidden lg:block">
        <motion.div
          animate={{ y: ["0%", "-100%"] }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="text-xs font-body text-text-muted leading-relaxed p-4 space-y-1"
        >
          {[...Array(20)].map((_, i) => (
            <p key={i}>$ {profile.terminalLogs[i % profile.terminalLogs.length]}</p>
          ))}
        </motion.div>
      </div>
    </div>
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
      className="relative py-24 px-6 md:px-12 max-w-7xl mx-auto overflow-hidden"
    >
      {/* <BackgroundLayers /> */}

      <div className="relative z-10 grid lg:grid-cols-[1fr_1fr] gap-20 items-start">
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

          {/* <PrinciplesTimeline inView={isInView} /> */}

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
    </section>
  );
}