import { useState, useCallback, useRef, useEffect } from "react";
import { useScroll } from "framer-motion";
import { projects } from "../../data/projects";
import ProjectCard from "../ui/ProjectCard";
import ProjectModal from "../ui/ProjectModal";
import ScrollReveal from "../ui/ScrollReveal";

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const handleOpenDetails = useCallback((project) => {
    setSelectedProject(project);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedProject(null);
  }, []);

  return (
    <section
      id="projects"
      className="relative scroll-mt-20 md:scroll-mt-24 pt-24 md:pt-32 pb-20 md:pb-28"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-10">
        {/* Section Header */}
        <ScrollReveal>
          <div className="mb-14 sm:mb-16 md:mb-20 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-3">
              <span className="w-8 h-px bg-accent" />
              <p className="text-[11px] sm:text-xs uppercase tracking-[0.28em] text-accent font-mono font-medium">
                Portfolio // Production Systems
              </p>
            </div>
            <h2 className="text-[clamp(2.5rem,7vw,4.5rem)] font-heading font-bold text-white tracking-tight leading-none">
              Selected <span className="text-accent italic font-normal font-heading">Projects</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-zinc-400 font-nav max-w-2xl font-light mx-auto lg:mx-0 leading-relaxed">
              Curated full-stack applications, collaborative workflows, and distributed cloud architectures engineered with modern technical stacks.
            </p>
          </div>
        </ScrollReveal>

        {/* ── Controlled Sticky Stacking Dossier Deck (Desktop/Tablet) & Single-Column (Mobile) ── */}
        <div ref={containerRef} className="relative max-w-6xl mx-auto pb-8 md:pb-36">
          {projects.map((project, idx) => {
            const isLast = idx === projects.length - 1;
            return (
              <div
                key={project.id}
                className="relative md:sticky w-full"
                style={{
                  top: isMobile ? "auto" : `calc(5rem + ${idx * 36}px)`,
                  zIndex: idx + 10,
                  marginBottom: isLast
                    ? "0px"
                    : isMobile
                    ? "2.5rem"
                    : "clamp(130px, 18vh, 200px)",
                }}
              >
                <ProjectCard
                  project={project}
                  index={idx}
                  total={projects.length}
                  progress={scrollYProgress}
                  isMobile={isMobile}
                  onOpen={handleOpenDetails}
                />
              </div>
            );
          })}
        </div>
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={handleClose}
        />
      )}
    </section>
  );
}