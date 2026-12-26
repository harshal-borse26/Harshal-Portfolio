import express from "express";
import { getCloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";

const router = express.Router();

router.get("/", async (req, res) => {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({ error: "Cloudinary is not configured" });
  }

  try {
    const cloudinary = getCloudinary();

    const search = (expression) =>
      cloudinary.search
        .expression(expression)
        .with_field("tags")
        .with_field("context")
        .sort_by("created_at", "desc")
        .max_results(60)
        .execute();

    let resources = [];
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

    const photos = resources.map((img) => ({
      id: img.public_id,
      title: img.context?.caption || img.display_name || img.filename,
      category: img.tags?.[0] || "archive",
      width: img.width,
      height: img.height,
      thumbUrl: cloudinary.url(img.public_id, {
        secure: true,
        transformation: [
          { width: 600, crop: "limit", fetch_format: "auto", quality: "auto" },
        ],
      }),
      fullUrl: cloudinary.url(img.public_id, {
        secure: true,
        transformation: [
          { width: 1800, crop: "limit", fetch_format: "auto", quality: "auto" },
        ],
      }),
    }));

    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json({ count: photos.length, photos });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ error: "Failed to load archive photos" });
  }
});

export default router;
