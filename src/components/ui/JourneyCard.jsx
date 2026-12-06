import { memo, useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";

// ─── Animated counter ─────────────────────────────────────────────────────────
const Metric = memo(function Metric({ value, suffix, label }) {
  const ref = useRef(null);
  const triggered = useRef(false);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView || triggered.current) return;
    triggered.current = true;

    const duration = 900;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [inView, value]);

  return (
    <div ref={ref} className="flex flex-col items-center gap-1 py-3 md:py-4 flex-1">
      <span className="text-lg md:text-xl font-heading font-bold text-text-primary leading-none tabular-nums">
        {count}
        <span className="text-accent">{suffix}</span>
      </span>
      <span className="text-[9px] md:text-[10px] uppercase tracking-[0.12em] text-text-muted font-medium text-center leading-tight">
        {label}
      </span>
    </div>
  );
});

// ─── Single journey card ──────────────────────────────────────────────────────
const JourneyCard = memo(function JourneyCard({ data, isLeft }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="group relative flex flex-col bg-bg-primary border border-border-primary/80 rounded-2xl overflow-hidden transition-[border-color,box-shadow] duration-500 hover:border-accent/70 hover:shadow-[0_0_50px_rgba(166,78,36,0.30),0_18px_40px_rgba(0,0,0,0.55)]"
      aria-label={`${data.role} at ${data.company}`}
    >
      {/* Card header */}
      <div className="px-5 md:px-6 pt-5 md:pt-6 pb-4 md:pb-5">
        {/* Date + Location row */}
        <div className="flex items-center justify-between mb-4 md:mb-5">
          <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-accent font-jetbrains font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
            {data.date}
          </span>
          <span className="text-[10px] uppercase tracking-[0.1em] text-text-muted font-jetbrains">
            {data.location}
          </span>
        </div>

        {/* Company logo + role */}
        <div className="flex items-center gap-3 mb-4 md:mb-5">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:border-accent/40 group-hover:bg-accent/[0.08]">
            {data.logo ? (
              <img
                src={data.logo}
                alt={data.company}
                className="w-5 h-5 md:w-6 md:h-6 object-contain"
                loading="lazy"
              />
            ) : (
              <span className="text-sm md:text-base font-heading font-bold text-accent select-none">
                {data.company.charAt(0)}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-sm md:text-base lg:text-lg font-heading font-bold text-text-primary leading-tight tracking-tight transition-colors duration-300 group-hover:text-accent">
              {data.role}
            </h3>
            <p className="text-xs md:text-sm text-accent font-medium mt-0.5">{data.company}</p>
          </div>
        </div>

        {/* Separator */}
        <div className="h-px bg-[rgba(255,255,255,0.06)] mb-4 md:mb-5 transition-colors duration-500 group-hover:bg-accent/20" />

        {/* Description */}
        <p className="text-[13px] md:text-sm text-text-secondary leading-relaxed mb-4 md:mb-5 font-light">
          {data.description}
        </p>

        {/* Achievements */}
        <ul className="space-y-2 md:space-y-2.5">
          {data.achievements.map((item, i) => (
            <li key={i} className="flex items-start gap-2 md:gap-2.5">
              <svg
                className="w-3 h-3 text-accent shrink-0 mt-[3px]"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 6.5L4.5 9L10 3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-[12px] md:text-[13px] text-text-secondary leading-relaxed font-light">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Metrics footer */}
      <div className="mt-auto border-t border-[rgba(255,255,255,0.06)] flex divide-x divide-[rgba(255,255,255,0.06)] transition-colors duration-500 group-hover:border-accent/25">
        {data.metrics.map((m, i) => (
          <Metric key={i} value={m.value} suffix={m.suffix} label={m.label} />
        ))}
      </div>
    </motion.article>
  );
});

export default JourneyCard;