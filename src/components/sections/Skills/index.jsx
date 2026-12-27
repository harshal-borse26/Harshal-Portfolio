import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  motion, AnimatePresence, animate,
  useSpring, useMotionValue, useTransform, useMotionTemplate, useReducedMotion, useInView,
} from 'framer-motion';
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
        e.currentTarget.style.borderColor = 'rgba(166, 78, 36, 0.55)';
        e.currentTarget.style.boxShadow = '0 0 12px rgba(166, 78, 36, 0.15)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = '#141414';
        e.currentTarget.style.borderColor = '#242424';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <Icon className={sm ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      <span className="truncate font-body font-medium text-xs md:text-[13px]">{tech.name}</span>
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
            className={`relative p-2 md:p-2.5 rounded-xl text-xs font-semibold focus:outline-none transition-colors duration-200 ${id === 'grid' ? 'hidden md:inline-flex' : 'inline-flex'}`}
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

/* --- Stage Card (middle view): 3D Looping Focus Stage --- */
// Unified burnt-orange monochrome palette (no per-card rainbow accents).
const ACCENT = '#d95f24';

const STAGE_COUNT = 6;

function smoothstep(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function mod(v, n) {
  return ((v % n) + n) % n;
}

/** Shortest signed offset of `index` relative to continuous `pos`, in [-count/2, count/2). */
function wrapOffset(index, pos, count) {
  return mod(index - pos + count / 2, count) - count / 2;
}

const STAGE_PRESETS = {
  desktop: {
    steps: [
      { x: 0, z: 30, rot: 0, scale: 1, op: 1, scrim: 0, zIndex: 50 },
      { x: 104, z: -55, rot: 10, scale: 0.88, op: 1, scrim: 0.46, zIndex: 40 },
      { x: 192, z: -140, rot: 18, scale: 0.76, op: 0.75, scrim: 0.72, zIndex: 20 },
    ],
  },
  tablet: {
    steps: [
      { x: 0, z: 25, rot: 0, scale: 1, op: 1, scrim: 0, zIndex: 50 },
      { x: 102, z: -50, rot: 10, scale: 0.86, op: 1, scrim: 0.52, zIndex: 40 },
      { x: 182, z: -130, rot: 16, scale: 0.74, op: 0, scrim: 0.75, zIndex: 20 },
    ],
  },
  mobile: {
    steps: [
      { x: 0, z: 20, rot: 0, scale: 1, op: 1, scrim: 0, zIndex: 50 },
      { x: 98, z: -45, rot: 8, scale: 0.88, op: 1, scrim: 0.6, zIndex: 40 },
      { x: 175, z: -120, rot: 14, scale: 0.76, op: 0, scrim: 0.75, zIndex: 20 },
    ],
  },
};

function lerpNode(a, b, t) {
  const out = {};
  for (const key of Object.keys(a)) out[key] = a[key] + (b[key] - a[key]) * t;
  return out;
}

function layoutFor(offset, preset) {
  const steps = STAGE_PRESETS[preset].steps;
  const a = Math.abs(offset);
  const side = offset < 0 ? -1 : 1;
  let vals;
  if (a <= 1) {
    vals = lerpNode(steps[0], steps[1], smoothstep(a));
  } else if (a <= 2) {
    vals = lerpNode(steps[1], steps[2], smoothstep(a - 1));
  } else {
    const t = smoothstep(Math.min(1, (a - 2) / 0.55));
    vals = lerpNode(steps[2], { ...steps[2], op: 0, scrim: 0.85 }, t);
  }
  return {
    xPct: side * vals.x,
    zPx: vals.z,
    rotateYDeg: -side * vals.rot,
    scale: vals.scale,
    opacity: vals.op,
    scrim: vals.scrim,
    zIndex: Math.round(vals.zIndex),
  };
}

function StageCard({ cat, index, position, presetMV, breakpoint, isActive, onCenter }) {
  const IconComp = cat.iconComp;
  const accent = ACCENT;
  const reduceMotion = useReducedMotion();
  const finePointer = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches,
    []
  );
  const tiltEnabled = isActive && finePointer && !reduceMotion;

  const [hot, setHot] = useState(false);

  // Stage transforms derived from position + breakpoint (multi-source, so
  // resizing recomputes layouts immediately without needing a drag).
  const getLayout = (v, p) =>
    layoutFor(wrapOffset(index, v, STAGE_COUNT), STAGE_PRESETS[p] ? p : 'desktop');
  const x = useTransform([position, presetMV], ([v, p]) => `${getLayout(v, p).xPct - 50}%`);
  const z = useTransform([position, presetMV], ([v, p]) => getLayout(v, p).zPx);
  const rotateY = useTransform([position, presetMV], ([v, p]) => getLayout(v, p).rotateYDeg);
  const stageScale = useTransform([position, presetMV], ([v, p]) => getLayout(v, p).scale);
  const stageOpacity = useTransform([position, presetMV], ([v, p]) => getLayout(v, p).opacity);
  const stageZIndex = useTransform([position, presetMV], ([v, p]) => getLayout(v, p).zIndex);
  const visibility = useTransform([position, presetMV], ([v, p]) =>
    getLayout(v, p).opacity < 0.02 ? 'hidden' : 'visible'
  );
  const scrimOpacity = useTransform([position, presetMV], ([v, p]) => getLayout(v, p).scrim);

  // Inner hover micro-tilt + cursor spotlight (motion values, no re-renders).
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const rotateXV = useMotionValue(0);
  const rotateYV = useMotionValue(0);
  const innerRotateX = useSpring(rotateXV, { stiffness: 180, damping: 24, mass: 0.45 });
  const innerRotateY = useSpring(rotateYV, { stiffness: 180, damping: 24, mass: 0.45 });
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, rgba(217, 95, 36, 0.16), transparent 68%)`;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    mx.set(px);
    my.set(py);
    if (tiltEnabled) {
      rotateYV.set(((px / rect.width) - 0.5) * 8);
      rotateXV.set((0.5 - (py / rect.height)) * 8);
    }
  };

  const handleLeave = () => {
    setHot(false);
    mx.set(-400);
    my.set(-400);
    rotateXV.set(0);
    rotateYV.set(0);
  };

  const lit = isActive || hot;

  return (
    <motion.div
      onClick={() => {
        if (!isActive) onCenter(index);
      }}
      style={{
        x,
        y: '-50%',
        z,
        rotateY,
        scale: stageScale,
        opacity: stageOpacity,
        zIndex: stageZIndex,
        visibility,
        transformStyle: 'preserve-3d',
      }}
      className={`absolute left-1/2 top-1/2 w-[min(86vw,350px)] sm:w-[350px] lg:w-[332px] xl:w-[372px] h-[415px] sm:h-[420px] will-change-transform ${isActive ? 'cursor-default' : 'cursor-pointer'}`}
    >
      {/* Single card surface: micro-tilt wrapper IS the bordered card face */}
      <motion.div
        onMouseMove={handleMove}
        onMouseEnter={() => setHot(true)}
        onMouseLeave={handleLeave}
        onFocus={() => setHot(true)}
        onBlur={handleLeave}
        style={{
          rotateX: innerRotateX,
          rotateY: innerRotateY,
          transformPerspective: 1200,
          borderWidth: 1,
          borderStyle: 'solid',
          borderColor: isActive
            ? hot
              ? 'rgba(217, 95, 36, 0.82)'
              : 'rgba(217, 95, 36, 0.50)'
            : hot
              ? 'rgba(217, 95, 36, 0.35)'
              : 'rgba(255, 255, 255, 0.08)',
          boxShadow: isActive
            ? '0 28px 60px -22px rgba(217, 95, 36, 0.34), 0 18px 40px rgba(0, 0, 0, 0.72)'
            : hot
              ? '0 18px 36px rgba(0, 0, 0, 0.55)'
              : '0 16px 36px rgba(0, 0, 0, 0.5)',
          transformStyle: 'preserve-3d',
        }}
        className="group relative flex h-full w-full flex-col overflow-hidden rounded-3xl bg-[#0a0a0c] transition-[border-color,box-shadow] duration-300"
      >
          {/* Top interior warm sheen (active card only) */}
          {isActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(217, 95, 36, 0.08) 0%, rgba(217, 95, 36, 0.01) 42%, transparent 70%)',
              }}
            />
          )}

          {/* Cursor-tracked radial spotlight (active card hover only) */}
          <motion.div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-30 rounded-3xl transition-opacity duration-300 ${isActive ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'}`}
            style={{ background: spotlight }}
          />

          {/* Side-card scrim: CSS group-hover lifts it 35% (zero stale closures) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-3xl transition-opacity duration-300 group-hover:opacity-65"
          >
            <motion.div className="h-full w-full rounded-3xl bg-[#050505]" style={{ opacity: scrimOpacity }} />
          </div>

          {/* Oversized faded index watermark */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-14 right-4 z-0 select-none font-heading italic font-bold text-[88px] leading-none transition-all duration-500"
            style={{
              color: isActive ? accent : 'rgba(255,255,255,0.04)',
              opacity: isActive ? (hot ? 0.14 : 0.1) : 1,
              transform: lit ? 'translateY(0)' : 'translateY(8px)',
            }}
          >
            {cat.id}
          </span>

          {/* Card Header (translateZ layer for tilt depth) */}
          <div className="relative z-10 px-6 pt-7 pb-4 shrink-0" style={{ transform: 'translateZ(20px)' }}>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="text-xs font-bold font-body transition-colors duration-300"
                    style={{ color: isActive ? accent : hot ? '#A1A1AA' : '#6B7280' }}
                  >
                    {cat.id}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px w-5 transition-colors duration-300"
                    style={{ background: isActive ? accent : 'rgba(255,255,255,0.18)' }}
                  />
                </div>
                <h3 className="text-xl md:text-2xl font-heading font-bold text-text-primary leading-tight tracking-tight">
                  {cat.title}
                </h3>
                <p className="text-[10px] tracking-[0.2em] font-body text-text-muted uppercase mt-1">
                  {cat.subtitle}
                </p>
              </div>

              {/* Top-right Icon Box */}
              <div
                className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 transition-all duration-300"
                style={
                  isActive
                    ? {
                        borderColor: 'rgba(217, 95, 36, 0.42)',
                        background: 'rgba(217, 95, 36, 0.10)',
                        color: accent,
                        boxShadow: '0 0 16px rgba(217, 95, 36, 0.16)',
                      }
                    : {
                        borderColor: hot ? 'rgba(217, 95, 36, 0.35)' : 'rgba(255,255,255,0.08)',
                        background: 'rgba(255,255,255,0.03)',
                        color: '#71717A',
                        boxShadow: 'none',
                      }
                }
              >
                <IconComp className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Tech Chips — full color when active, subdued on side cards.
              pointer-events off on side cards: the whole card is one click target. */}
          <div
            className={`relative z-10 px-6 pb-4 flex-1 transition-[filter,opacity] duration-300 ${isActive ? '' : 'pointer-events-none'}`}
            style={
              isActive
                ? { opacity: 1, filter: 'none' }
                : { opacity: 0.92, filter: hot ? 'saturate(0.75)' : 'saturate(0.55)' }
            }
          >
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {cat.data.map((tech, i) => (
                <TechChip key={i} tech={tech} sm={breakpoint === 'mobile'} />
              ))}
            </div>
          </div>

          {/* Card Footer */}
          <div className="relative z-10 px-6 pb-6 pt-3 mt-auto shrink-0">
            <div className="relative flex items-center justify-between gap-4 pt-4">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px origin-left transition-[transform,opacity] duration-500 ease-out"
                style={{
                  background: accent,
                  opacity: isActive ? (hot ? 0.85 : 0.55) : 0,
                  transform: `scaleX(${lit ? 1 : 0})`,
                }}
              />
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-white/[0.08]" />
              <span className="text-[10px] tracking-[0.22em] font-body text-text-muted">
                {String(cat.data.length).padStart(2, '0')} TECHNOLOGIES
              </span>
              <div
                className="w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300"
                style={{
                  borderColor: isActive
                    ? 'rgba(217, 95, 36, 0.42)'
                    : hot
                      ? 'rgba(217, 95, 36, 0.35)'
                      : 'rgba(255,255,255,0.10)',
                  color: lit ? accent : '#6B7280',
                  background: isActive ? 'rgba(217, 95, 36, 0.10)' : '#141414',
                }}
              >
                <ArrowRight
                  size={13}
                  className="transition-transform duration-300"
                  style={{ transform: lit ? 'translateX(2px)' : 'translateX(0)' }}
                />
              </div>
            </div>
          </div>
      </motion.div>
    </motion.div>
  );
}

