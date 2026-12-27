import { useEffect, useMemo, useRef, useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import ProgressiveImage from "../ui/ProgressiveImage";
import { getPhotos, preloadImages } from "../../lib/photosCache";
import { navigate, preloadArchivePage } from "../../lib/router";

const CARD_SLOTS = [
  { left: "2%", z: 10, rest: { x: "-3%", y: 20, rotate: -11 }, open: { x: "-9%", y: -44, rotate: -14 } },
  { left: "24%", z: 20, rest: { x: "-1%", y: 8, rotate: -4 }, open: { x: "-3%", y: -72, rotate: -5 } },
  { left: "46%", z: 30, rest: { x: "1%", y: 6, rotate: 4 }, open: { x: "3%", y: -68, rotate: 5 } },
  { left: "68%", z: 40, rest: { x: "3%", y: 18, rotate: 11 }, open: { x: "9%", y: -38, rotate: 14 } },
];

const pad2 = (n) => String(n).padStart(2, "0");

export default function ArchiveFolderCard({ onOpenArchive }) {
  const [photos, setPhotos] = useState([]);
  const [status, setStatus] = useState("loading");
  const [active, setActive] = useState(false);
  const [hovered, setHovered] = useState(-1);
  const warmedRef = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    getPhotos()
      .then((list) => {
        if (cancelled) return;
        setPhotos(list);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categoryCount = useMemo(
    () => new Set(photos.map((photo) => photo.category || "archive")).size,
    [photos]
  );

  const isActive = active && !reduceMotion;

  const warmIntent = () => {
    preloadArchivePage();
    if (!warmedRef.current && photos.length > 0) {
      warmedRef.current = true;
      preloadImages(
        photos
          .slice(0, 6)
          .flatMap((photo) => [photo.cardUrl || photo.thumbUrl, photo.thumbUrl])
      );
    }
  };

  const openArchive = () => {
    if (typeof onOpenArchive === "function") onOpenArchive();
    else navigate("/archive");
  };

  const handleClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    preloadArchivePage();
    openArchive();
  };

  const handleKeyDown = (e) => {
    if (e.key === " ") {
      e.preventDefault();
      preloadArchivePage();
      openArchive();
    }
  };

  const frameLabel = status === "loading" ? "··" : pad2(photos.length);
  const categoryLabel = status === "loading" ? "··" : pad2(categoryCount);

  const stats = [
    { value: frameLabel, label: "Frames" },
    { value: categoryLabel, label: "Categories" },
    { value: "LIVE", label: "Cloudinary" },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full">
        {/* Eyebrow */}
        <div className="mb-5 flex items-center gap-2.5 font-jetbrains text-[10px] uppercase tracking-[0.3em] text-text-muted md:mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span>Off-screen archive // {frameLabel} frames</span>
        </div>

        <a
          href="/archive"
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => {
            setActive(true);
            warmIntent();
          }}
          onMouseLeave={() => {
            setActive(false);
            setHovered(-1);
          }}
          onFocus={() => {
            setActive(true);
            warmIntent();
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setActive(false);
              setHovered(-1);
            }
          }}
          aria-label="Open the full photo archive"
          className="group relative block mx-auto h-[392px] w-full max-w-[440px] select-none rounded-[20px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050505] touch-manipulation"
          style={{ perspective: "1100px" }}
        >
          {/* Ambient warm glow behind the sleeve (blooms on hover) */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ opacity: isActive ? 1 : 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="pointer-events-none absolute inset-x-6 bottom-2 top-16 rounded-[28px] bg-accent/20 blur-3xl"
          />

          {/* Folder tab */}
          <div className="absolute left-0 top-[10px] z-[5] h-[26px] w-[122px] overflow-hidden rounded-t-lg border border-b-0 border-white/10 bg-[#0a0a0c]">
            <div className="absolute inset-x-0 top-0 h-px bg-white/[0.08]" />
            <span className="absolute bottom-[6px] left-3.5 font-jetbrains text-[8px] uppercase tracking-[0.26em] text-text-muted">
              Archive_01
            </span>
          </div>

          {/* Tight back sleeve silhouette — hugs the cards, no hollow gap */}
          <motion.div
            aria-hidden="true"
            animate={isActive ? { y: -2 } : { y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className={`absolute inset-x-0 bottom-[118px] top-[34px] rounded-[18px] border bg-[#0a0a0c] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.9)] transition-colors duration-500 ${
              isActive ? "border-accent/35" : "border-white/10"
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="absolute left-4 top-3.5 h-[1px] w-8 bg-white/[0.07]" />
            <div className="absolute left-4 top-3.5 h-2 w-[1px] bg-white/[0.07]" />
            <div className="absolute right-4 top-3.5 h-2 w-[1px] bg-white/[0.07]" />
            <div className="absolute right-4 top-3.5 h-[1px] w-8 bg-white/[0.07]" />
          </motion.div>

          {/* Fanned photo cards */}
          {CARD_SLOTS.map((slot, i) => {
            const photo = photos[i];
            const hasPhoto = Boolean(photo);
            const isHovered = hovered === i && isActive && hasPhoto;
            const target = isActive
              ? {
                  x: slot.open.x,
                  y: isHovered ? slot.open.y - 14 : slot.open.y,
                  rotate: isHovered ? slot.open.rotate * 0.94 : slot.open.rotate,
                  scale: isHovered ? 1.035 : 1,
                }
              : {
                  x: slot.rest.x,
                  y: slot.rest.y,
                  rotate: slot.rest.rotate,
                  scale: 1,
                };

            return (
              <motion.div
                key={photo?.id || `slot-${i}`}
                aria-hidden={!hasPhoto}
                animate={target}
                transition={{
                  type: "spring",
                  stiffness: isHovered ? 300 : 230,
                  damping: isHovered ? 20 : 22,
                  delay: isActive && !isHovered ? i * 0.035 : (3 - i) * 0.02,
                }}
                onMouseEnter={hasPhoto ? () => setHovered(i) : undefined}
                onMouseLeave={hasPhoto ? () => setHovered((h) => (h === i ? -1 : h)) : undefined}
                style={{ left: slot.left, zIndex: isHovered ? 45 : slot.z }}
                className={`absolute bottom-[128px] w-[35%] origin-bottom will-change-transform ${
                  hasPhoto ? "cursor-pointer" : "pointer-events-none"
                }`}
              >
                {hasPhoto ? (
                  <div
                    className={`aspect-[4/5] rounded-[10px] border bg-[#121215] p-[4px] shadow-[0_18px_34px_-14px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-300 ${
                      isHovered
                        ? "border-accent/70 shadow-[0_22px_40px_-16px_rgba(166,78,36,0.45)]"
                        : "border-white/15"
                    }`}
                  >
                    <div
                      className={`relative h-full w-full overflow-hidden rounded-[7px] bg-[#0b0b0d] transition-[filter] duration-500 ${
                        isActive ? "brightness-100 saturate-100" : "brightness-[0.82] saturate-[0.85]"
                      }`}
                    >
                      <ProgressiveImage
                        src={photo.cardUrl || photo.thumbUrl}
                        blurSrc={photo.blurUrl}
                        alt={photo.category || "Archive photo"}
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="pointer-events-none absolute left-1.5 top-1.5 z-10 max-w-[85%] truncate rounded border border-white/10 bg-black/55 px-1.5 py-0.5 font-jetbrains text-[7px] uppercase leading-none tracking-[0.14em] text-white/80 backdrop-blur-sm sm:text-[8px]">
                        {pad2(i + 1)} · {(photo.category || "archive").toUpperCase()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`aspect-[4/5] rounded-[10px] border border-white/15 bg-[#121215] p-[4px] shadow-[0_18px_34px_-14px_rgba(0,0,0,0.9)] ${
                      status === "loading" ? "animate-pulse" : ""
                    }`}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[7px] border border-white/[0.04] bg-[linear-gradient(150deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.01)_45%,transparent_100%)]">
                      <span className="absolute left-1.5 top-1.5 font-jetbrains text-[7px] uppercase leading-none tracking-[0.14em] text-white/25 sm:text-[8px]">
                        {pad2(i + 1)}
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}

          {/* Front sleeve face — Journey card DNA */}
          <motion.div
            animate={isActive ? { y: 6, rotateX: 3 } : { y: 0, rotateX: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
            style={{
              transformPerspective: 900,
              transformOrigin: "50% 0%",
              zIndex: 50,
            }}
            className={`absolute inset-x-0 bottom-0 flex h-[170px] flex-col items-center justify-center gap-3.5 overflow-hidden rounded-[18px] border bg-[#0a0a0c] px-5 shadow-[0_-12px_28px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.07),inset_0_20px_24px_-20px_rgba(0,0,0,0.9)] transition-colors duration-500 ${
              isActive ? "border-accent/35" : "border-white/10"
            }`}
          >
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

            {/* Header */}
            <div className="relative flex w-full items-center justify-between gap-3">
              <p className="font-heading text-[17px] font-bold leading-none tracking-tight text-text-primary">
                Photo Archive
              </p>
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-jetbrains text-[8px] uppercase tracking-[0.22em] text-text-muted">
                Collection_01
              </span>
            </div>

            {/* 3-column hairline stat strip */}
            <div className="relative flex w-full items-stretch divide-x divide-white/[0.06] border-y border-white/[0.06]">
              {stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`flex flex-1 flex-col items-center gap-1 py-2.5 ${
                    i === 2 ? "text-accent" : ""
                  }`}
                >
                  <span
                    className={`font-heading text-[15px] font-bold leading-none tabular-nums ${
                      i === 2 ? "font-jetbrains text-[11px] tracking-[0.18em] text-accent" : "text-text-primary"
                    }`}
                  >
                    {stat.value}
                  </span>
                  <span className="font-jetbrains text-[8px] uppercase tracking-[0.2em] text-text-muted">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <span
              className={`relative inline-flex h-9 items-center gap-2 rounded-full bg-accent px-5 font-nav text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition-shadow duration-300 ${
                isActive
                  ? "shadow-[0_10px_30px_rgba(166,78,36,0.5)]"
                  : "shadow-[0_8px_20px_rgba(166,78,36,0.3)]"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/90" aria-hidden="true" />
              Open Archive
              <FiArrowUpRight
                size={14}
                className={`transition-transform duration-300 ${
                  isActive ? "translate-x-0.5 -translate-y-0.5" : ""
                }`}
              />
            </span>
          </motion.div>
        </a>
      </div>
    </MotionConfig>
  );
}
