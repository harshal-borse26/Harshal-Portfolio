import { motion } from "framer-motion";

export default function SkillBadge({ name, index }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="px-4 py-2 text-sm font-medium bg-white/5 border border-white/10 rounded-full hover:bg-accent/10 hover:border-accent/20 hover:text-accent transition-all duration-300"
    >
      {name}
    </motion.span>
  );
}