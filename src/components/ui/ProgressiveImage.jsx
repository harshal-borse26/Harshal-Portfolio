import { useRef, useState } from "react";

/**
 * Zero-CLS progressive image:
 * - Renders a tiny blurred LQIP underneath immediately.
 * - Cross-fades the crisp image in on load (or instantly if already cached).
 * - Falls back to a quiet dark tile if the crisp image fails.
 */
export default function ProgressiveImage({
  src,
  blurSrc,
  alt = "",
  className = "",
  imgClassName = "",
  priority = false,
  sizes,
  onLoad,
}) {
  const imgRef = useRef(null);
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);

  const loaded = loadedSrc === src;
  const failed = failedSrc === src;

  // Detect already-cached images (bfcache / instant repeats) during ref attach.
  const setImgRef = (node) => {
    imgRef.current = node;
    if (node && node.complete && node.naturalWidth > 0 && !loaded && !failed) {
      setLoadedSrc(src);
    }
  };

  const handleLoad = () => {
    setLoadedSrc(src);
    onLoad?.();
  };

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!failed && blurSrc && (
        <img
          src={blurSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          className={`pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-lg transition-opacity duration-500 ${
            loaded ? "opacity-0" : "opacity-100"
          }`}
        />
      )}

      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0c0c0e]">
          <span className="font-jetbrains text-[9px] uppercase tracking-[0.3em] text-text-muted/70">
            Unavailable
          </span>
        </div>
      ) : (
        <img
          key={src}
          ref={setImgRef}
          src={src}
          alt={alt}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={handleLoad}
          onError={() => setFailedSrc(src)}
          className={`relative h-full w-full object-cover transition-opacity duration-500 ease-out ${
            loaded ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
        />
      )}
    </div>
  );
}
