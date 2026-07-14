'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Database,
  Globe,
  Terminal,
  Layers,
  ShieldCheck,
  Boxes,
  Workflow,
  Server,
  Smartphone,
  Layout,
  Flame,
  Zap,
  Coffee,
  GitBranch,
} from 'lucide-react';

const frontend = [
  { name: 'React.js', icon: 'https://icon.icepanel.io/Technology/svg/React.svg', iconComp: Layout, color: '#d7f6ffff', proficiency: 98, level: 'Expert', desc: 'Component-driven UI development' },
  { name: 'Next.js', icon: 'https://icon.icepanel.io/Technology/png-shadow-512/Next.js.png', iconComp: Globe, color: '#000000', proficiency: 95, level: 'Advanced', desc: 'Server-side rendering & Static Generation' },
  { name: 'TypeScript', icon: 'https://icon.icepanel.io/Technology/svg/TypeScript.svg', iconComp: Code2, color: '#3178C6', proficiency: 90, level: 'Advanced', desc: 'Typed JavaScript for scale' },
  { name: 'Tailwind CSS', icon: 'https://icon.icepanel.io/Technology/svg/Tailwind-CSS.svg', iconComp: Palette, color: '#06B6D4', proficiency: 95, level: 'Expert', desc: 'Utility-first CSS styling' },
  { name: 'HTML5', icon: 'https://icon.icepanel.io/Technology/svg/HTML5.svg', iconComp: Code2, color: '#E34F26', proficiency: 100, level: 'Expert', desc: 'Semantic web architecture' },
  { name: 'CSS3', icon: 'https://icon.icepanel.io/Technology/svg/CSS3.svg', iconComp: Palette, color: '#1572B6', proficiency: 95, level: 'Expert', desc: 'Advanced layouts & animations' },
  { name: 'Firebase', icon: 'https://icon.icepanel.io/Technology/svg/Firebase.svg', iconComp: Flame, color: '#FFCA28', proficiency: 80, level: 'Intermediate', desc: 'Real-time database & Auth' },
];

const backend = [
  { name: 'Node.js', icon: 'https://icon.icepanel.io/Technology/svg/Node.js.svg', iconComp: Server, color: '#339933', proficiency: 92, level: 'Advanced', desc: 'High-performance runtime' },
  { name: 'Express.js', icon: 'https://cdn.simpleicons.org/express/ffffff', iconComp: Workflow, color: '#000000', proficiency: 95, level: 'Advanced', desc: 'Lightweight web framework' },
  { name: 'MongoDB', icon: 'https://cdn.simpleicons.org/mongodb/47A248', iconComp: Database, color: '#47A248', proficiency: 88, level: 'Advanced', desc: 'NoSQL document storage' },
  { name: 'PostgreSQL', icon: 'https://icon.icepanel.io/Technology/svg/PostgresSQL.svg', iconComp: Database, color: '#336791', proficiency: 82, level: 'Intermediate', desc: 'Relational database management' },
  { name: 'Redis', icon: 'https://icon.icepanel.io/Technology/svg/Redis.svg', iconComp: Zap, color: '#DC382D', proficiency: 75, level: 'Intermediate', desc: 'In-memory data structure store' },
  { name: 'Docker', icon: 'https://icon.icepanel.io/Technology/svg/Docker.svg', iconComp: Boxes, color: '#2496ED', proficiency: 70, level: 'Intermediate', desc: 'Containerization & orchestration' },
  { name: 'JWT Auth', icon: null, iconComp: ShieldCheck, color: '#D4AF37', proficiency: 95, level: 'Advanced', desc: 'Secure token-based authentication' },
  { name: 'Postman', icon: 'https://icon.icepanel.io/Technology/png-shadow-512/Postman.png', iconComp: Terminal, color: '#FF6C37', proficiency: 90, level: 'Advanced', desc: 'API Testing' },
  { name: 'Vercel', icon: 'https://cdn.simpleicons.org/vercel/ffffff', iconComp: Globe, color: '#000000', proficiency: 95, level: 'Expert', desc: 'Deployment & Edge Hosting' },
];

const core = [
  { name: 'Python', icon: 'https://icon.icepanel.io/Technology/svg/Python.svg', iconComp: Code2, color: '#3776AB', proficiency: 85, level: 'Advanced', desc: 'Data science & automation' },
  { name: 'Java', icon: 'https://icon.icepanel.io/Technology/svg/Java.svg', iconComp: Coffee, color: '#007396', proficiency: 78, level: 'Intermediate', desc: 'Enterprise software development' },
  { name: 'JavaScript', icon: 'https://cdn.simpleicons.org/javascript/F7DF1E', iconComp: Coffee, color: '#F7DF1E', proficiency: 78, level: 'Intermediate', desc: 'Enterprise software development' },
  { name: 'Git', icon: 'https://cdn.simpleicons.org/git/F05032', iconComp: GitBranch, color: '#F05032', proficiency: 95, level: 'Expert', desc: 'Distributed version control' },
  { name: 'VS Code', icon: 'https://icon.icepanel.io/Technology/svg/Visual-Studio-Code-%28VS-Code%29.svg', iconComp: Terminal, color: '#007ACC', proficiency: 100, level: 'Expert', desc: 'Primary IDE & customization' },
  { name: 'DSA', icon: null, iconComp: Boxes, color: '#D4AF37', proficiency: 85, level: 'Advanced', desc: 'Optimizing through algorithms' },
  { name: 'C Language', icon: 'https://icon.icepanel.io/Technology/svg/C.svg', iconComp: Terminal, color: '#A8B9CC', proficiency: 80, level: 'Intermediate', desc: 'Low-level systems programming' },
  { name: 'Github', icon: 'https://cdn.simpleicons.org/github/ffffff', iconComp: GitBranch, color: '#181717', proficiency: 95, level: 'Expert', desc: 'Version control & collaboration' },
];




