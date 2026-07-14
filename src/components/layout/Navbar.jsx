import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiMenu, FiX, FiArrowUpRight } from "react-icons/fi";

const links = ["Home", "About", "Projects", "Skills", "Journey", "Contact"];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleClick = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id.toLowerCase());
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-primary/70 backdrop-blur-2xl border-b border-white/5 shadow-2xl shadow-black/10"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo / Full Name */}
        <button
          onClick={() => handleClick("home")}
          className="group flex items-center gap-1"
        >
          <span className="text-2xl font-extrabold tracking-tight text-white group-hover:text-accent transition-colors duration-300">
            HARSHAL
          </span>
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">
            BORSE
          </span>
        </button>

        {/* Desktop links + Resume CTA */}
        <div className="hidden md:flex items-center gap-10">
          {links.map((link) => (
            <button
              key={link}
              onClick={() => handleClick(link)}
              className="relative text-sm font-medium text-text-secondary hover:text-white transition-colors py-2 group"
            >
              {link}
              <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-accent group-hover:w-full transition-all duration-300 rounded-full" />
            </button>
          ))}
          {/* Resume CTA */}
          <motion.a
            href="/assets/resume.pdf"
            download="Harshal_Borse_Resume.pdf"
            whileHover={{ y: -2 }}
            className="ml-2 flex items-center gap-1.5 px-4 py-2 border border-border-primary hover:border-accent rounded-full text-sm font-medium text-text-primary hover:bg-white/5 transition-all duration-300"
          >
            Resume
            <motion.span
              whileHover={{ x: 2 }}
              transition={{ duration: 0.2 }}
            >
              <FiArrowUpRight size={14} />
            </motion.span>
          </motion.a>
        </div>

        {/* Mobile: Resume icon + hamburger */}
        <div className="flex items-center gap-3 md:hidden">
          <motion.a
            href="/assets/resume.pdf"
            download="Harshal_Borse_Resume.pdf"
            whileHover={{ scale: 1.1 }}
            className="p-2 rounded-full border border-border-primary text-text-secondary hover:text-accent hover:border-accent transition-all duration-300"
            aria-label="Download Resume"
          >
            <FiArrowUpRight size={18} />
          </motion.a>
          <button
            className="text-white p-2 rounded-lg hover:bg-white/5 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-primary/95 backdrop-blur-2xl border-b border-white/5 overflow-hidden"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {links.map((link) => (
                <button
                  key={link}
                  onClick={() => handleClick(link)}
                  className="text-left text-text-secondary hover:text-white transition-colors py-2"
                >
                  {link}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}