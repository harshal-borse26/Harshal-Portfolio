const CACHE_KEY = "portfolio:photos:v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

let memory = null;
let inFlight = null;
const preloadedImages = new Set();

function readSession() {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.photos)) return null;
    if (!parsed.expiresAt || Date.now() > parsed.expiresAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeSession(entry) {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Storage unavailable or quota exceeded — memory cache still works.
  }
}

/**
 * Promise-deduplicated photo archive fetch with in-memory + sessionStorage cache.
 * Safe to call from multiple components simultaneously (single network request).
 */
export function getPhotos() {
  if (memory && Date.now() < memory.expiresAt) {
    return Promise.resolve(memory.photos);
  }

  const session = readSession();
  if (session) {
    memory = { photos: session.photos, expiresAt: session.expiresAt };
    return Promise.resolve(session.photos);
  }

  if (inFlight) return inFlight;

  inFlight = fetch("/api/photos")
    .then((res) => {
      if (!res.ok) throw new Error("Failed to load archive photos");
      return res.json();
    })
    .then((data) => {
      const photos = Array.isArray(data.photos) ? data.photos : [];
      memory = { photos, expiresAt: Date.now() + CACHE_TTL_MS };
      writeSession(memory);
      return photos;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

/** Warm the browser HTTP/image cache for an image URL exactly once. */
export function preloadImage(url) {
  if (!url || typeof Image === "undefined" || preloadedImages.has(url)) return;
  preloadedImages.add(url);
  const img = new Image();
  img.decoding = "async";
  img.onerror = () => preloadedImages.delete(url);
  img.src = url;
}

export function preloadImages(urls = []) {
  urls.forEach(preloadImage);
}
