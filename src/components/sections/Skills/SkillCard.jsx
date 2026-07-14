import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TechIcon from "../../ui/TechIcon";

export default function SkillCard({ skill, index }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [tooltipSide, setTooltipSide] = useState("right");

  const handleMouseEnter = () => {
    setHovered(true);
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const windowWidth = window.innerWidth;
      const spaceRight = windowWidth - rect.right;
      // Tooltip width approx 120px, plus 12px gap
      if (spaceRight > 140) {
        setTooltipSide("right");
      } else {
        setTooltipSide("left");
      }
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  return (
    <motion.div
      ref={cardRef}
      role="listitem"
      aria-label={skill.name}
      tabIndex={0}
      data-skill={skill.name.toLowerCase()}
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.03, duration: 0.3 }}
      whileHover={{
        scale: 1.05,
        y: -6,
        borderColor: "rgba(201,109,54,1)",
        transition: { duration: 0.25, ease: "easeOut" },
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-[64px] h-[64px] bg-[#111] border border-border-primary rounded-xl flex items-center justify-center cursor-pointer transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-black outline-none"
    >
      {/* Soft orange glow on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        initial={false}
        whileHover={{
          boxShadow: "0 0 16px rgba(201,109,54,0.25)",
          opacity: 1,
        }}
        transition={{ duration: 0.25 }}
      />

      {/* Icon */}
      <motion.div
        whileHover={{ rotate: 5, scale: 1.1 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <TechIcon
          name={skill.icon}
          size={28}
          color={skill.brandColor || undefined}
        />
      </motion.div>

      {/* Tooltip – name only, placed left or right */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className={`absolute top-1/2 -translate-y-1/2 z-[9999] bg-bg-card/95 backdrop-blur-md border border-border-primary rounded-lg px-3 py-1.5 shadow-xl pointer-events-none whitespace-nowrap text-xs font-body text-text-primary ${
              tooltipSide === "right"
                ? "left-full ml-3"
                : "right-full mr-3"
            }`}
          >
            {skill.name}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}