import { FiGithub, FiLinkedin, FiMail, FiInstagram, FiCode, FiArrowUp } from "react-icons/fi";
import { motion } from "framer-motion";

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
    <footer className="border-t border-border-primary py-8 md:py-10 px-5 md:px-8 lg:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Mobile layout: stacked centered */}
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
          {/* Copyright */}
          <p className="text-text-muted text-xs font-body uppercase tracking-widest text-center md:text-left">
            © {new Date().getFullYear()} Harshal Borse
          </p>

          {/* Social icons row */}
          <div className="flex items-center gap-4 md:gap-5">
            {socialLinks.map((link) => (
              <motion.a
                key={link.label}
                whileHover={{ y: -2, color: "#B15A2B" }}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                aria-label={link.label}
                className="text-text-muted hover:text-text-primary transition-colors p-1 touch-manipulation"
              >
                <link.icon size={18} />
              </motion.a>
            ))}

            {/* Back to top */}
            <motion.button
              whileHover={{ scale: 1.1, backgroundColor: "rgba(255,255,255,0.05)" }}
              onClick={scrollToTop}
              aria-label="Back to top"
              className="ml-2 p-2 rounded-full border border-border-primary text-text-muted hover:text-white transition-colors touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center"
            >
              <FiArrowUp size={14} />
            </motion.button>
          </div>
        </div>

        {/* Built with line on mobile */}
        <p className="mt-5 text-center text-[10px] text-text-muted font-body md:hidden tracking-widest">
          Built with React · Framer Motion · Tailwind CSS
        </p>
      </div>
    </footer>
  );
}