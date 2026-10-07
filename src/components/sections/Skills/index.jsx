import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, LayoutGrid, List, ChevronLeft, ChevronRight, ArrowRight
} from 'lucide-react';

import {
  ReactIcon, BootstrapIcon, TailwindIcon, Html5Icon, Css3Icon, FirebaseIcon,
  NodeIcon, ExpressIcon, MongoDbIcon, PostgresIcon, RedisIcon, DockerIcon, JwtIcon, PostmanIcon,
  PythonIcon, JavaIcon, JsIcon, GitIcon, VsCodeIcon, DsaIcon, CIcon, GitHubIcon,
  AwsIcon, Ec2Icon, S3Icon, RdsIcon, LambdaIcon, DynamoDbIcon, CloudWatchIcon, SqsIcon, SnsIcon, PollyIcon,
  FigmaIcon, CanvaIcon, StitchIcon, VercelIcon, RenderIcon
} from '../../ui/SkillsIcons';

/* --- Visual Accent Wireframe Icons for Card Headers --- */
function BrowserWindowIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <line x1="2" y1="9" x2="22" y2="9" />
      <circle cx="5.5" cy="6.5" r="0.8" fill="currentColor" />
      <circle cx="8.5" cy="6.5" r="0.8" fill="currentColor" />
      <circle cx="11.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

function ServerRackIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="3" width="20" height="8" rx="2" />
      <rect x="2" y="13" width="20" height="8" rx="2" />
      <line x1="6" y1="7" x2="6.01" y2="7" strokeWidth="2.5" />
      <line x1="10" y1="7" x2="10.01" y2="7" strokeWidth="2.5" />
      <line x1="6" y1="17" x2="6.01" y2="17" strokeWidth="2.5" />
      <line x1="10" y1="17" x2="10.01" y2="17" strokeWidth="2.5" />
    </svg>
  );
}

function CodeBracketIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

function CloudOutlineIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  );
}

function LayersStackIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function TerminalScreenIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <circle cx="6" cy="6.5" r="0.7" fill="currentColor" />
      <circle cx="8.5" cy="6.5" r="0.7" fill="currentColor" />
      <polyline points="7 13 9 15 7 17" strokeWidth="1.5" />
      <line x1="11" y1="17" x2="15" y2="17" strokeWidth="1.5" />
    </svg>
  );
}

/* --- Technologies Data (6 Categories matching specifications) --- */
const frontendData = [
  { name: 'React.js',     iconComp: ReactIcon },
  { name: 'Bootstrap',    iconComp: BootstrapIcon },
  { name: 'Tailwind CSS', iconComp: TailwindIcon },
  { name: 'HTML5',        iconComp: Html5Icon },
  { name: 'CSS3',         iconComp: Css3Icon },
  { name: 'Firebase',     iconComp: FirebaseIcon },
];

const backendData = [
  { name: 'Node.js',      iconComp: NodeIcon },
  { name: 'Express.js',   iconComp: ExpressIcon },
  { name: 'MongoDB',      iconComp: MongoDbIcon },
  { name: 'PostgreSQL',   iconComp: PostgresIcon },
  { name: 'Redis',        iconComp: RedisIcon },
  { name: 'Docker',       iconComp: DockerIcon },
  { name: 'JWT Auth',     iconComp: JwtIcon },
  { name: 'Postman',      iconComp: PostmanIcon },
];

const coreData = [
  { name: 'Python',       iconComp: PythonIcon },
  { name: 'Java',         iconComp: JavaIcon },
  { name: 'JavaScript',   iconComp: JsIcon },
  { name: 'Git',          iconComp: GitIcon },
  { name: 'VS Code',      iconComp: VsCodeIcon },
  { name: 'DSA',          iconComp: DsaIcon },
  { name: 'C Language',   iconComp: CIcon },
  { name: 'GitHub',       iconComp: GitHubIcon },
];

const cloudData = [
  { name: 'AWS',          iconComp: AwsIcon },
  { name: 'EC2',          iconComp: Ec2Icon },
  { name: 'S3',           iconComp: S3Icon },
  { name: 'RDS',          iconComp: RdsIcon },
  { name: 'Lambda',       iconComp: LambdaIcon },
  { name: 'DynamoDB',     iconComp: DynamoDbIcon },
  { name: 'CloudWatch',   iconComp: CloudWatchIcon },
  { name: 'SQS',          iconComp: SqsIcon },
  { name: 'SNS',          iconComp: SnsIcon },
  { name: 'Polly',        iconComp: PollyIcon },
];

