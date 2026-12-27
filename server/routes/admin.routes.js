import express from "express";
import crypto from "node:crypto";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Message from "../models/Message.js";
import AnalyticsEvent from "../models/AnalyticsEvent.js";
import LoginAttempt from "../models/LoginAttempt.js";
import {
  clearSessionCookie,
  requireAdmin,
  safeEqualString,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "../utils/auth.js";
import { getClientIp } from "../utils/privacy.js";

const router = express.Router();

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const SECTIONS = ["hero", "about", "projects", "skills", "journey", "contact", "archive"];

// ─── Rate limiting (MongoDB-backed + in-memory fallback) ─────────────────────

const memoryAttempts = new Map();

function attemptKey(ip, email) {
  return crypto
    .createHash("sha256")
    .update(`${ip || ""}|${(email || "").trim().toLowerCase()}`)
    .digest("hex");
}

function memoryLockedUntil(key) {
  const rec = memoryAttempts.get(key);
  if (!rec) return null;
  const now = Date.now();
  if (rec.expiresAt <= now) {
    memoryAttempts.delete(key);
    return null;
  }
  return rec.lockedUntil && rec.lockedUntil > now ? rec.lockedUntil : null;
}

function memoryRecordFailure(key) {
  const now = Date.now();
  let rec = memoryAttempts.get(key);
  if (!rec || rec.expiresAt <= now) {
    rec = { count: 0, lockedUntil: null, expiresAt: now + WINDOW_MS };
  }
  rec.count += 1;
  if (rec.count >= MAX_FAILURES) rec.lockedUntil = rec.expiresAt;
  memoryAttempts.set(key, rec);
}

async function dbLockedUntil(key) {
  if (!process.env.MONGODB_URI) return null;
  try {
    await connectDB();
    const doc = await LoginAttempt.findOne({ key }).lean();
    if (doc?.lockedUntil && doc.lockedUntil.getTime() > Date.now()) {
      return doc.lockedUntil.getTime();
    }
    return null;
  } catch {
    return null;
  }
}

async function dbRecordFailure(key) {
  if (!process.env.MONGODB_URI) return;
  try {
    await connectDB();
    const now = new Date();
    const doc = await LoginAttempt.findOne({ key });
    if (!doc || doc.expiresAt <= now) {
      const expiresAt = new Date(now.getTime() + WINDOW_MS);
      await LoginAttempt.findOneAndUpdate(
        { key },
        { $set: { count: 1, lockedUntil: null, expiresAt } },
        { upsert: true, new: true }
      );
      return;
    }
    doc.count += 1;
    if (doc.count >= MAX_FAILURES) doc.lockedUntil = doc.expiresAt;
    await doc.save();
  } catch {
    // Best effort — in-memory cap still applies.
  }
}

async function resetAttempts(key) {
  memoryAttempts.delete(key);
  if (!process.env.MONGODB_URI) return;
  try {
    await connectDB();
    await LoginAttempt.deleteOne({ key });
  } catch {
    // Best effort.
  }
}

let dummyHash = null;
function getDummyHash() {
  if (!dummyHash) {
    const salt = crypto.randomBytes(16);
    const derived = crypto.scryptSync(crypto.randomBytes(18).toString("hex"), salt, 64);
    dummyHash = `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
  }
  return dummyHash;
}

// ─── Auth routes ──────────────────────────────────────────────────────────────

router.post("/login", async (req, res) => {
  if (
    !process.env.ADMIN_EMAIL ||
    !process.env.ADMIN_PASSWORD_HASH ||
    !process.env.SESSION_SECRET
  ) {
    return res.status(503).json({ error: "Admin auth is not configured." });
  }

  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const key = attemptKey(getClientIp(req), normalizedEmail);

  const lockedUntil = (await dbLockedUntil(key)) || memoryLockedUntil(key);
  if (lockedUntil) {
    const retryAfter = Math.max(1, Math.ceil((lockedUntil - Date.now()) / 1000));
    res.setHeader("Retry-After", String(retryAfter));
    return res
      .status(429)
      .json({ error: "Too many failed attempts. Please try again later." });
  }

  const emailOk = safeEqualString(
    normalizedEmail,
    (process.env.ADMIN_EMAIL || "").trim().toLowerCase()
  );
  // Always run scrypt (against the stored hash, or a dummy) so response
  // timing does not reveal whether the email matched.
  const passwordOk = verifyPassword(
    typeof password === "string" ? password : "",
    process.env.ADMIN_PASSWORD_HASH || getDummyHash()
  );

  if (!emailOk || !passwordOk) {
    memoryRecordFailure(key);
    await dbRecordFailure(key);
    return res.status(401).json({ error: "Invalid credentials." });
  }

  await resetAttempts(key);
  const token = signSessionToken({ email: normalizedEmail });
  if (!token) {
    return res.status(503).json({ error: "Admin auth is not configured." });
  }
  const payload = verifySessionToken(token);
  const maxAgeSec = payload ? payload.exp - Math.floor(Date.now() / 1000) : 24 * 3600;
  setSessionCookie(res, req, token, maxAgeSec);
  return res.status(200).json({
    authenticated: true,
    email: payload?.email || normalizedEmail,
    expiresAt: payload ? new Date(payload.exp * 1000).toISOString() : null,
  });
});

router.post("/logout", (req, res) => {
  clearSessionCookie(res, req);
  return res.status(200).json({ ok: true });
});

router.get("/me", requireAdmin, (req, res) => {
  return res.status(200).json({
    authenticated: true,
    email: req.admin.email,
    expiresAt: new Date(req.admin.exp * 1000).toISOString(),
  });
});

// ─── Messages inbox ───────────────────────────────────────────────────────────

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

router.get("/messages", requireAdmin, async (req, res) => {
  try {
    const status = ["all", "unread", "read"].includes(req.query.status)
      ? req.query.status
      : "all";
    const q = String(req.query.q || "").slice(0, 80);
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));

    const filter = {};
    if (status === "unread") filter.read = false;
    if (status === "read") filter.read = true;
    if (q) {
      const regex = { $regex: escapeRegExp(q), $options: "i" };
      filter.$or = [{ name: regex }, { email: regex }, { message: regex }];
    }

    await connectDB();
    const [total, unreadCount, items] = await Promise.all([
      Message.countDocuments(filter),
      Message.countDocuments({ read: false }),
      Message.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);
    const pages = Math.max(1, Math.ceil(total / limit));
    return res.status(200).json({ items, total, unreadCount, page, pages });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ error: "Failed to load messages." });
  }
});

router.patch("/messages/:id", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Message not found." });
    }
    if (typeof req.body?.read !== "boolean") {
      return res.status(400).json({ error: "Invalid request." });
    }
    await connectDB();
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { read: req.body.read },
      { new: true }
    ).lean();
    if (!message) {
      return res.status(404).json({ error: "Message not found." });
    }
    const unreadCount = await Message.countDocuments({ read: false });
    return res.status(200).json({ message, unreadCount });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ error: "Failed to update message." });
  }
});

router.delete("/messages/:id", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Message not found." });
    }
    await connectDB();
    const deleted = await Message.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Message not found." });
    }
    const unreadCount = await Message.countDocuments({ read: false });
    return res.status(200).json({ deleted: true, id: req.params.id, unreadCount });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ error: "Failed to delete message." });
  }
});

// ─── Analytics overview ───────────────────────────────────────────────────────

const RANGE_DAYS = { "7d": 7, "30d": 30, "90d": 90 };

function utcDayStart(date) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function distinctSessionsFacet(match) {
  return [{ $match: match }, { $group: { _id: "$sessionId" } }, { $count: "count" }];
}

function breakdownFacet(field) {
  // Count UNIQUE SESSIONS per bucket (dedupe by sessionId first), so panel
  // totals align with Unique Visitors / sessions instead of raw event rows.
  return [
    { $match: { [field]: { $nin: ["", null] } } },
    { $group: { _id: { value: `$${field}`, session: "$sessionId" } } },
    { $group: { _id: "$_id.value", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 8 },
    { $project: { _id: 0, value: "$_id", count: 1 } },
  ];
}

// A $count/$group facet resolves to a single-element array: [{ count: N }].
// (Previously this double-indexed — results[index][0] on an already-indexed
// facet array — silently returning 0 for every $count-based summary field.)
function facetCount(facetArray) {
  return facetArray?.[0]?.count || 0;
}

router.get("/analytics", requireAdmin, async (req, res) => {
  try {
    const range = RANGE_DAYS[req.query.range] ? req.query.range : "30d";
    const days = RANGE_DAYS[range];
    const end = new Date();
    const start = utcDayStart(end);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    const prevStart = new Date(start);
    prevStart.setUTCDate(prevStart.getUTCDate() - days);

    await connectDB();
    const messagesCount = await Message.countDocuments({
      createdAt: { $gte: start, $lt: end },
    });

    const inRange = { createdAt: { $gte: start, $lt: end } };
    const inPrev = { createdAt: { $gte: prevStart, $lt: start } };

    const facetResults = await AnalyticsEvent.aggregate([
      { $match: inRange },
      {
        $facet: {
          uniqueVisitors: [{ $group: { _id: "$visitorHash" } }, { $count: "count" }],
          pageviews: [{ $match: { type: "pageview" } }, { $count: "count" }],
          // Per-session MAX first (multiple session_end flushes per session
          // from tab switches must not skew averages), then average across
          // sessions with a positive duration.
          avgDuration: [
            { $match: { durationMs: { $exists: true, $ne: null } } },
            { $group: { _id: "$sessionId", maxDurationMs: { $max: "$durationMs" } } },
            { $match: { maxDurationMs: { $gt: 0 } } },
            { $group: { _id: null, avg: { $avg: "$maxDurationMs" } } },
          ],
          avgScroll: [
            { $match: { maxScrollPct: { $exists: true, $ne: null } } },
            { $group: { _id: "$sessionId", maxScrollPct: { $max: "$maxScrollPct" } } },
            { $match: { maxScrollPct: { $ne: null } } },
            { $group: { _id: null, avg: { $avg: "$maxScrollPct" } } },
          ],
          engagedSessions: distinctSessionsFacet({
            $or: [{ type: "click" }, { type: "conversion" }, { durationMs: { $gte: 10000 } }],
          }),
          trafficDaily: [
            {
              $group: {
                _id: {
                  date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                  visitor: "$visitorHash",
                },
                pageviews: { $sum: { $cond: [{ $eq: ["$type", "pageview"] }, 1, 0] } },
              },
            },
            {
              $group: {
                _id: "$_id.date",
                visitors: { $sum: 1 },
                pageviews: { $sum: "$pageviews" },
              },
            },
            { $sort: { _id: 1 } },
          ],
          funnelVisit: distinctSessionsFacet({ type: "pageview" }),
          funnelProjects: distinctSessionsFacet({
            type: "section_view",
            section: "projects",
          }),
          funnelInteraction: distinctSessionsFacet({
            type: "click",
            $or: [
              {
                target: {
                  $regex: "resume|archive|project|github|linkedin|email",
                  $options: "i",
                },
              },
              { target: { $in: ["resume_pdf", "archive_open"] } },
            ],
          }),
          funnelContact: distinctSessionsFacet({
            type: "section_view",
            section: "contact",
          }),
          sectionsGrouped: [
            { $match: { type: "section_view", section: { $in: SECTIONS } } },
            { $group: { _id: { section: "$section", session: "$sessionId" } } },
            { $group: { _id: "$_id.section", sessions: { $sum: 1 } } },
          ],
          topClicks: [
            { $match: { type: "click", target: { $nin: ["", null] } } },
            {
              $group: {
                _id: { target: "$target", label: "$label" },
                clicks: { $sum: 1 },
                sessionsSet: { $addToSet: "$sessionId" },
              },
            },
            {
              $project: {
                _id: 0,
                target: "$_id.target",
                label: "$_id.label",
                clicks: 1,
                uniqueSessions: { $size: "$sessionsSet" },
              },
            },
            { $sort: { clicks: -1 } },
            { $limit: 12 },
          ],
          referrers: breakdownFacet("referrerDomain"),
          utmSources: breakdownFacet("utmSource"),
          countries: breakdownFacet("country"),
          cities: breakdownFacet("city"),
          devices: breakdownFacet("deviceType"),
          browsers: breakdownFacet("browser"),
          os: breakdownFacet("os"),
          recentSessions: [
            { $sort: { createdAt: 1 } },
            {
              $group: {
                _id: "$sessionId",
                country: { $last: "$country" },
                city: { $last: "$city" },
                browser: { $last: "$browser" },
                os: { $last: "$os" },
                deviceType: { $last: "$deviceType" },
                durationMs: { $max: "$durationMs" },
                maxScrollPct: { $max: "$maxScrollPct" },
                hasConversion: {
                  $max: { $cond: [{ $eq: ["$type", "conversion"] }, 1, 0] },
                },
                lastActive: { $max: "$createdAt" },
                actions: { $push: "$type" },
              },
            },
            { $sort: { lastActive: -1 } },
            { $limit: 20 },
          ],
        },
      },
    ]);

    const facets = (facetResults && facetResults[0]) || {};
    const uniqueVisitors = facetCount(facets.uniqueVisitors);
    const pageviews = facetCount(facets.pageviews);
    const totalSessions = facetCount(facets.funnelVisit);

    const prevResults = await AnalyticsEvent.aggregate([
      { $match: inPrev },
      {
        $facet: {
          visitors: [{ $group: { _id: "$visitorHash" } }, { $count: "count" }],
          pageviews: [{ $match: { type: "pageview" } }, { $count: "count" }],
        },
      },
    ]);
    const prevFacets = (prevResults && prevResults[0]) || {};
    const prevVisitors = facetCount(prevFacets.visitors);
    const prevPageviews = facetCount(prevFacets.pageviews);
    const deltaPct = (cur, prev) =>
      prev > 0 ? Math.round(((cur - prev) / prev) * 1000) / 10 : null;

    // Zero-filled daily series for every day in the range.
    const dailyMap = new Map(
      (facets.trafficDaily || []).map((row) => [
        row._id,
        { visitors: row.visitors, pageviews: row.pageviews },
      ])
    );
    const trafficSeries = [];
    for (let i = 0; i < days; i += 1) {
      const d = new Date(start);
      d.setUTCDate(d.getUTCDate() + i);
      const key = dateKey(d);
      const found = dailyMap.get(key);
      trafficSeries.push({
        date: key,
        visitors: found?.visitors || 0,
        pageviews: found?.pageviews || 0,
      });
    }

    const sectionMap = new Map(
      (facets.sectionsGrouped || []).map((row) => [row._id, row.sessions])
    );
    const sections = SECTIONS.map((section) => {
      const sessions = sectionMap.get(section) || 0;
      return {
        section,
        sessions,
        pct: totalSessions > 0 ? Math.round((sessions / totalSessions) * 1000) / 10 : 0,
      };
    });

    const funnel = [
      { label: "Visit", value: totalSessions },
      { label: "Projects Viewed", value: facetCount(facets.funnelProjects) },
      { label: "Key Interaction", value: facetCount(facets.funnelInteraction) },
      { label: "Contact Reached", value: facetCount(facets.funnelContact) },
      { label: "Message Submitted", value: messagesCount },
    ];

    const recentSessions = (facets.recentSessions || []).map((s) => ({
      sessionTag: String(s._id || "").slice(0, 6),
      country: s.country || "Unknown",
      city: s.city || "Unknown",
      browser: s.browser || "Other",
      os: s.os || "Unknown",
      deviceType: s.deviceType || "desktop",
      durationSec:
        s.durationMs != null ? Math.round((s.durationMs / 1000) * 10) / 10 : 0,
      maxScrollPct: s.maxScrollPct != null ? Math.round(s.maxScrollPct) : 0,
      actions: [...new Set(s.actions || [])],
      submittedForm: s.hasConversion === 1,
      lastActive: s.lastActive,
    }));

    const avgDurationMs = facets.avgDuration?.[0]?.avg || 0;
    const avgScrollValue = facets.avgScroll?.[0]?.avg || 0;

    return res.status(200).json({
      range,
      generatedAt: new Date().toISOString(),
      summary: {
        uniqueVisitors,
        pageviews,
        avgDurationSec: Math.round((avgDurationMs / 1000) * 10) / 10,
        avgScrollPct: Math.round(avgScrollValue * 10) / 10,
        engagedSessions: facetCount(facets.engagedSessions),
        messagesCount,
        conversionRate:
          uniqueVisitors > 0
            ? Math.round((messagesCount / uniqueVisitors) * 10000) / 100
            : 0,
        deltas: {
          visitors: deltaPct(uniqueVisitors, prevVisitors),
          pageviews: deltaPct(pageviews, prevPageviews),
        },
      },
      trafficSeries,
      funnel,
      sections,
      topClicks: facets.topClicks || [],
      referrers: facets.referrers || [],
      utmSources: facets.utmSources || [],
      countries: facets.countries || [],
      cities: facets.cities || [],
      devices: facets.devices || [],
      browsers: facets.browsers || [],
      os: facets.os || [],
      recentSessions,
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ error: "Failed to load analytics." });
  }
});

export default router;
