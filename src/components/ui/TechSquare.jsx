import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TechIcon from "./TechIcon";

export default function TechSquare({ skill, index }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{
        y: -4,
        borderColor: "rgba(177,90,43,0.8)",
        boxShadow: "0 0 20px rgba(177,90,43,0.15)",
      }}
      className="relative w-[72px] h-[72px] bg-bg-primary/60 border border-border-primary rounded-xl flex flex-col items-center justify-center cursor-pointer group transition-colors duration-200"
    >
      {/* Tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: -10, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute -top-16 left-1/2 -translate-x-1/2 bg-bg-card border border-border-primary rounded-lg px-3 py-2 shadow-xl z-20 pointer-events-none whitespace-nowrap"
          >
            <div className="text-xs font-body text-text-primary font-medium">{skill.name}</div>
            <div className="text-[10px] text-text-secondary">{skill.tooltipDescription}</div>
            <div className="text-[10px] text-accent mt-0.5">{skill.experience}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Icon */}
      <TechIcon
        name={skill.icon}
        className="text-text-secondary group-hover:text-accent transition-colors duration-300"
        size={28}
      />

      {/* Label */}
      <span className="text-[10px] text-text-muted mt-1.5 font-body leading-tight text-center">
        {skill.name}
      </span>
    </motion.div>
  );
}