function Palette(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.5 2-1.2.4.7 1.1 1.2 2 1.2 2.8 0 5-2.2 5-5 0-1-.4-1.9-1-2.6 1-.7 1.6-1.8 1.6-3 0-4.4-3.6-8-8-8z" />
    </svg>
  );
}
export default function Skills() {
  const containerRef = useRef(null);

  const categories = [
    { id: '01', title: 'Frontend Architecture', data: frontend, icon: <Layout className="w-5 h-5" />, desc: 'Client side development' },
    { id: '02', title: 'Backend & Systems', data: backend, icon: <Server className="w-5 h-5" />, desc: 'Server side architecture' },
    { id: '03', title: 'Core Foundations', data: core, icon: <Code2 className="w-5 h-5" />, desc: 'Languages & DSA' },
  ];

  const cards = categories.map((cat) => ({
    id: cat.id,
    title: cat.title,
    description: cat.desc,
    icon: cat.icon,
    content: (
      <div className="flex flex-wrap gap-2.5 mt-3 select-none">
        {cat.data.map((tech, i) => (
          <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--text-primary)]/[0.02] border border-[var(--border-primary)]/60 text-xs font-semibold text-[var(--text-primary)] font-jetbrains hover:bg-[var(--text-primary)]/[0.04] hover:border-[var(--accent-primary)]/30 transition-all duration-300">
            {tech.icon ? (
              <img src={tech.icon} alt={tech.name} className="w-5 h-5 object-contain" />
            ) : (
              <tech.iconComp size={18} style={{ color: tech.color }} />
            )}
            <span>{tech.name}</span>
          </div>
        ))}
      </div>
    )
  }));

  const letterAnimationVariants = {
    hidden: { opacity: 0, y: 30, rotateX: -90, filter: 'blur(10px)' },
    visible: { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <section ref={containerRef} id="tech" className="relative py-20 px-4 sm:px-6 md:px-12 bg-[var(--bg-primary)] overflow-hidden">
      {/* Subtle Central Glow */}
      <div className="globe-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--accent-primary)]/5 blur-[120px] rounded-full pointer-events-none z-0 opacity-40" />

      <div className="max-w-7xl mx-auto relative z-10">
        <header className="mb-16 text-center flex flex-col items-center">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-[1px] bg-[var(--accent-primary)]/60" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-[var(--accent-primary)] font-jetbrains">Tech Stack</span>
            <div className="w-8 h-[1px] bg-[var(--accent-primary)]/60" />
          </div>
          <motion.h2 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-15%" }}
            variants={{
              visible: { transition: { staggerChildren: 0.02 } },
              hidden: {}
            }}
            style={{ perspective: 1200 }}
            className="text-3xl md:text-4xl lg:text-5xl font-playfair font-medium text-[var(--text-primary)] mb-6 flex flex-wrap justify-center gap-[0.2em] max-w-3xl leading-[1.15]"
          >
            {"Making apps with modern technologies.".split(" ").map((word, i) => (
              <span key={i} className="flex">
                {word.split("").map((char, j) => (
                  <motion.span 
                    key={j} 
                    variants={letterAnimationVariants}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
                <span>&nbsp;</span>
              </span>
            ))}
          </motion.h2>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 100, rotateX: -15, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ perspective: 1200 }}
          className="w-full relative min-h-[420px]"
        >
          {/* Using a sleek responsive grid instead of the missing MorphingCardStack component */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((card, idx) => (
              <div key={idx} className="bg-[var(--bg-secondary)]/30 backdrop-blur-md border border-[var(--border-primary)]/40 p-6 rounded-2xl flex flex-col gap-4 hover:border-[var(--accent-primary)]/30 transition-all duration-300 group hover:-translate-y-1">
                <div className="flex items-center gap-3 text-[var(--accent-primary)]">
                  <div className="p-2 bg-[var(--accent-primary)]/10 rounded-lg group-hover:scale-110 transition-transform duration-300">
                    {card.icon}
                  </div>
                  <h3 className="font-playfair text-xl font-semibold text-[var(--text-primary)]">{card.title}</h3>
                </div>
                <p className="text-sm text-[var(--text-secondary)] font-body">{card.description}</p>
                <div className="mt-auto pt-4 border-t border-[var(--border-primary)]/20">
                  {card.content}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}