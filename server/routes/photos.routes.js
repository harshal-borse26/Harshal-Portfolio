import express from "express";
import { getCloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";

const router = express.Router();

const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=600";

let cache = { photos: null, expiresAt: 0 };
let inFlight = null;

function mapPhoto(cloudinary, img) {
  const url = (transformation) =>
    cloudinary.url(img.public_id, { secure: true, transformation: [transformation] });

  return {
    id: img.public_id,
    title: img.context?.caption || img.display_name || img.filename,
    category: img.tags?.[0] || "archive",
    width: img.width,
    height: img.height,
    blurUrl: url({
      width: 32,
      crop: "limit",
      effect: "blur:800",
      quality: "auto:low",
      fetch_format: "auto",
    }),
    cardUrl: url({
      width: 480,
      height: 600,
      crop: "fill",
      gravity: "auto",
      quality: "auto",
      fetch_format: "auto",
      dpr: "auto",
    }),
    thumbUrl: url({
      width: 720,
      crop: "limit",
      quality: "auto",
      fetch_format: "auto",
      dpr: "auto",
    }),
    fullUrl: url({
      width: 1800,
      crop: "limit",
      quality: "auto:good",
      fetch_format: "auto",
      dpr: "auto",
    }),
  };
}

async function fetchArchivePhotos() {
  const cloudinary = getCloudinary();

  const search = (expression) =>
    cloudinary.search
      .expression(expression)
      .with_field("tags")
      .with_field("context")
      .sort_by("created_at", "desc")
      .max_results(60)
      .execute();

  let resources;
  try {
    const result = await search(
      'asset_folder="portfolio-archive" AND resource_type:image'
    );
    resources = result.resources || [];
  } catch {
    resources = [];
  }

  if (resources.length === 0) {
    const result = await search(
      'folder="portfolio-archive" AND resource_type:image'
    );
    resources = result.resources || [];
  }

  return resources.map((img) => mapPhoto(cloudinary, img));
}

router.get("/", async (req, res) => {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({ error: "Cloudinary is not configured" });
  }

  if (cache.photos && Date.now() < cache.expiresAt) {
    res.setHeader("Cache-Control", CACHE_CONTROL);
    return res
      .status(200)
      .json({ count: cache.photos.length, photos: cache.photos });
  }

  try {
    if (!inFlight) {
      inFlight = fetchArchivePhotos().finally(() => {
        inFlight = null;
      });
    }

    const photos = await inFlight;
    cache = { photos, expiresAt: Date.now() + CACHE_TTL_MS };

    res.setHeader("Cache-Control", CACHE_CONTROL);
    return res.status(200).json({ count: photos.length, photos });
  } catch (err) {
    console.error(err.message);

    // Serve last-known-good data when Cloudinary is temporarily unavailable.
    if (cache.photos) {
      res.setHeader("Cache-Control", CACHE_CONTROL);
      return res
        .status(200)
        .json({ count: cache.photos.length, photos: cache.photos });
    }

    return res.status(500).json({ error: "Failed to load archive photos" });
  }
});

export default router;
