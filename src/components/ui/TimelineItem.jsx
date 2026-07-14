import { motion } from "framer-motion";

export default function TimelineItem({ year, title, org, description, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.2 }}
      className="relative pl-10 pb-12 last:pb-0 border-l border-white/10"
    >
      {/* Dot */}
      <div className="absolute left-[-5px] top-1 w-3 h-3 rounded-full bg-accent shadow-lg shadow-accent/20" />
      <span className="text-accent text-sm font-semibold tracking-wide">{year}</span>
      <h3 className="text-xl font-bold mt-1">{title}</h3>
      <p className="text-gray-400 text-sm mb-1">{org}</p>
      <p className="text-gray-300 text-sm max-w-xl">{description}</p>
    </motion.div>
  );
}