/* --- Stage View (middle view): 3D looping focus stage --- */
function StageView() {
  const stageRef = useRef(null);
  const position = useMotionValue(0);
  const animRef = useRef(null);
  const wheelTimer = useRef(null);
  const reduceMotion = useReducedMotion();

  const [centerIndex, setCenterIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({
    down: false,
    engaged: false,
    moved: false,
    startX: 0,
    startY: 0,
    startPos: 0,
    samples: [],
  });

  const [breakpoint, setBreakpoint] = useState(() =>
    typeof window === 'undefined'
      ? 'desktop'
      : window.innerWidth < 640
        ? 'mobile'
        : window.innerWidth < 1024
          ? 'tablet'
          : 'desktop'
  );

  // Motion-value mirror of the breakpoint: resizing updates every card's
  // layout immediately via multi-source useTransform, no drag required.
  const presetMV = useMotionValue(breakpoint);

  useEffect(() => {
    const onResize = () => {
      const next =
        window.innerWidth < 640 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop';
      setBreakpoint(next);
      presetMV.set(next);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [presetMV]);

  // Center index only changes when the nearest card actually changes.
  useEffect(
    () =>
      position.on('change', (v) => {
        const idx = mod(Math.round(v), STAGE_COUNT);
        setCenterIndex((prev) => (prev === idx ? prev : idx));
      }),
    [position]
  );

  const cardStepPx = useCallback(() => {
    const el = stageRef.current;
    return el ? Math.max(260, el.clientWidth * 0.55) : 340;
  }, []);

  const normalize = useCallback(() => {
    position.set(mod(position.get(), STAGE_COUNT));
  }, [position]);

  const animateTo = useCallback(
    (target) => {
      animRef.current?.stop();
      if (reduceMotion) {
        animRef.current = animate(position, target, {
          duration: 0.15,
          ease: 'easeOut',
          onComplete: normalize,
        });
      } else {
        animRef.current = animate(position, target, {
          type: 'spring',
          stiffness: 170,
          damping: 28,
          mass: 1,
          onComplete: normalize,
        });
      }
    },
    [position, reduceMotion, normalize]
  );

  const goToIndex = useCallback(
    (targetIndex) => {
      const current = position.get();
      animateTo(current + wrapOffset(targetIndex, current, STAGE_COUNT));
    },
    [position, animateTo]
  );

  const step = useCallback(
    (dir) => {
      const nearest = Math.round(position.get());
      goToIndex(mod(nearest + dir, STAGE_COUNT));
    },
    [position, goToIndex]
  );

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToIndex(STAGE_COUNT - 1);
    }
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    animRef.current?.stop();
    dragRef.current = {
      down: true,
      engaged: false,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startPos: position.get(),
      samples: [],
    };
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.down) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.engaged) {
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
        drag.engaged = true;
        setDragging(true);
        stageRef.current?.setPointerCapture?.(e.pointerId);
      } else {
        return;
      }
    }
    drag.moved = true;
    drag.samples.push({ x: dx, t: performance.now() });
    drag.samples = drag.samples.filter((s) => performance.now() - s.t <= 100);
    position.set(drag.startPos - dx / cardStepPx());
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (!drag.down) return;
    dragRef.current.down = false;
    setDragging(false);
    if (!drag.engaged) return;

    const pos = position.get();
    const nearest = Math.round(pos);
    let target = nearest;
    if (drag.samples.length >= 2) {
      const first = drag.samples[0];
      const last = drag.samples[drag.samples.length - 1];
      const dt = Math.max(1, last.t - first.t);
      const velocityCardsPerSec = (-(last.x - first.x) / dt / cardStepPx()) * 1000;
      const projected = pos + velocityCardsPerSec * 0.22;
      target = Math.min(nearest + 2, Math.max(nearest - 2, Math.round(projected)));
    }
    animateTo(target);
  };

  const handleClickCapture = (e) => {
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  };

  // Native non-passive wheel listener: only horizontal-dominant deltas are
  // intercepted (preventDefault blocks browser back/forward swipe-nav without
  // ever touching vertical page scrolling).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      animRef.current?.stop();
      const stepCards = Math.max(-0.5, Math.min(0.5, e.deltaX / cardStepPx()));
      position.set(position.get() + stepCards);
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
      wheelTimer.current = setTimeout(() => {
        animateTo(Math.round(position.get()));
      }, 120);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
    };
  }, [position, cardStepPx, animateTo]);

  // Stop any in-flight spring on unmount.
  useEffect(
    () => () => {
      animRef.current?.stop();
    },
    []
  );

  const navButtonClass =
    'flex min-w-[44px] min-h-[44px] w-11 h-11 items-center justify-center rounded-full border border-white/10 text-text-secondary transition-colors duration-200 hover:border-[#d95f24]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95f24]/70 touch-manipulation';

  return (
    <motion.div
      key="grid"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-7xl mx-auto"
    >
      {/* 3D stage — ONE shared perspective room for all 6 cards */}
      <div className="py-10">
        <div
          ref={stageRef}
          tabIndex={0}
          role="region"
          aria-label="Tech categories showcase — drag, click a side card, or use arrow keys"
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClickCapture={handleClickCapture}
          style={{ perspective: 1800, perspectiveOrigin: '50% 50%' }}
          className={`relative h-[445px] sm:h-[455px] overflow-x-clip rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d95f24]/70 [touch-action:pan-y] [mask-image:none] [-webkit-mask-image:none] sm:[mask-image:linear-gradient(to_right,transparent_0%,#000_5%,#000_95%,transparent_100%)] sm:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,#000_5%,#000_95%,transparent_100%)] ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
          {CATEGORIES.map((cat, i) => (
            <StageCard
              key={cat.id}
              cat={cat}
              index={i}
              position={position}
              presetMV={presetMV}
              breakpoint={breakpoint}
              isActive={i === centerIndex}
              onCenter={goToIndex}
            />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-label="Previous skill category"
            onClick={() => step(-1)}
            className={navButtonClass}
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Tech categories">
            {CATEGORIES.map((cat, i) => {
              const isActive = i === centerIndex;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${cat.title}`}
                  onClick={() => goToIndex(i)}
                  className="group flex h-11 min-w-[24px] items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95f24]/70 touch-manipulation"
                >
                  <span
                    className={`block h-[5px] rounded-full transition-all duration-300 ease-out ${isActive ? '' : 'bg-white/[0.18] group-hover:bg-white/40'}`}
                    style={{
                      width: isActive ? 26 : 6,
                      ...(isActive ? { background: '#d95f24' } : null),
                    }}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Next skill category"
            onClick={() => step(1)}
            className={navButtonClass}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-jetbrains text-[10px] tracking-[0.24em] text-text-muted tabular-nums">
            {String(centerIndex + 1).padStart(2, '0')} / 06
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-[#d95f24]/50" />
          <span className="hidden font-jetbrains text-[9px] tracking-[0.22em] text-text-muted/70 sm:inline">
            DRAG · CLICK SIDE · ← →
          </span>
          <span className="font-jetbrains text-[9px] tracking-[0.22em] text-text-muted/70 sm:hidden">
            SWIPE TO EXPLORE
          </span>
        </div>

        <span className="sr-only" aria-live="polite">
          {CATEGORIES[centerIndex].title} selected, category {String(centerIndex + 1).padStart(2, '0')} of 06
        </span>
      </div>
    </motion.div>
  );
}

