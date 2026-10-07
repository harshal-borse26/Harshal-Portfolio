import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { projects } from "../../data/projects";
import ProjectCard from "../ui/ProjectCard";
import ProjectModal from "../ui/ProjectModal";
import ScrollReveal from "../ui/ScrollReveal";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [initialRect, setInitialRect] = useState(null);

  const handleOpenDetails = useCallback((project, element) => {
    const rect = element.getBoundingClientRect();
    setInitialRect(rect);
    setSelectedProject(project);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedProject(null);
    setInitialRect(null);
  }, []);

  return (
    <section id="projects" className="relative py-20 md:py-28 lg:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-10">
        {/* Section Header */}
        <ScrollReveal>
          <div className="mb-12 md:mb-16 lg:mb-20 text-center lg:text-left">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.3em] text-text-muted font-nav mb-3 md:mb-4">
              Portfolio
            </p>
            <h2 className="text-[clamp(2.5rem,8vw,4.5rem)] font-heading font-bold text-text-primary leading-none">
              Selected <span className="text-accent">Projects</span>
            </h2>
            <div className="mt-4 md:mt-6 w-12 h-0.5 bg-accent mx-auto lg:mx-0" />
          </div>
        </ScrollReveal>

        {/* Grid – 1 col mobile, 2 col tablet, 3 col desktop */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7 lg:gap-8 justify-items-center items-stretch"
        >
          {projects.map((project, idx) => (
            <motion.div key={project.id} variants={item} className="w-full flex justify-center h-full">
              <ProjectCard
                project={project}
                index={idx}
                onOpen={(proj, element) => handleOpenDetails(proj, element)}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          initialRect={initialRect}
          onClose={handleClose}
        />
      )}
    </section>
  );
}