import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { projects } from "../../data/projects";
import ProjectCard from "../ui/ProjectCard";
import ProjectModal from "../ui/ProjectModal";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};
const item = {
  hidden: { opacity: 0, y: 30, filter: "blur(4px)", scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    scale: 1,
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
    <section id="projects" className="relative py-32 px-6 md:px-12 max-w-7xl mx-auto overflow-hidden">
      {/* ... background and heading unchanged ... */}
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center"
      >
        {projects.map((project) => (
          <motion.div key={project.id} variants={item} className="w-full flex justify-center">
            <ProjectCard
              project={project}
              onOpen={(proj, element) => handleOpenDetails(proj, element)}
            />
          </motion.div>
        ))}
      </motion.div>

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