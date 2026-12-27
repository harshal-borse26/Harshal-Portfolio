import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, MotionConfig } from "framer-motion";
import { FiArrowLeft, FiArrowUpRight, FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import ConstellationField from "../components/ui/ConstellationField";
import ProgressiveImage from "../components/ui/ProgressiveImage";
import { getPhotos, preloadImage } from "../lib/photosCache";
import { navigate } from "../lib/router";

const FALLBACK_MESSAGE = "Gallery archive is currently unavailable.";

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
};

/** Smart non-orphan grid: 1 → centered showcase, 2/4 → balanced 2 cols, else 3 cols. */
function gridClassForCount(length) {
  if (length === 1) return "grid grid-cols-1 max-w-3xl mx-auto gap-6";
  if (length === 2 || length === 4) return "grid grid-cols-1 md:grid-cols-2 gap-6";
  return "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6";
}

export default function ArchivePage() {
  const [photos, setPhotos] = useState([]);
  const [status, setStatus] = useState("loading");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [loadedFullSrc, setLoadedFullSrc] = useState(null);
  const touchStartX = useRef(null);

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

  const categories = useMemo(() => {
    const unique = [
      ...new Set(photos.map((photo) => (photo.category || "archive").toLowerCase())),
    ].sort((a, b) => a.localeCompare(b));
    return ["all", ...unique];
  }, [photos]);

  const categoryCounts = useMemo(() => {
    const counts = { all: photos.length };
    photos.forEach((photo) => {
      const key = (photo.category || "archive").toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [photos]);

  const filteredPhotos = useMemo(
    () =>
      activeCategory === "all"
        ? photos
        : photos.filter(
            (photo) => (photo.category || "archive").toLowerCase() === activeCategory
          ),
    [photos, activeCategory]
  );

  const gridClassName = gridClassForCount(filteredPhotos.length);

  const isOpen = selectedIndex !== null;

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  const showPrevious = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null || filteredPhotos.length === 0
        ? prev
        : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  }, [filteredPhotos.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null || filteredPhotos.length === 0
        ? prev
        : (prev + 1) % filteredPhotos.length
    );
  }, [filteredPhotos.length]);

  // Lock body scroll only while the lightbox is open.
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Keyboard navigation while the lightbox is open.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrevious();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeLightbox, showNext, showPrevious]);

  // Silently warm the browser cache for adjacent full-size images.
  useEffect(() => {
    if (selectedIndex === null || filteredPhotos.length < 2) return;
    const next = filteredPhotos[(selectedIndex + 1) % filteredPhotos.length];
    const prev =
      filteredPhotos[(selectedIndex - 1 + filteredPhotos.length) % filteredPhotos.length];
    preloadImage(next?.fullUrl);
    preloadImage(prev?.fullUrl);
  }, [selectedIndex, filteredPhotos]);

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setSelectedIndex(null);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 50) return;
    if (delta < 0) showNext();
    else showPrevious();
  };

  const activePhoto = isOpen ? filteredPhotos[selectedIndex] : null;
  const activeCategoryLabel = (activePhoto?.category || "archive").toUpperCase();
  const totalLabel = String(photos.length).padStart(2, "0");
  const countLabel = String(filteredPhotos.length).padStart(2, "0");

  const pillClassName = (category) =>
    `px-4 py-2 rounded-full border font-jetbrains text-[11px] font-medium uppercase tracking-[0.16em] transition-all duration-300 touch-manipulation ${
      category === activeCategory
        ? "bg-accent border-accent text-white shadow-[0_6px_20px_rgba(166,78,36,0.35)]"
        : "bg-bg-card/60 backdrop-blur-md border-border-primary/60 text-text-secondary hover:border-accent/40 hover:text-white"
    }`;

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen bg-[#050505] text-text-primary overflow-x-clip">
        <ConstellationField />

        <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 lg:px-12 pt-28 md:pt-32 pb-20 md:pb-24">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-4 mb-10 md:mb-12">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group inline-flex h-9 items-center gap-2 rounded-full border border-border-primary/70 bg-bg-card/50 px-4 font-jetbrains text-[10px] uppercase tracking-[0.22em] text-text-secondary transition-colors duration-300 hover:border-accent/50 hover:text-white touch-manipulation"
            >
              <FiArrowLeft
                size={14}
                className="transition-transform duration-300 group-hover:-translate-x-0.5"
              />
              Back to Portfolio
            </button>

            <span className="font-jetbrains text-[10px] uppercase tracking-[0.28em] text-text-muted">
              {countLabel} / {totalLabel} Frames · Cloudinary CDN
            </span>
          </div>

          {/* Header */}
          <header className="mb-10 md:mb-12">
            <p className="font-nav text-[10px] md:text-xs uppercase tracking-[0.35em] text-text-muted mb-3 md:mb-4">
              Archive
            </p>
            <h1 className="font-heading text-[clamp(2.5rem,10vw,4.5rem)] font-bold leading-none text-text-primary">
              Photo <span className="text-accent">Archive</span>
            </h1>
            <div className="mt-5 h-0.5 w-16 bg-accent" />
            <p className="mt-6 max-w-xl font-body text-[15px] md:text-[17px] leading-relaxed text-text-secondary">
              Moments, frames, and fragments — a quiet archive of photographs.
            </p>
          </header>

          {status === "loading" ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
              aria-label="Loading archive"
              aria-busy="true"
            >
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] animate-pulse rounded-2xl border border-border-primary/60 bg-bg-card/60 backdrop-blur-md"
                />
              ))}
            </div>
          ) : status === "error" || photos.length === 0 ? (
            <div className="rounded-2xl border border-border-primary/60 bg-bg-card/60 p-8 md:p-10 text-center backdrop-blur-md">
              <p className="font-body text-[15px] md:text-base text-text-secondary">
                {FALLBACK_MESSAGE}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-8 flex flex-wrap gap-2 md:mb-10 md:gap-3">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={category === activeCategory}
                    onClick={() => handleCategoryChange(category)}
                    className={pillClassName(category)}
                  >
                    {category} [{String(categoryCounts[category] || 0).padStart(2, "0")}]
                  </button>
                ))}
              </div>

              {filteredPhotos.length === 0 ? (
                <div className="rounded-2xl border border-border-primary/60 bg-bg-card/60 p-8 md:p-10 text-center backdrop-blur-md">
                  <p className="font-body text-[15px] md:text-base text-text-secondary">
                    {FALLBACK_MESSAGE}
                  </p>
                </div>
              ) : (
                <motion.div
                  key={activeCategory}
                  variants={gridVariants}
                  initial="hidden"
                  animate="visible"
                  className={gridClassName}
                >
                  {filteredPhotos.map((photo, index) => {
                    const label = (photo.category || "archive").toUpperCase();
                    const frameNo = String(index + 1).padStart(2, "0");
                    return (
                      <motion.article
                        key={photo.id || index}
                        variants={itemVariants}
                        style={{
                          contentVisibility: "auto",
                          containIntrinsicSize: "auto 340px",
                        }}
                        className="group relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0c] transition-colors duration-300 hover:border-accent/40"
                      >
                        <motion.button
                          type="button"
                          onClick={() => setSelectedIndex(index)}
                          aria-label={`View photo in ${label.toLowerCase()}`}
                          className="block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent touch-manipulation"
                        >
                          <ProgressiveImage
                            src={photo.thumbUrl}
                            blurSrc={photo.blurUrl}
                            alt={`${label} archive photograph`}
                            priority={index < 3}
                            sizes={
                              filteredPhotos.length === 1
                                ? "(min-width: 768px) 768px, 100vw"
                                : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            }
                            className="aspect-[4/3] w-full"
                            imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />

                          {/* Technical bottom strip */}
                          <span className="flex items-center justify-between gap-3 border-t border-white/[0.06] bg-[#0a0a0c] px-4 py-3">
                            <span className="font-jetbrains text-[10px] font-medium uppercase tracking-[0.22em] text-text-secondary">
                              {frameNo} <span className="text-accent">//</span> {label}
                            </span>
                            <span className="flex items-center gap-2 font-jetbrains text-[10px] tracking-[0.14em] text-text-muted">
                              {photo.width && photo.height ? (
                                <span className="tabular-nums">
                                  {photo.width} × {photo.height}
                                </span>
                              ) : null}
                              <FiArrowUpRight
                                size={13}
                                className="text-text-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                              />
                            </span>
                          </span>
                        </motion.button>
                      </motion.article>
                    );
                  })}
                </motion.div>
              )}
            </>
          )}
        </div>

        {/* Portal lightbox — always above the fixed Navbar */}
        {activePhoto &&
          createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-6 sm:p-10"
              onClick={closeLightbox}
              role="dialog"
              aria-modal="true"
              aria-label="Photo lightbox"
            >
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close"
                className="fixed top-5 right-5 z-[110] flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white shadow-lg shadow-black/40 backdrop-blur-sm transition-colors hover:border-accent/60 hover:text-accent touch-manipulation"
              >
                <FiX size={22} />
              </button>

              <div
                className="fixed left-5 top-5 z-[110] rounded-full border border-white/15 bg-black/70 px-3.5 py-2 font-jetbrains text-[10px] uppercase tracking-[0.22em] text-text-secondary backdrop-blur-sm"
                aria-live="polite"
              >
                Frame {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                {String(filteredPhotos.length).padStart(2, "0")}
                <span className="text-accent"> · </span>
                {activeCategoryLabel}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrevious();
                }}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 z-[105] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-bg-card/70 text-white backdrop-blur-sm transition-colors hover:border-accent/60 hover:text-accent touch-manipulation md:left-6"
              >
                <FiChevronLeft size={22} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 z-[105] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-bg-card/70 text-white backdrop-blur-sm transition-colors hover:border-accent/60 hover:text-accent touch-manipulation md:right-6"
              >
                <FiChevronRight size={22} />
              </button>

              <div
                className="flex max-w-[90vw] flex-col items-center gap-5"
                onClick={(e) => e.stopPropagation()}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {/* Thumb renders instantly; full-res cross-fades in above it */}
                <div className="relative flex items-center justify-center">
                  <img
                    src={activePhoto.thumbUrl}
                    alt=""
                    aria-hidden="true"
                    className="max-h-[72vh] max-w-[90vw] w-auto rounded-2xl border border-border-primary/60 object-contain"
                  />
                  <img
                    key={activePhoto.fullUrl}
                    src={activePhoto.fullUrl}
                    alt={`${activeCategoryLabel} archive photograph`}
                    onLoad={() => setLoadedFullSrc(activePhoto.fullUrl)}
                    className={`absolute inset-0 h-full w-full max-h-[72vh] max-w-[90vw] rounded-2xl object-contain transition-opacity duration-500 ease-out ${
                      loadedFullSrc === activePhoto.fullUrl ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-accent/30 bg-bg-card/60 px-3 py-1 font-jetbrains text-[10px] font-medium uppercase tracking-widest text-accent backdrop-blur-sm">
                    {activeCategoryLabel}
                  </span>
                  <span className="font-jetbrains text-[10px] uppercase tracking-[0.25em] text-text-muted">
                    {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                    {String(filteredPhotos.length).padStart(2, "0")}
                  </span>
                </div>

                {/* Filmstrip thumbnail bar */}
                {filteredPhotos.length > 1 && (
                  <div
                    className="flex max-w-[90vw] gap-2 overflow-x-auto px-1 py-1"
                    role="tablist"
                    aria-label="Archive filmstrip"
                  >
                    {filteredPhotos.map((photo, i) => {
                      const isActiveThumb = i === selectedIndex;
                      return (
                        <button
                          key={photo.id || i}
                          type="button"
                          role="tab"
                          aria-selected={isActiveThumb}
                          aria-label={`View frame ${i + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedIndex(i);
                          }}
                          className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border transition-all duration-300 touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                            isActiveThumb
                              ? "border-accent opacity-100 ring-2 ring-accent/70 ring-offset-2 ring-offset-black"
                              : "border-white/10 opacity-55 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={photo.thumbUrl}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>,
            document.body
          )}
      </main>
    </MotionConfig>
  );
}
