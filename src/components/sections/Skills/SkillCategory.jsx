import { motion } from "framer-motion";
import SkillCard from "./SkillCard";

export default function SkillCategory({ category, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      className="mb-12"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-body text-text-muted">{category.id} //</span>
        <h3 className="text-sm font-heading font-bold uppercase tracking-wider text-text-primary">
          {category.title}
        </h3>
      </div>
      <div className="h-px w-full bg-border-primary mb-5" />
      <div role="list" className="flex flex-wrap gap-3">
        {category.skills.map((skill, idx) => (
          <SkillCard key={skill.name} skill={skill} index={idx} />
        ))}
      </div>
    </motion.div>
  );
}