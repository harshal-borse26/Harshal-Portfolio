import { useState, useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import HeroRacingBackground from "./HeroRacingBackground";
import ScrollIndicator from "../ui/ScrollIndicator";

// ─── Per-character typewrite animation ────────────────────────────────────────
function TypewriteText({ text, delay, className }) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setStarted(true), delay * 1000);
    return () => clearTimeout(timer);
  }, [delay]);
  const characters = text.split("");
  return (
    <motion.span className={className} initial="hidden" animate={started ? "visible" : "hidden"}>
      {characters.map((char, i) => (
        <motion.span
          key={i}
          variants={{
            hidden:  { opacity: 0, y: 30 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.5, delay: i * 0.05 }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.span>
  );
}

// ─── Mobile-only name animation (faster, simpler) ─────────────────────────────
function MobileTypewriteText({ text, delay, className }) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setStarted(true), delay * 1000);
    return () => clearTimeout(timer);
  }, [delay]);
  return (
    <motion.span
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={started ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5 }}
    >
      {text}
    </motion.span>
  );
}

// ─── Hero ────────────────────────────────────────────────────────────────────
export default function Hero() {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    setShowContent(true);
  }, []);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center overflow-hidden">

      {/* ── Layer 0: Grain texture ── */}
      <div className="absolute inset-0 bg-[url('/assets/noise.jpg')] opacity-[0.035] pointer-events-none" style={{ zIndex: 0 }} />

      {/* ── Layer 1: Racing background (canvas) ── */}
      <HeroRacingBackground />

      {/* ── Layer 2: Desktop left-side darkening for typography clarity ── */}
      {/* On mobile the canvas atmosphere handles protection so we only apply
           the strong gradient on desktop (lg+) to avoid blacking out the track. */}
      <div
        className="absolute inset-0 pointer-events-none hidden lg:block"
        style={{
          background: "linear-gradient(to right, rgba(5,5,5,0.92) 0%, rgba(5,5,5,0.72) 38%, rgba(5,5,5,0.10) 62%, rgba(5,5,5,0) 100%)",
          zIndex: 2,
        }}
      />
      {/* Mobile/tablet: lighter gradient covering only the left 55% */}
      <div
        className="absolute inset-0 pointer-events-none lg:hidden"
        style={{
          background: "linear-gradient(to right, rgba(5,5,5,0.94) 0%, rgba(5,5,5,0.88) 30%, rgba(5,5,5,0.50) 55%, rgba(5,5,5,0) 70%)",
          zIndex: 2,
        }}
      />

      {/* ── DESKTOP LAYOUT (lg+) ── */}
      <div
        className="hidden lg:grid relative w-full max-w-7xl mx-auto px-10 xl:px-16 gap-0 items-center"
        style={{ gridTemplateColumns: "45fr 55fr", minHeight: "100vh", zIndex: 10 }}
      >
        {/* LEFT – Typography (unchanged) */}
        <div className="space-y-8 py-24">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="text-sm uppercase tracking-[0.3em] text-text-muted font-nav"
          >
            MERN Stack &amp; Cloud Engineer
          </motion.p>

          <div className="text-9xl font-heading font-bold leading-[0.85] tracking-tight">
            <TypewriteText text="HARSHAL" delay={1.2} className="text-text-primary block" />
            <TypewriteText text="BORSE"   delay={1.2} className="text-text-primary block" />
          </div>

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 80 }}
            transition={{ delay: 2.0, duration: 0.6 }}
            className="h-0.5 bg-accent"
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.3, duration: 0.6 }}
            className="text-lg text-text-secondary leading-relaxed"
            style={{ maxWidth: 480 }}
          >
            Designing scalable web applications and cloud&#8209;native solutions with robust architecture and seamless user experiences.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.8, duration: 0.6 }}
            className="flex items-center gap-5"
          >
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => scrollToSection("projects")}
              className="group relative px-8 py-3.5 bg-white text-black rounded-xl font-body font-medium text-sm uppercase tracking-wider overflow-hidden transition-all duration-300"
            >
              View Projects
              <motion.span className="inline-block ml-2" initial={{ x: 0 }} whileHover={{ x: 3 }} transition={{ duration: 0.2 }}>
                →
              </motion.span>
              <motion.div className="absolute bottom-0 left-0 h-0.5 bg-accent" initial={{ width: 0 }} whileHover={{ width: "100%" }} transition={{ duration: 0.3 }} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03, borderColor: "rgba(177,90,43,0.8)", backgroundColor: "rgba(255,255,255,0.03)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => scrollToSection("contact")}
              className="group px-8 py-3.5 rounded-xl border border-border-primary text-text-primary font-body font-medium text-sm uppercase tracking-wider transition-all duration-300"
            >
              Contact Me
              <motion.span className="inline-block ml-2" initial={{ rotate: 0 }} whileHover={{ rotate: 45 }} transition={{ duration: 0.2 }}>
                ↗
              </motion.span>
            </motion.button>
          </motion.div>
        </div>

        {/* RIGHT – empty (racing background fills this space) */}
        <div />
      </div>

      {/* ── MOBILE / TABLET LAYOUT (below lg) ── */}
      <div className="lg:hidden relative w-full flex flex-col items-center justify-center min-h-screen px-5 md:px-8 pt-24 pb-16 text-center" style={{ zIndex: 10 }}>

        {/* Role badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 border border-border-primary rounded-full bg-white/[0.02]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          <span className="text-[11px] uppercase tracking-[0.25em] text-text-muted font-nav">
            MERN Stack &amp; Cloud Engineer
          </span>
        </motion.div>

        {/* Name */}
        <div className="mb-6">
          <MobileTypewriteText
            text="HARSHAL"
            delay={0.6}
            className="block text-[clamp(3rem,14vw,5rem)] font-heading font-bold leading-[0.9] tracking-tight text-text-primary"
          />
          <MobileTypewriteText
            text="BORSE"
            delay={0.9}
            className="block text-[clamp(3rem,14vw,5rem)] font-heading font-bold leading-[0.9] tracking-tight text-text-primary"
          />
        </div>

        {/* Accent line */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 48 }}
          transition={{ delay: 1.3, duration: 0.5 }}
          className="h-0.5 bg-accent mx-auto mb-6"
        />

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.5 }}
          className="text-[15px] text-text-secondary max-w-xs md:max-w-sm leading-relaxed mb-10 mx-auto"
        >
          Designing scalable web applications and cloud‑native solutions with robust architecture.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.5 }}
          className="flex flex-col gap-3 w-full max-w-[300px] mx-auto"
        >
          <button
            onClick={() => scrollToSection("projects")}
            className="w-full h-12 bg-white text-black rounded-xl font-body font-medium text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors touch-manipulation"
          >
            View Projects →
          </button>
          <button
            onClick={() => scrollToSection("contact")}
            className="w-full h-12 rounded-xl border border-border-primary text-text-primary font-body font-medium text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:border-accent hover:bg-white/[0.02] transition-all touch-manipulation"
          >
            Contact Me ↗
          </button>
        </motion.div>

        {/* Tech chips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.1, duration: 0.5 }}
          className="mt-12 flex flex-wrap justify-center gap-2 max-w-sm mx-auto"
        >
          {["React", "Node.js", "MongoDB", "AWS", "Docker"].map((tech) => (
            <span
              key={tech}
              className="px-3 py-1 text-[11px] font-body text-text-muted border border-border-primary rounded-full bg-white/[0.01]"
            >
              {tech}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <ScrollIndicator onClick={() => scrollToSection("about")} />
    </section>
  );
}