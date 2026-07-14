import { useState, useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import HeroWorkspace from "./HeroWorkspace";
import ScrollIndicator from "../ui/ScrollIndicator";


// Per-character animation helper
function TypewriteText({ text, delay, className }) {
  const controls = useAnimation();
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
            hidden: { opacity: 0, y: 30 },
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

export default function Hero() {
  const [showContent, setShowContent] = useState(false);
  useEffect(() => {
    setShowContent(true);
  }, []);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background grain */}
      <div className="absolute inset-0 bg-[url('/assets/noise.jpg')] opacity-[0.03] pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-16 items-center">
        {/* LEFT SIDE – Typography (staggered) */}
        <div className="space-y-8">
          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="text-sm uppercase tracking-[0.3em] text-text-muted font-nav"
          >
            MERN Stack & Cloud Engineer
          </motion.p>

          {/* Name – per character animation */}
          <div className="text-7xl md:text-8xl lg:text-9xl font-heading font-bold leading-[0.85] tracking-tight">
            <TypewriteText text="HARSHAL" delay={1.2} className="text-text-primary block" />
            <TypewriteText text="BORSE" delay={1.2} className="text-text-primary block" />
          </div>

          {/* Accent divider */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 80 }}
            transition={{ delay: 2.0, duration: 0.6 }}
            className="h-0.5 bg-accent"
          />

          {/* Description */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.3, duration: 0.6 }}
            className="text-base md:text-lg text-text-secondary max-w-md leading-relaxed"
          >
            Designing scalable web applications and cloud‑native solutions with robust architecture and seamless user experiences.
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.8, duration: 0.6 }}
            className="flex flex-wrap gap-5 pt-4"
          >
            {/* Primary Button */}
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => scrollToSection("projects")}
              className="group relative px-8 py-3.5 bg-white text-black rounded-xl font-body font-medium text-sm uppercase tracking-wider overflow-hidden transition-all duration-300"
            >
              View Projects
              <motion.span
                className="inline-block ml-2"
                initial={{ x: 0 }}
                whileHover={{ x: 3 }}
                transition={{ duration: 0.2 }}
              >
                →
              </motion.span>
              <motion.div
                className="absolute bottom-0 left-0 h-0.5 bg-accent"
                initial={{ width: 0 }}
                whileHover={{ width: "100%" }}
                transition={{ duration: 0.3 }}
              />
            </motion.button>

            {/* Secondary Button */}
            <motion.button
              whileHover={{ scale: 1.03, borderColor: "rgba(177,90,43,0.8)", backgroundColor: "rgba(255,255,255,0.03)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => scrollToSection("contact")}
              className="group px-8 py-3.5 rounded-xl border border-border-primary text-text-primary font-body font-medium text-sm uppercase tracking-wider transition-all duration-300"
            >
              Contact Me
              <motion.span
                className="inline-block ml-2"
                initial={{ rotate: 0 }}
                whileHover={{ rotate: 45 }}
                transition={{ duration: 0.2 }}
              >
                ↗
              </motion.span>
            </motion.button>
          </motion.div>
        </div>

        {/* RIGHT SIDE – Interactive Workspace */}
        <div className="hidden lg:block">
          <HeroWorkspace />
        </div>
      </div>

      {/* Scroll indicator */}
      <ScrollIndicator onClick={() => scrollToSection("philosophy")} />
    </section>
  );
}