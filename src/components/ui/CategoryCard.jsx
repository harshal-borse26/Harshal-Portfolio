import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import TechSquare from "./TechSquare";

export default function CategoryCard({ category, index, inView }) {
  const cardRef = useRef(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springRotateX = useSpring(rotateX, { stiffness: 200, damping: 20 });
  const springRotateY = useSpring(rotateY, { stiffness: 200, damping: 20 });

  const handleMouseMove = (e) => {
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(-y * 2);
    rotateY.set(x * 3);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: springRotateX,
        rotateY: springRotateY,
        transformStyle: "preserve-3d",
        perspective: 1000,
      }}
      whileHover={{ scale: 1.02, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}
      className="relative bg-bg-card/70 backdrop-blur-md border border-border-primary rounded-2xl p-5 transition-all duration-300 group"
    >
      {/* Header */}
      <div className="mb-3">
        <h3 className="text-lg font-heading font-bold text-text-primary">{category.title}</h3>
        <p className="text-xs text-text-secondary font-body mt-1">{category.subtitle}</p>
      </div>
      <div className="w-8 h-0.5 bg-accent mb-4" />

      {/* Tech Grid */}
      <div className="grid grid-cols-4 gap-3 justify-items-center">
        {category.skills.map((skill, idx) => (
          <TechSquare key={skill.name} skill={skill} index={idx} />
        ))}
      </div>

      {/* Subtle glow on hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </motion.div>
  );
}