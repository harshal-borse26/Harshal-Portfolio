import { FiGithub, FiLinkedin, FiMail, FiInstagram, FiCode, FiArrowUp } from "react-icons/fi";
import { motion } from "framer-motion";

export default function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="border-t border-border-primary py-10 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <p className="text-text-muted text-xs font-body uppercase tracking-widest">
          © {new Date().getFullYear()} Harshal Borse
        </p>

        <div className="flex items-center gap-5">
          <motion.a
            whileHover={{ y: -2, color: "#B15A2B" }}
            href="mailto:borseh47@gmail.com"
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <FiMail size={18} />
          </motion.a>
          <motion.a
            whileHover={{ y: -2, color: "#B15A2B" }}
            href="https://www.linkedin.com/in/harshal-borse-profile/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <FiLinkedin size={18} />
          </motion.a>
          <motion.a
            whileHover={{ y: -2, color: "#B15A2B" }}
            href="https://github.com/harshal-borse26"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <FiGithub size={18} />
          </motion.a>
          <motion.a
            whileHover={{ y: -2, color: "#B15A2B" }}
            href="https://www.instagram.com/harshal_borse_26"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <FiInstagram size={18} />
          </motion.a>
          <motion.a
            whileHover={{ y: -2, color: "#B15A2B" }}
            href="https://www.codechef.com/users/harshal_borse"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <FiCode size={18} />
          </motion.a>

          <motion.button
            whileHover={{ scale: 1.1, backgroundColor: "rgba(255,255,255,0.05)" }}
            onClick={scrollToTop}
            className="ml-4 p-2 rounded-full border border-border-primary text-text-muted hover:text-white transition-colors"
          >
            <FiArrowUp size={16} />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}