const designData = [
  { name: 'Figma',        iconComp: FigmaIcon },
  { name: 'Canva',        iconComp: CanvaIcon },
  { name: 'Postman',      iconComp: PostmanIcon },
  { name: 'Stitch',       iconComp: StitchIcon },
];

const toolsData = [
  { name: 'Vercel',       iconComp: VercelIcon },
  { name: 'GitHub',       iconComp: GitHubIcon },
  { name: 'Docker',       iconComp: DockerIcon },
  { name: 'VS Code',      iconComp: VsCodeIcon },
  { name: 'Postman',      iconComp: PostmanIcon },
  { name: 'Render',       iconComp: RenderIcon },
];

const CATEGORIES = [
  {
    id: '01',
    title: 'Frontend Architecture',
    subtitle: 'CLIENT SIDE DEVELOPMENT',
    iconComp: BrowserWindowIcon,
    data: frontendData
  },
  {
    id: '02',
    title: 'Backend & Systems',
    subtitle: 'SERVER SIDE ARCHITECTURE',
    iconComp: ServerRackIcon,
    data: backendData
  },
  {
    id: '03',
    title: 'Core Foundations',
    subtitle: 'LANGUAGES & DSA',
    iconComp: CodeBracketIcon,
    data: coreData
  },
  {
    id: '04',
    title: 'Cloud & Infrastructure',
    subtitle: 'AWS SERVICES',
    iconComp: CloudOutlineIcon,
    data: cloudData
  },
  {
    id: '05',
    title: 'Design & Workflow',
    subtitle: 'PROTOTYPING & TESTING',
    iconComp: LayersStackIcon,
    data: designData
  },
  {
    id: '06',
    title: 'Tools & Environment',
    subtitle: 'PRODUCTIVITY & DEPLOYMENT',
    iconComp: TerminalScreenIcon,
    data: toolsData
  },
];

