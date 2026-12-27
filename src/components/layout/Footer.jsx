import { FiGithub, FiLinkedin, FiMail, FiInstagram, FiCode, FiArrowUp } from "react-icons/fi";
import { motion } from "framer-motion";
import { navigate, preloadArchivePage } from "../../lib/router";

const socialLinks = [
  { href: "mailto:borseh47@gmail.com", icon: FiMail, label: "Email" },
  { href: "https://www.linkedin.com/in/harshal-borse-profile/", icon: FiLinkedin, label: "LinkedIn", external: true },
  { href: "https://github.com/harshal-borse26", icon: FiGithub, label: "GitHub", external: true },
  { href: "https://www.instagram.com/harshal_borse_26", icon: FiInstagram, label: "Instagram", external: true },
  { href: "https://www.codechef.com/users/harshal_borse", icon: FiCode, label: "CodeChef", external: true },
];

export default function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="border-t border-border-primary py-10 md:py-12 px-6 md:px-10 lg:px-12 bg-bg-primary/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto">
        {/* Layout: stacked centered on mobile, space-between on desktop */}
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
          {/* Copyright */}
          <p className="text-text-muted text-xs font-body uppercase tracking-[0.2em] text-center md:text-left">
            © {new Date().getFullYear()} Harshal Borse
          </p>

          {/* Quiet secondary entry point to the photo archive */}
          <button
            type="button"
            onClick={() => navigate("/archive")}
            onMouseEnter={() => preloadArchivePage()}
            onFocus={() => preloadArchivePage()}
            className="font-jetbrains text-[10px] uppercase tracking-[0.28em] text-text-muted transition-colors duration-300 hover:text-accent touch-manipulation"
          >
            Archive ↗
          </button>

          {/* Social icons row */}
          <div className="flex items-center gap-4 md:gap-5">
            {socialLinks.map((link) => (
              <motion.a
                key={link.label}
                whileHover={{
                  y: -3,
                  rotate: 5,
                  color: "#A64E24",
                }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                aria-label={link.label}
                className="text-text-muted hover:text-accent transition-colors p-2 touch-manipulation relative group"
              >
                {/* Glow dot on hover */}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-accent rounded-full scale-0 group-hover:scale-100 transition-transform duration-300" />
                <link.icon size={20} className="relative z-10" />
              </motion.a>
            ))}

            {/* Back to top */}
            <motion.button
              whileHover={{
                y: -4,
                borderColor: "#A64E24",
                boxShadow: "0 0 15px rgba(177,90,43,0.35)",
              }}
              whileTap={{ scale: 0.95 }}
              onClick={scrollToTop}
              aria-label="Back to top"
              className="ml-3 p-3 rounded-full border border-border-primary bg-bg-card/50 text-text-muted hover:text-text-primary transition-all duration-300 touch-manipulation min-w-[42px] min-h-[42px] flex items-center justify-center relative overflow-hidden group"
            >
              {/* Ripple overlay element */}
              <span className="absolute inset-0 bg-accent/5 scale-0 group-hover:scale-100 rounded-full transition-transform duration-300 ease-out" />
              <FiArrowUp size={16} className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110" />
            </motion.button>
          </div>
        </div>

        {/* Built with line on mobile */}
        <p className="mt-6 text-center text-[10px] text-text-muted font-body md:hidden tracking-[0.2em] uppercase">
          Built with React · Framer Motion · Tailwind CSS
        </p>
      </div>
    </footer>
  );
}