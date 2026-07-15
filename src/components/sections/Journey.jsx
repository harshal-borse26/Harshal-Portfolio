import { memo } from "react";
import { motion } from "framer-motion";
import { journey } from "../../data/experience";
import JourneyCard from "../ui/JourneyCard";

// ─── Static timeline node ─────────────────────────────────────────────────────
const TimelineNode = memo(function TimelineNode() {
  return (
    <div className="w-3 h-3 rounded-full border-2 border-accent bg-bg-primary shrink-0" />
  );
});

// ─── Section header ──────────────────────────────────────────────────────────
const SectionHeader = memo(function SectionHeader() {
  return (
    <header className="mb-14 md:mb-20 flex flex-col items-center text-center">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-px bg-accent/50" />
        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-accent font-jetbrains">
          Timeline
        </span>
        <div className="w-8 h-px bg-accent/50" />
      </div>

      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="text-[clamp(2rem,8vw,4rem)] font-heading font-bold text-text-primary leading-tight tracking-tight"
      >
        Engineering{" "}
        <span className="text-accent">Journey</span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
        className="mt-4 max-w-sm px-4 text-sm md:text-base text-text-secondary leading-relaxed font-light"
      >
        A timeline of my engineering growth, milestones, and real-world experience.
      </motion.p>
    </header>
  );
});

// ─── Main section ────────────────────────────────────────────────────────────
export default function Journey() {
  return (
    <section
      id="journey"
      aria-label="Engineering Journey"
      className="relative py-20 md:py-28 lg:py-32 px-5 md:px-8 lg:px-12 max-w-6xl mx-auto"
    >
      <SectionHeader />

      {/* ── MOBILE LAYOUT (below md) ── */}
      <div className="md:hidden relative">
        {/* Left vertical line */}
        <div
          className="absolute left-3 top-0 bottom-0 w-px bg-[rgba(255,255,255,0.07)]"
          aria-hidden="true"
        />

        <div className="flex flex-col gap-8">
          {journey.map((entry, index) => (
            <div key={entry.id} className="relative flex items-start pl-10">
              {/* Timeline node */}
              <div className="absolute left-3 top-6 -translate-x-1/2">
                <TimelineNode />
              </div>
              {/* Card – full width */}
              <div className="w-full">
                <JourneyCard data={entry} index={index} isLeft={true} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── TABLET LAYOUT (md only) ── */}
      <div className="hidden md:block lg:hidden relative">
        {/* Left vertical line */}
        <div
          className="absolute left-4 top-0 bottom-0 w-px bg-[rgba(255,255,255,0.07)]"
          aria-hidden="true"
        />

        <div className="flex flex-col gap-10">
          {journey.map((entry, index) => (
            <div key={entry.id} className="relative flex items-start pl-12">
              <div className="absolute left-4 top-6 -translate-x-1/2">
                <TimelineNode />
              </div>
              <div className="w-full max-w-xl">
                <JourneyCard data={entry} index={index} isLeft={true} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── DESKTOP LAYOUT (lg+) ── */}
      <div className="hidden lg:block relative">
        {/* Vertical center line */}
        <div
          className="absolute left-1/2 -translate-x-px top-0 bottom-0 w-px bg-[rgba(255,255,255,0.07)]"
          aria-hidden="true"
        />

        <div className="flex flex-col gap-16">
          {journey.map((entry, index) => {
            const isLeft = index % 2 === 0;
            return (
              <div key={entry.id} className="relative flex items-start w-full">
                {/* Left slot */}
                <div className="w-1/2 flex justify-end pr-10">
                  {isLeft && (
                    <div className="w-full max-w-md">
                      <JourneyCard data={entry} index={index} isLeft={true} />
                    </div>
                  )}
                </div>

                {/* Center node */}
                <div className="absolute left-1/2 -translate-x-1/2 top-6 z-10">
                  <TimelineNode />
                </div>

                {/* Right slot */}
                <div className="w-1/2 flex justify-start pl-10">
                  {!isLeft && (
                    <div className="w-full max-w-md">
                      <JourneyCard data={entry} index={index} isLeft={false} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}