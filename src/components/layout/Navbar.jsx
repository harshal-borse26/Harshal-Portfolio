import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiMenu, FiX, FiArrowUpRight } from "react-icons/fi";
import { navigate, navigateToSection, preloadArchivePage } from "../../lib/router";

const links = ["Home", "About", "Projects", "Skills", "Journey", "Archive", "Contact"];

export default function Navbar({ route = "/" }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleClick = (id) => {
    const wasMobileOpen = mobileOpen;
    setMobileOpen(false);

    if (id === "Archive") {
      preloadArchivePage();
      navigate("/archive");
      return;
    }

    const go = () => navigateToSection(id);
    if (wasMobileOpen) setTimeout(go, 300);
    else go();
  };

  const isArchiveRoute = route === "/archive";

  return (
    <>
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
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-10 py-4 flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => handleClick("Home")}
            className="group flex items-center gap-1 z-10"
            aria-label="Harshal Borse — home"
          >
            <span className="text-xl md:text-2xl font-extrabold tracking-tight text-white group-hover:text-accent transition-colors duration-300">
              HARSHAL
            </span>
            <span className="text-xl md:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">
              BORSE
            </span>
          </button>

          {/* Desktop links + Resume CTA */}
          <div className="hidden lg:flex items-center gap-10">
            {links.map((link) => {
              const isActive = link === "Archive" && isArchiveRoute;
              return (
                <button
                  key={link}
                  onClick={() => handleClick(link)}
                  onMouseEnter={link === "Archive" ? preloadArchivePage : undefined}
                  onFocus={link === "Archive" ? preloadArchivePage : undefined}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative text-sm font-medium py-2 group transition-colors ${
                    isActive ? "text-white" : "text-text-secondary hover:text-white"
                  }`}
                >
                  {link}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-0.5 bg-accent rounded-full transition-all duration-300 ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </button>
              );
            })}
            <motion.a
              href="/assets/resume.pdf"
              download="Harshal_Borse_Resume.pdf"
              whileHover={{ y: -2 }}
              className="ml-2 flex items-center gap-1.5 px-4 py-2 border border-border-primary hover:border-accent rounded-full text-sm font-medium text-text-primary hover:bg-white/5 transition-all duration-300"
            >
              Resume
              <motion.span whileHover={{ x: 2 }} transition={{ duration: 0.2 }}>
                <FiArrowUpRight size={14} />
              </motion.span>
            </motion.a>
          </div>

          {/* Mobile/Tablet hamburger */}
          <button
            className="lg:hidden relative z-50 w-11 h-11 flex items-center justify-center rounded-xl border border-border-primary text-white hover:bg-white/5 transition-colors touch-manipulation"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            <AnimatePresence mode="wait">
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <FiX size={22} />
                </motion.span>
              ) : (
                <motion.span
                  key="open"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <FiMenu size={22} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>

      {/* Full-screen mobile menu overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            className="lg:hidden fixed inset-0 z-40 bg-bg-primary/98 backdrop-blur-2xl flex flex-col"
          >
            {/* Top spacer for nav height */}
            <div className="h-[72px] shrink-0" />

            {/* Nav links */}
            <div className="flex-1 flex flex-col justify-center px-8">
              <div className="space-y-1">
                {links.map((link, i) => {
                  const isActive = link === "Archive" && isArchiveRoute;
                  return (
                    <motion.button
                      key={link}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + i * 0.06, duration: 0.3, ease: "easeOut" }}
                      onClick={() => handleClick(link)}
                      aria-current={isActive ? "page" : undefined}
                      className="group w-full flex items-center justify-between py-4 border-b border-white/5 last:border-b-0"
                    >
                      <span
                        className={`text-3xl font-heading font-bold transition-colors duration-200 ${
                          isActive ? "text-accent" : "text-text-primary group-hover:text-accent"
                        }`}
                      >
                        {link}
                      </span>
                      <span
                        className={`w-8 h-8 flex items-center justify-center rounded-full border transition-all duration-200 ${
                          isActive
                            ? "border-accent text-accent"
                            : "border-border-primary text-text-muted group-hover:border-accent group-hover:text-accent"
                        }`}
                      >
                        <FiArrowUpRight size={14} />
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Resume CTA inside menu */}
              <motion.a
                href="/assets/resume.pdf"
                download="Harshal_Borse_Resume.pdf"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.3 }}
                className="mt-10 flex items-center justify-center gap-2 h-12 bg-accent text-white rounded-xl font-body font-medium text-sm uppercase tracking-wider hover:bg-accent-hover transition-colors"
              >
                Download Resume
                <FiArrowUpRight size={16} />
              </motion.a>
            </div>

            {/* Bottom socials */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="px-8 pb-10 text-xs text-text-muted font-body tracking-widest uppercase"
            >
              harshal@borse
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
