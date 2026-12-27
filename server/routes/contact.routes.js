import express from "express";
import { connectDB } from "../config/db.js";
import Message from "../models/Message.js";
import { recordConversionEvent } from "./analytics.routes.js";

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/", async (req, res) => {
  const { name, email, message, website } = req.body || {};

  if (website) {
    return res.status(200).json({ ok: true });
  }

  const valid =
    typeof name === "string" &&
    name.trim().length >= 2 &&
    name.trim().length <= 100 &&
    typeof email === "string" &&
    email.trim().length <= 150 &&
    EMAIL_RE.test(email.trim()) &&
    typeof message === "string" &&
    message.trim().length >= 5 &&
    message.trim().length <= 2000;

  if (!valid) {
    return res
      .status(400)
      .json({ error: "Please provide a valid name, email, and message." });
  }

  if (!process.env.MONGODB_URI) {
    return res.status(503).json({ error: "Database is not configured" });
  }

  try {
    await connectDB();
    const doc = await Message.create({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });
    // Privacy-safe conversion event — silent internally, never affects the response.
    await recordConversionEvent(req);
    return res.status(201).json({ ok: true, id: doc._id });
  } catch (err) {
    console.error(err.message);
    return res.status(503).json({
      error:
        "Unable to save message right now. Please email borseh47@gmail.com directly.",
    });
  }
});

export default router;