/* --- Stack View Components (Layered card deck) --- */
const STACK_SPRING = { type: 'spring', stiffness: 300, damping: 30, mass: 0.85 };

function stackTransform(depth) {
  if (depth === 0) return { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, zIndex: 30 };
  if (depth === 1) return { x: 4, y: -2, scale: 0.98, rotate: 2.0, opacity: 1, zIndex: 25 };
  if (depth === 2) return { x: 7, y: -4, scale: 0.96, rotate: 4.0, opacity: 1, zIndex: 20 };
  if (depth === 3) return { x: 10, y: -6, scale: 0.94, rotate: 5.8, opacity: 0.92, zIndex: 15 };
  if (depth === 4) return { x: 12, y: -8, scale: 0.92, rotate: 7.4, opacity: 0.78, zIndex: 10 };
  return { x: 14, y: -9, scale: 0.90, rotate: 8.8, opacity: 0.62, zIndex: 5 };
}

function StackCard({ cat, depth, active, total, isTop, onDragEnd, onClick, revealProgress, shouldNudge, onInteract }) {
  const tr = stackTransform(depth);
  const IconComp = cat.iconComp;
  const reduceMotion = useReducedMotion();
  const isSmall = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 640,
    []
  );

  // Layer B drag state — kept entirely off the Layer A stack positioner.
  // Each card owns its OWN dragX (never shared — sharing flashes the newly
  // promoted top card at the previous card's offset).
  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-180, 0, 180], [-9, 0, 9]);

  useEffect(() => {
    if (!isTop) {
      const ctrl = animate(dragX, 0, STACK_SPRING);
      return () => ctrl.stop();
    }
    return undefined;
  }, [isTop, dragX]);

  // Live drag-linked reveal: while THIS card is top, mirror |dragX| into the
  // shared revealProgress so the next card underneath illuminates in real time.
  useEffect(() => {
    if (!isTop) return undefined;
    return dragX.on('change', (v) => {
      revealProgress.set(Math.min(1, Math.abs(v) / 130));
    });
  }, [isTop, dragX, revealProgress]);

  const nextScrimOpacity = useTransform(revealProgress, [0, 1], [0.56, 0.12]);

  // One-time onboarding peek nudge (cancelled by first pointer interaction).
  useEffect(() => {
    if (!shouldNudge || reduceMotion) return undefined;
    let controls;
    const timer = window.setTimeout(() => {
      controls = animate(dragX, [0, -28, 0], {
        duration: 0.8,
        times: [0, 0.45, 1],
        ease: [0.22, 1, 0.36, 1],
      });
    }, 650);
    return () => {
      window.clearTimeout(timer);
      controls?.stop();
    };
  }, [shouldNudge, reduceMotion, dragX]);

  const surfaceStyle = {
    background:
      depth === 0 ? '#0a0a0c' : depth === 1 ? '#0d0d11' : depth === 2 ? '#0b0b0e' : '#09090c',
    borderColor:
      depth === 0
        ? 'rgba(217, 95, 36, 0.54)'
        : depth === 1
          ? 'rgba(255, 255, 255, 0.16)'
          : depth === 2
            ? 'rgba(255, 255, 255, 0.13)'
            : 'rgba(255, 255, 255, 0.10)',
    boxShadow:
      depth === 0
        ? '0 24px 56px -20px rgba(217, 95, 36, 0.30), 0 20px 44px rgba(0, 0, 0, 0.85)'
        : depth === 1
          ? '0 10px 28px rgba(0, 0, 0, 0.65)'
          : 'none',
  };

  const headerEl = (
    <div className="relative z-10 px-6 sm:px-7 pt-6 pb-3 shrink-0">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0"
            style={
              isTop
                ? {
                    borderColor: 'rgba(217, 95, 36, 0.42)',
                    background: 'rgba(217, 95, 36, 0.10)',
                    color: '#d95f24',
                    boxShadow: '0 0 16px rgba(217, 95, 36, 0.16)',
                  }
                : {
                    borderColor: 'rgba(255,255,255,0.08)',
                    background: 'rgba(255,255,255,0.03)',
                    color: '#71717A',
                  }
            }
          >
            <IconComp className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xl md:text-2xl font-heading font-bold text-text-primary leading-tight tracking-tight">
              {cat.title}
            </h3>
            <p className="text-[10px] tracking-[0.2em] font-body text-text-muted uppercase mt-0.5">
              {cat.subtitle}
            </p>
          </div>
        </div>
        {isTop ? (
          <span className="flex items-center gap-1.5 shrink-0 pt-1.5">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: '#d95f24', boxShadow: '0 0 8px rgba(217, 95, 36, 0.9)' }}
            />
            <span className="text-xs font-bold font-body" style={{ color: '#d95f24' }}>
              {cat.id}
            </span>
          </span>
        ) : (
          <span className="text-xs font-bold font-body text-text-muted pt-1 shrink-0">
            {cat.id}
          </span>
        )}
      </div>
    </div>
  );

  const chipsEl = (
    <div className="relative z-10 px-6 sm:px-7">
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {cat.data.map((tech, i) => (
          <TechChip key={i} tech={tech} sm={isSmall} />
        ))}
      </div>
    </div>
  );

  const footerEl = (
    <div className="relative z-10 mt-auto px-6 sm:px-7 pb-5 pt-3 shrink-0">
      {isTop && (
        <div
          aria-hidden="true"
          className="relative mb-4 h-[2px] overflow-hidden rounded-full bg-white/[0.08]"
        >
          <div
            className="h-full rounded-full transition-[width] duration-300 ease-out"
            style={{ width: `${((active + 1) / total) * 100}%`, background: '#d95f24' }}
          />
        </div>
      )}
      <div
        className={`flex items-center justify-between gap-4 pt-4 ${isTop ? '' : 'border-t border-white/[0.08]'}`}
      >
        <span className="text-[10px] tracking-[0.22em] font-body text-text-muted">
          {String(cat.data.length).padStart(2, '0')} TECHNOLOGIES
        </span>
        {isTop ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d95f24]/30 bg-[#d95f24]/[0.08] px-2.5 py-1 text-[#d95f24]">
            <motion.span
              className="flex items-center"
              animate={reduceMotion ? undefined : { x: [-2, 2, -2] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            >
              <ChevronLeft size={11} />
              <ChevronRight size={11} />
            </motion.span>
            <span className="text-[9px] tracking-[0.18em] font-body font-semibold uppercase text-text-primary/85">
              Swipe<span className="hidden sm:inline"> / Drag</span>
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-text-muted">
            <span className="text-[9px] tracking-[0.2em] font-body uppercase">
              Swipe<span className="hidden sm:inline"> to navigate</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    /* Layer A — outer stack positioner (never drags, never rotates) */
    <motion.div
      initial={false}
      animate={{ x: tr.x, y: tr.y, scale: tr.scale, rotate: tr.rotate, opacity: tr.opacity }}
      transition={STACK_SPRING}
      style={{
        zIndex: tr.zIndex,
        transformOrigin: '50% 50%',
        pointerEvents: isTop || depth === 1 ? 'auto' : 'none',
      }}
      className="absolute inset-0 will-change-transform"
    >
      {/* Layer B — inner draggable card surface */}
      <motion.div
        drag={isTop ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.42}
        dragSnapToOrigin
        onDragEnd={isTop ? onDragEnd : undefined}
        onPointerDown={isTop ? onInteract : undefined}
        onClick={!isTop && depth === 1 ? onClick : undefined}
        style={{
          x: dragX,
          rotate: reduceMotion ? 0 : dragRotate,
          cursor: isTop ? 'grab' : depth === 1 ? 'pointer' : 'default',
          borderWidth: 1,
          borderStyle: 'solid',
          ...surfaceStyle,
        }}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-3xl select-none [touch-action:pan-y] ${isTop ? 'active:cursor-grabbing' : ''}`}
      >
        {depth === 0 && (
          <>
            {/* Warm top interior sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(217, 95, 36, 0.08) 0%, rgba(217, 95, 36, 0.01) 45%, transparent 72%)',
              }}
            />
            {/* Centered top rim accent gleam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-10 h-px w-28 bg-gradient-to-r from-transparent via-[#d95f24]/80 to-transparent"
            />
            {/* Watermark strictly above the footer */}
            <IconComp
              className="pointer-events-none absolute bottom-16 right-5 z-0 h-24 w-24 sm:h-28 sm:w-28 text-[#d95f24]/[0.05]"
              aria-hidden="true"
            />
            {headerEl}
            {chipsEl}
            {footerEl}
          </>
        )}

        {depth === 1 && (
          <>
            <div className="pointer-events-none flex h-full flex-col">
              {headerEl}
              {chipsEl}
              {footerEl}
            </div>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 rounded-3xl bg-[#050505]"
              style={{ opacity: nextScrimOpacity }}
            />
          </>
        )}

        {/* depth >= 2: pure empty matte backing shell — nothing rendered */}
      </motion.div>
    </motion.div>
  );
}

function StackView() {
  const [active, setActive] = useState(0);
  const total = CATEGORIES.length;

  const deckRef = useRef(null);
  const isInView = useInView(deckRef, { once: true, amount: 0.55 });
  const [hasInteracted, setHasInteracted] = useState(false);
  const markInteracted = useCallback(() => setHasInteracted(true), []);

  // Shared 0..1 drag reveal: top card's dragX drives the next card's scrim.
  const revealProgress = useMotionValue(0);

  useEffect(() => {
    revealProgress.set(0);
  }, [active, revealProgress]);

  const goNext = useCallback(() => {
    markInteracted();
    setActive(a => (a + 1) % total);
  }, [total, markInteracted]);
  const goPrev = useCallback(() => {
    markInteracted();
    setActive(a => (a - 1 + total) % total);
  }, [total, markInteracted]);

  function handleDragEnd(_, info) {
    if (info.offset.x < -55 || info.velocity.x < -350) goNext();
    else if (info.offset.x > 55 || info.velocity.x > 350) goPrev();
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const nextCat = CATEGORIES[(active + 1) % total];

  const navButtonClass =
    'flex min-w-[44px] min-h-[44px] w-11 h-11 items-center justify-center rounded-full border border-white/10 text-text-secondary transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95f24]/70 active:scale-95 active:border-[#d95f24]/80 [@media(hover:hover)]:hover:border-[#d95f24]/60 [@media(hover:hover)]:hover:text-white touch-manipulation';

  return (
    <motion.div
      key="stack"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center w-full max-w-[332px] sm:max-w-xl mx-auto"
    >
      {/* Deck (symmetric vertical padding clears fanned corners top + bottom) */}
      <div ref={deckRef} className="relative w-full py-5 sm:py-6">
        <div
          className="relative w-full h-[335px] sm:h-[320px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d95f24]/70 rounded-3xl"
          tabIndex={0}
          role="region"
          aria-label="Tech stack deck — drag or use arrow keys to navigate"
          onKeyDown={handleKeyDown}
        >
          {/* Fixed DOM order 0..5 — layering comes from stackTransform zIndex only */}
          {CATEGORIES.map((cat, i) => {
            const depth = (i - active + total) % total;
            return (
              <StackCard
                key={cat.id}
                cat={cat}
                depth={depth}
                active={active}
                total={total}
                isTop={depth === 0}
                onDragEnd={handleDragEnd}
                onClick={() => setActive(i)}
                revealProgress={revealProgress}
                shouldNudge={isInView && !hasInteracted && depth === 0 && active === 0}
                onInteract={markInteracted}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom dock: arrows flanking dot indicators */}
      <div className="mt-6 flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous skill category"
          className={navButtonClass}
        >
          <ChevronLeft size={18} />
        </button>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Tech categories">
          {CATEGORIES.map((cat, i) => {
            const isActive = i === active;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show ${cat.title}`}
                onClick={() => {
                  markInteracted();
                  setActive(i);
                }}
                className="flex h-11 min-w-[24px] items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95f24]/70 touch-manipulation"
              >
                <span
                  className="block h-[6px] rounded-full transition-all duration-300 ease-out"
                  style={{
                    width: isActive ? 26 : 6,
                    background: isActive ? '#d95f24' : '#262626',
                  }}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next skill category"
          className={navButtonClass}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Metadata line */}
      <div className="mt-3 flex items-center gap-3 font-jetbrains text-text-muted">
        <span className="whitespace-nowrap text-[9.5px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.2em] tabular-nums">
          {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span aria-hidden="true" className="h-3 w-px shrink-0 bg-[#d95f24]/50" />
        <button
          type="button"
          onClick={goNext}
          className="whitespace-nowrap text-[9.5px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.2em] uppercase text-text-muted transition-colors duration-200 hover:text-[#d95f24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95f24]/70 rounded"
          aria-label={`Next: ${nextCat.title}`}
        >
          Next: {nextCat.title}
        </button>
      </div>

      <span className="sr-only" aria-live="polite">
        {CATEGORIES[active].title} selected, category {String(active + 1).padStart(2, '0')} of {String(total).padStart(2, '0')}
      </span>
    </motion.div>
  );
}

/* --- List View Layout --- */
function ListView() {
  const totalTech = CATEGORIES.reduce((s, c) => s + c.data.length, 0);
  const maxCount = Math.max(...CATEGORIES.map((c) => c.data.length));

  return (
    <motion.div
      key="list"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-5xl mx-auto"
    >
      <div className="rounded-3xl border border-border-primary bg-bg-primary overflow-hidden">
        {/* Column Header */}
        <div className="hidden md:flex items-center gap-5 lg:gap-6 px-8 py-4 border-b border-border-primary/70 bg-white/[0.015]">
          <span className="text-[10px] tracking-[0.28em] font-body text-text-muted w-[280px] lg:w-[320px] shrink-0">
            CATEGORY
          </span>
          <span className="text-[10px] tracking-[0.28em] font-body text-text-muted flex-1">
            TECHNOLOGIES
          </span>
          <span className="text-[10px] tracking-[0.28em] font-body text-text-muted text-right w-20 lg:w-24 shrink-0">
            COUNT
          </span>
        </div>

        {/* Rows */}
        {CATEGORIES.map((cat, i) => {
          const IconComp = cat.iconComp;
          const pct = Math.round((cat.data.length / maxCount) * 100);

          return (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.3, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="relative group border-b border-border-primary/50 last:border-b-0 transition-colors duration-300 hover:bg-white/[0.02]"
            >
              {/* Hover accent rail */}
              <span className="absolute left-0 top-0 h-full w-[2px] bg-accent scale-y-0 origin-top group-hover:scale-y-100 transition-transform duration-300" />

              <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-5 lg:gap-6 px-6 md:px-8 py-5 md:py-6">
                {/* Category Info */}
                <div className="flex items-center gap-4 md:w-[280px] lg:w-[320px] md:shrink-0">
                  <span className="hidden sm:block w-7 shrink-0 text-right font-heading italic text-lg md:text-xl leading-none text-white/20 transition-colors duration-300 group-hover:text-accent/60">
                    {cat.id}
                  </span>
                  <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl border border-accent/25 bg-accent/[0.08] text-accent flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(166,78,36,0.12)] transition-all duration-300 group-hover:border-accent/50 group-hover:bg-accent/[0.14]">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-base md:text-lg font-heading font-bold text-text-primary leading-tight tracking-tight">
                      {cat.title}
                    </h4>
                    <p className="text-[9px] tracking-[0.18em] font-body text-text-muted uppercase mt-1">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>

                {/* Technologies Wrap */}
                <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                  {cat.data.map((tech, j) => (
                    <TechChip key={j} tech={tech} sm />
                  ))}
                </div>

                {/* Count + Proportional Meter */}
                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2 md:w-20 lg:w-24 md:shrink-0">
                  <span className="text-[10px] tracking-[0.2em] font-body text-text-muted md:hidden">
                    TECHNOLOGIES
                  </span>
                  <span className="text-sm font-bold font-body text-accent tabular-nums leading-none">
                    {String(cat.data.length).padStart(2, '0')}
                  </span>
                  <span className="hidden md:block w-14 h-[3px] rounded-full bg-white/[0.06] overflow-hidden">
                    <span
                      className="block h-full rounded-full bg-accent"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Summary Footer */}
        <div className="flex items-center justify-between px-6 md:px-8 py-4 border-t border-border-primary/70 bg-white/[0.015]">
          <span className="text-[10px] tracking-[0.22em] font-body text-text-muted">
            {String(totalTech).padStart(2, '0')} TOTAL TECHNOLOGIES
          </span>
          <span className="text-[10px] tracking-[0.22em] font-body text-text-muted">
            {String(CATEGORIES.length).padStart(2, '0')} CATEGORIES
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/* --- Main Skills Component --- */
export default function Skills() {
  const [view, setView] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'stack' : 'grid'
  );

  // The 3D Stage toggle is hidden below md — if the viewport shrinks below
  // 768px while Stage is active, fall back to Stack so the switcher's active
  // white pill never points at a hidden button.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => {
      if (!e.matches) setView((v) => (v === 'grid' ? 'stack' : v));
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <section id="skills" className="relative py-24 md:py-28 px-4 md:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-center">
        {/* Header */}
        <header className="mb-12 text-center flex flex-col items-center">
          {/* Section Tag */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-px bg-gradient-to-r from-transparent to-accent" />
            <span className="text-[10px] md:text-xs uppercase tracking-[0.3em] font-body text-text-muted">
              Tech Stack
            </span>
            <div className="w-10 h-px bg-gradient-to-l from-transparent to-accent" />
          </div>

          {/* Heading using portfolio font-heading consistent with other sections */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-center leading-[1.18] text-text-primary tracking-tight max-w-4xl">
            Making Apps With Modern{' '}
            <span className="text-accent">Technologies</span>
          </h2>
        </header>

        {/* View Switcher */}
        <div className="mb-10 z-20">
          <ViewSwitcher active={view} onChange={setView} />
        </div>

        {/* Content Views */}
        <div className="w-full min-h-[460px]">
          <AnimatePresence mode="wait">
            {view === 'grid'  && <StageView key="grid"  />}
            {view === 'stack' && <StackView key="stack" />}
            {view === 'list'  && <ListView  key="list"  />}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
