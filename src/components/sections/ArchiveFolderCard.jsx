import { useEffect, useMemo, useRef, useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import ProgressiveImage from "../ui/ProgressiveImage";
import { getPhotos, preloadImages } from "../../lib/photosCache";
import { navigate, preloadArchivePage } from "../../lib/router";

const CARD_SLOTS = [
  { left: "1%", z: 10, rest: { x: "-4%", y: 26, rotate: -13 }, open: { x: "-12%", y: -46, rotate: -17 } },
  { left: "21.5%", z: 20, rest: { x: "-1%", y: 10, rotate: -5 }, open: { x: "-3%", y: -82, rotate: -6 } },
  { left: "42%", z: 30, rest: { x: "1%", y: 6, rotate: 5 }, open: { x: "3%", y: -76, rotate: 6 } },
  { left: "62.5%", z: 40, rest: { x: "4%", y: 22, rotate: 13 }, open: { x: "12%", y: -40, rotate: 17 } },
];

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

  const frameLabel =
    status === "loading" ? "··" : String(photos.length).padStart(2, "0");

  const subtitle =
    status === "loading"
      ? "Syncing archive..."
      : categoryCount > 0
        ? `${categoryCount} ${categoryCount === 1 ? "Category" : "Categories"} • Shot on Mobile`
        : "Awaiting new frames";

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full">
        {/* Eyebrow */}
        <div className="mb-5 flex items-center gap-2.5 font-jetbrains text-[10px] uppercase tracking-[0.3em] text-text-muted md:mb-6">
          <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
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
          className="group relative block mx-auto h-[420px] w-full max-w-[440px] select-none rounded-[24px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050505] touch-manipulation sm:h-[432px]"
          style={{ perspective: "1200px" }}
        >
          {/* Folder tab */}
          <div className="absolute left-0 top-[52px] z-[5] h-[42px] w-[134px] overflow-hidden rounded-t-[14px] border border-b-0 border-white/10 bg-[#0c0c0e]">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
            <span className="absolute bottom-[9px] left-4 font-jetbrains text-[9px] uppercase tracking-[0.26em] text-text-muted">
              Archive_01
            </span>
          </div>

          {/* Folder back panel */}
          <motion.div
            aria-hidden="true"
            animate={isActive ? { y: -3 } : { y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="absolute inset-x-0 bottom-0 top-[88px] overflow-hidden rounded-[22px] border border-white/10 bg-[linear-gradient(160deg,#131315_0%,#0c0c0e_55%,#08080a_100%)] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.9)]"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <div className="absolute left-6 top-6 h-[1px] w-10 bg-white/10" />
            <div className="absolute left-6 top-6 h-2.5 w-[1px] bg-white/10" />
          </motion.div>

          {/* Minimal paperclip detail */}
          <svg
            viewBox="0 0 24 28"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute right-[52px] top-[46px] z-[6] h-9 w-8 text-white/25"
          >
            <path
              d="M16.5 8.5v11a4.5 4.5 0 0 1-9 0v-10a6 6 0 0 1 12 0v12a8 8 0 0 1-16 0v-10"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>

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
                className={`absolute bottom-[116px] w-[36.5%] origin-bottom will-change-transform ${
                  hasPhoto ? "cursor-pointer" : "pointer-events-none"
                }`}
              >
                {hasPhoto ? (
                  <div
                    className={`aspect-[4/5] rounded-[11px] border bg-[#151517] p-[5px] shadow-[0_20px_38px_-14px_rgba(0,0,0,0.9)] transition-colors duration-300 ${
                      isHovered ? "border-accent/55" : "border-white/10"
                    }`}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[7px] bg-[#0b0b0d]">
                      <ProgressiveImage
                        src={photo.cardUrl || photo.thumbUrl}
                        blurSrc={photo.blurUrl}
                        alt={photo.category || "Archive photo"}
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="pointer-events-none absolute left-1.5 top-1.5 z-10 max-w-[80%] truncate rounded-[5px] border border-white/10 bg-black/70 px-1.5 py-0.5 font-jetbrains text-[7px] uppercase leading-none tracking-[0.14em] text-white/85 sm:text-[8px]">
                        {String(i + 1).padStart(2, "0")} // {photo.category || "archive"}
                      </span>
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                    </div>
                  </div>
                ) : (
                  <div
                    className={`aspect-[4/5] rounded-[11px] border border-white/10 bg-[#101012] p-[5px] shadow-[0_20px_38px_-14px_rgba(0,0,0,0.9)] ${
                      status === "loading" ? "animate-pulse" : ""
                    }`}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[7px] border border-white/[0.04] bg-[linear-gradient(150deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.01)_45%,transparent_100%)]">
                      <span className="absolute left-1.5 top-1.5 font-jetbrains text-[7px] uppercase leading-none tracking-[0.14em] text-white/25 sm:text-[8px]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}

          {/* Front pocket */}
          <motion.div
            animate={isActive ? { y: 5, rotateX: 2.5 } : { y: 0, rotateX: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
            style={{
              transformPerspective: 900,
              transformOrigin: "50% 0%",
              zIndex: 50,
            }}
            className="absolute inset-x-0 bottom-0 flex h-[196px] flex-col items-center justify-center gap-3 overflow-hidden rounded-[22px] border border-white/10 bg-[linear-gradient(180deg,#161618_0%,#111113_42%,#0c0c0e_100%)] px-5 text-center shadow-[0_-14px_30px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.10),inset_0_24px_28px_-22px_rgba(0,0,0,0.9)]"
          >
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <div className="pointer-events-none absolute -top-16 left-1/2 h-28 w-56 -translate-x-1/2 rounded-full bg-accent/[0.07] blur-2xl" />

            <p className="relative font-jetbrains text-[11px] uppercase tracking-[0.24em] text-white/90">
              Photo Archive <span className="text-accent">•</span> Collection_01
            </p>

            <p className="relative font-body text-[10.5px] tracking-wide text-text-secondary">
              {subtitle}
            </p>

            <span
              className={`relative mt-1 inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 font-nav text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition-all duration-300 ${
                isActive
                  ? "shadow-[0_10px_32px_rgba(166,78,36,0.55)]"
                  : "shadow-[0_8px_22px_rgba(166,78,36,0.32)]"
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

            <p className="relative font-body text-[9px] tracking-[0.06em] text-text-muted/85">
              Opens full gallery • Served live via Cloudinary
            </p>
          </motion.div>
        </a>
      </div>
    </MotionConfig>
  );
}