/* --- Tech Chip Component --- */
function TechChip({ tech, sm = false }) {
  const Icon = tech.iconComp;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.16 }}
      className={[
        'flex items-center gap-2 rounded-xl border select-none cursor-default transition-all duration-200 border-border-primary bg-[#141414]',
        sm ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 md:px-3 md:py-1.5 text-xs md:text-[12.5px]',
      ].join(' ')}
      style={{ color: '#F5F5F5' }}
      onMouseEnter={e => {
        e.currentTarget.style.background = '#1a1a1a';
        e.currentTarget.style.borderColor = 'rgba(177, 90, 43, 0.55)';
        e.currentTarget.style.boxShadow = '0 0 12px rgba(177, 90, 43, 0.15)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = '#141414';
        e.currentTarget.style.borderColor = '#242424';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <Icon className={sm ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      <span className="truncate font-nav font-medium text-xs md:text-[13px]">{tech.name}</span>
    </motion.div>
  );
}

/* --- View Switcher --- */
const VIEWS = [
  { id: 'stack', label: 'STACK', Icon: Layers },
  { id: 'grid',  label: 'GRID',  Icon: LayoutGrid },
  { id: 'list',  label: 'LIST',  Icon: List },
];

function ViewSwitcher({ active, onChange }) {
  return (
    <div
      role="group"
      aria-label="Switch view"
      className="inline-flex items-center gap-1 p-1 rounded-2xl border border-border-primary bg-bg-secondary shadow-xl backdrop-blur-md"
    >
      {VIEWS.map(({ id, label, Icon }) => {
        const isActive = id === active;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            aria-label={label + ' view'}
            aria-pressed={isActive}
            className="relative p-2 md:p-2.5 rounded-xl text-xs font-semibold focus:outline-none transition-colors duration-200"
            style={{ color: isActive ? '#050505' : '#6B7280' }}
          >
            {isActive && (
              <motion.span
                layoutId="view-pill"
                className="absolute inset-0 rounded-xl"
                style={{ background: '#F5F5F5' }}
                transition={{ type: 'spring', stiffness: 450, damping: 36 }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <Icon size={16} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* --- Grid Card Component --- */
function GridCard({ cat, index }) {
  const IconComp = cat.iconComp;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12, scale: 0.98 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col h-full rounded-3xl border border-border-primary overflow-hidden group transition-all duration-300 bg-bg-secondary min-h-[380px]"
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(177, 90, 43, 0.5)';
        e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.65), inset 0 0 0 1px rgba(177,90,43,0.2)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#242424';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Top-left Glowing Corner Bracket Accent */}
      <div className="absolute -top-[1px] -left-[1px] w-5 h-5 pointer-events-none">
        <div className="absolute top-0 left-0 w-4 h-[2px] bg-accent rounded-tl shadow-[0_0_8px_#B15A2B]" />
        <div className="absolute top-0 left-0 w-[2px] h-4 bg-accent rounded-tl shadow-[0_0_8px_#B15A2B]" />
      </div>

      {/* Subtle bottom-right diagonal amber flare */}
      <div
        className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full pointer-events-none opacity-20 blur-2xl"
        style={{ background: 'radial-gradient(circle, rgba(177,90,43,0.5) 0%, transparent 70%)' }}
      />

      {/* Card Header */}
      <div className="px-6 pt-7 pb-4 shrink-0">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-bold font-body text-accent">
                {cat.id}
              </span>
              <span className="text-xs font-body text-accent/40">——</span>
            </div>
            <h3 className="text-xl md:text-2xl font-nav font-bold text-text-primary leading-tight tracking-tight">
              {cat.title}
            </h3>
            <p className="text-[10px] tracking-[0.2em] font-body text-text-muted uppercase mt-1">
              {cat.subtitle}
            </p>
          </div>

          {/* Top-right Icon Box */}
          <div
            className="w-10 h-10 rounded-xl border border-border-primary bg-[#141414] flex items-center justify-center shrink-0 mt-0.5 text-accent transition-colors duration-200 group-hover:border-accent/40"
          >
            <IconComp className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Tech Chips */}
      <div className="px-6 pb-4 flex-1">
        <div className="flex flex-wrap gap-2">
          {cat.data.map((tech, i) => (
            <TechChip key={i} tech={tech} />
          ))}
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-6 pb-6 pt-3 mt-auto shrink-0">
        <div className="flex items-center justify-between gap-4 border-t border-border-primary/60 pt-4">
          <span className="text-[10px] tracking-[0.22em] font-body text-text-muted">
            {String(cat.data.length).padStart(2, '0')} TECHNOLOGIES
          </span>
          <div
            className="w-8 h-8 rounded-full border border-border-primary bg-[#141414] text-text-muted flex items-center justify-center shrink-0 transition-all duration-300 group-hover:border-accent group-hover:text-accent group-hover:bg-accent/10"
          >
            <ArrowRight size={13} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* --- Grid View Layout (3x2 Desktop Grid, 2-col Tablet, 1-col Mobile) --- */
function GridView() {
  return (
    <motion.div
      key="grid"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 w-full max-w-7xl mx-auto items-stretch"
    >
      {CATEGORIES.map((cat, i) => (
        <div key={cat.id} className="w-full flex">
          <GridCard cat={cat} index={i} />
        </div>
      ))}
    </motion.div>
  );
}

/* --- Stack View Components (Layered card deck) --- */
const SPRING = { type: 'spring', stiffness: 280, damping: 26, mass: 0.8 };

function stackTransform(depth, total) {
  if (depth === 0) {
    return { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, zIndex: 30 };
  }
  const isOdd = depth % 2 === 1;
  const factor = Math.ceil(depth / 2);
  const sign = isOdd ? 1 : -1;
  return {
    x: sign * factor * 16,
    y: depth * 3,
    scale: Math.max(0.86, 1 - depth * 0.03),
    rotate: sign * factor * 2.8,
    opacity: Math.max(0.25, 1 - depth * 0.14),
    zIndex: total - depth,
  };
}

function StackCard({ cat, depth, total, isTop, onDragEnd, onClick }) {
  const tr = stackTransform(depth, total);
  const IconComp = cat.iconComp;

  return (
    <motion.div
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: -160, right: 160 }}
      dragElastic={0.15}
      onDragEnd={onDragEnd}
      onClick={isTop ? undefined : onClick}
      initial={false}
      animate={{
        x: tr.x,
        y: tr.y,
        scale: tr.scale,
        rotate: tr.rotate,
        opacity: tr.opacity,
        zIndex: tr.zIndex,
      }}
      transition={SPRING}
      className="absolute inset-0 rounded-3xl border flex flex-col overflow-hidden select-none bg-bg-secondary"
      style={{
        borderColor: isTop ? '#B15A2B' : '#242424',
        cursor: isTop ? 'grab' : 'pointer',
        boxShadow: isTop
          ? '0 0 0 1px rgba(177,90,43,0.35), 0 24px 64px rgba(0,0,0,0.85)'
          : '0 8px 30px rgba(0,0,0,0.5)',
      }}
    >
      {/* Top-left Corner Bracket */}
      <div className="absolute -top-[1px] -left-[1px] w-5 h-5 pointer-events-none">
        <div className="absolute top-0 left-0 w-4 h-[2px] bg-accent rounded-tl shadow-[0_0_8px_#B15A2B]" />
        <div className="absolute top-0 left-0 w-[2px] h-4 bg-accent rounded-tl shadow-[0_0_8px_#B15A2B]" />
      </div>

      {/* Header */}
      <div className="px-7 pt-7 pb-4 shrink-0">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl border border-border-primary bg-[#141414] text-accent flex items-center justify-center shrink-0"
            >
              <IconComp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-nav font-bold text-text-primary leading-tight tracking-tight">
                {cat.title}
              </h3>
              <p className="text-[10px] tracking-[0.2em] font-body text-text-muted uppercase mt-0.5">
                {cat.subtitle}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold font-body text-accent pt-1">
            {cat.id}
          </span>
        </div>
      </div>

      {/* Tech Chips */}
      <div className="px-7 flex-1 overflow-hidden">
        <div className="flex flex-wrap gap-2.5">
          {cat.data.map((tech, i) => (
            <TechChip key={i} tech={tech} />
          ))}
        </div>
      </div>

      {/* Bottom Hint */}
      {isTop && (
        <div className="px-7 pb-6 pt-2 mt-auto text-center shrink-0">
          <p className="text-[11px] tracking-widest font-body text-text-muted">
            Swipe left/right to navigate
          </p>
        </div>
      )}
    </motion.div>
  );
}

function StackView() {
  const [active, setActive] = useState(0);
  const total = CATEGORIES.length;

  const goNext = useCallback(() => setActive(a => (a + 1) % total), [total]);
  const goPrev = useCallback(() => setActive(a => (a - 1 + total) % total), [total]);

  function handleDragEnd(_, info) {
    if (info.offset.x < -60) goNext();
    else if (info.offset.x > 60) goPrev();
  }

  const ordered = useMemo(
    () =>
      Array.from({ length: total }, (_, i) => ({
        cat: CATEGORIES[(active + i) % total],
        depth: i,
        isTop: i === 0,
      })),
    [active, total]
  );

  return (
    <motion.div
      key="stack"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center w-full max-w-xl mx-auto"
    >
      <div className="relative w-full" style={{ height: 420 }}>
        {/* Previous Button (Left) */}
        <button
          onClick={goPrev}
          aria-label="Previous card"
          className="absolute -left-5 md:-left-7 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full border border-border-primary bg-bg-secondary/95 text-text-primary flex items-center justify-center transition-all duration-200 focus:outline-none shadow-xl hover:border-accent hover:text-accent"
        >
          <ChevronLeft size={16} />
        </button>

        {/* Stacked Cards */}
        {ordered.slice().reverse().map(({ cat, depth, isTop }) => (
          <StackCard
            key={cat.id}
            cat={cat}
            depth={depth}
            total={total}
            isTop={isTop}
            onDragEnd={handleDragEnd}
            onClick={() => setActive((active + depth) % total)}
          />
        ))}

        {/* Next Button (Right) */}
        <button
          onClick={goNext}
          aria-label="Next card"
          className="absolute -right-5 md:-right-7 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full border border-border-primary bg-bg-secondary/95 text-text-primary flex items-center justify-center transition-all duration-200 focus:outline-none shadow-xl hover:border-accent hover:text-accent"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Dot Indicators */}
      <div className="flex items-center gap-2 mt-8">
        {CATEGORIES.map((_, i) => {
          const isActive = i === active;
          return (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={'Jump to card ' + (i + 1)}
              className="transition-all duration-300 focus:outline-none"
              style={{
                width: isActive ? 24 : 6,
                height: 6,
                borderRadius: 999,
                background: isActive ? '#B15A2B' : '#262626',
              }}
            />
          );
        })}
      </div>
    </motion.div>
  );
}

/* --- List View Layout --- */
function ListView() {
  return (
    <motion.div
      key="list"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-5xl mx-auto"
    >
      {/* Table Header */}
      <div className="flex items-center pb-3 px-5 border-b border-border-primary">
        <span className="text-[10px] tracking-[0.28em] font-body text-text-muted w-64 shrink-0">
          CATEGORY
        </span>
        <span className="text-[10px] tracking-[0.28em] font-body text-text-muted flex-1">
          TECHNOLOGIES
        </span>
        <span className="text-[10px] tracking-[0.28em] font-body text-text-muted text-right w-20 shrink-0">
          COUNT
        </span>
      </div>

      {/* Rows */}
      {CATEGORIES.map((cat, i) => {
        const IconComp = cat.iconComp;
        return (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.3, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-border-primary/60 transition-colors duration-200 group"
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.015)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <div className="flex flex-col md:flex-row md:items-center py-5 px-5 gap-4">
              {/* Category Info */}
              <div className="flex items-center gap-3.5 w-64 shrink-0">
                <div
                  className="w-8 h-8 rounded-xl border border-border-primary bg-[#141414] text-accent flex items-center justify-center shrink-0"
                >
                  <IconComp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm md:text-base font-nav font-bold text-text-primary leading-tight tracking-tight">
                    {cat.title}
                  </h4>
                  <p className="text-[9px] tracking-[0.18em] font-body text-text-muted uppercase mt-0.5">
                    {cat.subtitle}
                  </p>
                </div>
              </div>

              {/* Technologies Wrap */}
              <div className="flex flex-wrap gap-1.5 flex-1">
                {cat.data.map((tech, j) => (
                  <TechChip key={j} tech={tech} sm />
                ))}
              </div>

              {/* Count Badge */}
              <div className="flex items-center justify-end w-20 shrink-0">
                <span
                  className="text-xs font-bold font-body px-2.5 py-1 rounded-lg"
                  style={{ background: 'rgba(177, 90, 43, 0.12)', color: '#B15A2B' }}
                >
                  {String(cat.data.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Summary Footer */}
      <div className="flex justify-between px-5 pt-4 text-[10px] tracking-[0.22em] font-body text-text-muted">
        <span>{CATEGORIES.reduce((s, c) => s + c.data.length, 0)} TOTAL TECHNOLOGIES</span>
        <span>{CATEGORIES.length} CATEGORIES</span>
      </div>
    </motion.div>
  );
}

/* --- Main Skills Component --- */
export default function Skills() {
  const [view, setView] = useState('grid');

  return (
    <section id="skills" className="relative py-24 md:py-28 px-4 md:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-center">
        {/* Header */}
        <header className="mb-12 text-center flex flex-col items-center">
          {/* Section Tag */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-px bg-gradient-to-r from-transparent to-accent" />
            <span className="text-[10px] md:text-xs uppercase tracking-[0.3em] font-nav text-text-muted">
              Tech Stack
            </span>
            <div className="w-10 h-px bg-gradient-to-l from-transparent to-accent" />
          </div>

          {/* Heading using portfolio font-heading consistent with other sections */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-center leading-[1.18] text-text-primary tracking-tight max-w-4xl">
            Making apps with modern{' '}
            <span className="text-accent">technologies</span>
          </h2>
        </header>

        {/* View Switcher */}
        <div className="mb-10 z-20">
          <ViewSwitcher active={view} onChange={setView} />
        </div>

        {/* Content Views */}
        <div className="w-full min-h-[460px]">
          <AnimatePresence mode="wait">
            {view === 'grid'  && <GridView  key="grid"  />}
            {view === 'stack' && <StackView key="stack" />}
            {view === 'list'  && <ListView  key="list"  />}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
