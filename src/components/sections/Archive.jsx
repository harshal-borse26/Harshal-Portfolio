import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import ScrollReveal from "../ui/ScrollReveal";

const FALLBACK_MESSAGE = "Gallery archive is currently unavailable.";

export default function Archive() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPhotos() {
      try {
        const res = await fetch("/api/photos", { signal: controller.signal });
        if (!res.ok) throw new Error("Failed to load photos");
        const data = await res.json();
        setPhotos(Array.isArray(data.photos) ? data.photos : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setFailed(true);
          setPhotos([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadPhotos();
    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const unique = [...new Set(photos.map((photo) => photo.category || "archive"))];
    return ["all", ...unique];
  }, [photos]);

  const filteredPhotos = useMemo(
    () =>
      activeCategory === "all"
        ? photos
        : photos.filter((photo) => (photo.category || "archive") === activeCategory),
    [photos, activeCategory]
  );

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

  useEffect(() => {
    if (selectedIndex === null) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrevious();
      if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, closeLightbox, showNext, showPrevious]);

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setSelectedIndex(null);
  };

  const selectedPhoto =
    selectedIndex !== null ? filteredPhotos[selectedIndex] : null;

  const pillClassName = (category) =>
    `px-4 py-2 rounded-full border text-xs font-nav font-medium uppercase tracking-wider transition-all duration-300 touch-manipulation ${
      category === activeCategory
        ? "bg-accent border-accent text-white hover:bg-accent-hover"
        : "bg-bg-card/60 border-border-primary/60 text-text-secondary hover:border-accent/40 hover:text-white"
    }`;

  return (
    <section id="archive" className="relative py-24 md:py-32 lg:py-36 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 md:px-10 lg:px-12">
        <ScrollReveal>
          <div className="mb-12 md:mb-16 text-center md:text-left">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.35em] text-text-muted font-nav mb-3 md:mb-4">
              Archive
            </p>
            <h2 className="text-[clamp(2.5rem,10vw,4.5rem)] font-heading font-bold text-text-primary leading-none">
              Photo <span className="text-accent">Archive</span>
            </h2>
            <div className="mt-5 w-16 h-0.5 bg-accent mx-auto md:mx-0" />
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <p className="text-[15px] md:text-[17px] text-text-secondary font-body max-w-xl mx-auto md:mx-0 mb-10 md:mb-12 leading-relaxed text-center md:text-left">
            Moments, frames, and fragments — a quiet archive of photographs.
          </p>
        </ScrollReveal>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8" aria-label="Loading photos">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/3] animate-pulse bg-bg-card/60 backdrop-blur-md border border-border-primary/60 rounded-2xl"
              />
            ))}
          </div>
        ) : failed || photos.length === 0 ? (
          <div className="bg-bg-card/60 backdrop-blur-md border border-border-primary/60 rounded-2xl p-8 md:p-10 text-center">
            <p className="font-body text-[15px] md:text-base text-text-secondary">
              {FALLBACK_MESSAGE}
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2 md:gap-3 mb-8 md:mb-10">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={pillClassName(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            {filteredPhotos.length === 0 ? (
              <div className="bg-bg-card/60 backdrop-blur-md border border-border-primary/60 rounded-2xl p-8 md:p-10 text-center">
                <p className="font-body text-[15px] md:text-base text-text-secondary">
                  {FALLBACK_MESSAGE}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {filteredPhotos.map((photo, index) => (
                  <button
                    key={photo.id || index}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className="group relative overflow-hidden bg-bg-card/60 backdrop-blur-md border border-border-primary/60 rounded-2xl transition-all duration-300 hover:border-accent/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent touch-manipulation"
                    aria-label={`View photo in ${photo.category || "archive"}`}
                  >
                    <img
                      src={photo.thumbUrl}
                      alt={photo.category || "Archive photo"}
                      loading="lazy"
                      decoding="async"
                      className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-[10px] font-nav font-medium uppercase tracking-widest text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {photo.category || "archive"}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {selectedPhoto &&
        createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-6 sm:p-10"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close"
            className="fixed top-5 right-5 z-[110] w-11 h-11 flex items-center justify-center rounded-full border border-white/25 bg-black/70 backdrop-blur-sm shadow-lg shadow-black/40 text-white hover:border-accent/60 hover:text-accent transition-colors touch-manipulation"
          >
            <FiX size={22} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showPrevious();
            }}
            aria-label="Previous photo"
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 flex items-center justify-center rounded-full border border-border-primary bg-bg-card/60 text-white hover:border-accent/60 hover:text-accent transition-colors touch-manipulation"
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
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 flex items-center justify-center rounded-full border border-border-primary bg-bg-card/60 text-white hover:border-accent/60 hover:text-accent transition-colors touch-manipulation"
          >
            <FiChevronRight size={22} />
          </button>

          <div
            className="flex flex-col items-center gap-4 max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedPhoto.fullUrl}
              alt={selectedPhoto.category || "Archive photo"}
              className="max-h-[80vh] max-w-[90vw] w-auto object-contain rounded-2xl border border-border-primary/60"
            />
            <span className="px-3 py-1 rounded-full bg-bg-card/60 backdrop-blur-sm border border-accent/30 text-[10px] font-nav font-medium uppercase tracking-widest text-accent">
              {selectedPhoto.category || "archive"}
            </span>
          </div>
        </div>,
        document.body
        )}
    </section>
  );
}
