import express from "express";
import crypto from "node:crypto";
import { connectDB } from "../config/db.js";
import AnalyticsEvent from "../models/AnalyticsEvent.js";
import { getAdminSessionFromRequest } from "../utils/auth.js";
import {
  extractExternalReferrerDomain,
  getClientIp,
  getRequestHost,
  getVercelGeo,
  hashVisitor,
  isBotUserAgent,
  parseUserAgent,
} from "../utils/privacy.js";

const router = express.Router();

const EVENT_TYPES = new Set(["pageview", "section_view", "click", "conversion", "session_end"]);
const SECTIONS = new Set(["hero", "about", "projects", "skills", "journey", "contact", "archive"]);
const SESSION_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;
const MAX_BODY_CHARS = 16 * 1024;

router.use(express.text({ type: "text/plain", limit: "16kb" }));

function isLocalHost(host) {
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function isHostAllowed(host) {
  const raw = process.env.ANALYTICS_ALLOWED_HOSTS || "";
  const allowed = raw.split(",").map((h) => h.trim().toLowerCase()).filter(Boolean);
  if (allowed.length === 0) return true;
  return allowed.includes(host);
}

/** Shared privacy gate: true when this request must not be recorded. */
export function shouldSkipAnalytics(req) {
  try {
    if (getAdminSessionFromRequest(req)) return true;
    const ua = req.headers["user-agent"] || "";
    if (isBotUserAgent(ua)) return true;
    const host = getRequestHost(req);
    if (isLocalHost(host) && process.env.ALLOW_DEV_ANALYTICS !== "true") return true;
    if (!isHostAllowed(host)) return true;
    return false;
  } catch {
    return true;
  }
}

function clampNumber(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return undefined;
  return Math.min(max, Math.max(min, n));
}

function cleanString(value, maxLength) {
  if (typeof value !== "string") return undefined;
  // eslint-disable-next-line no-control-regex -- stripping control chars is the point
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, maxLength);
}

function sanitizePath(value) {
  if (typeof value !== "string") return undefined;
  const path = value.split("?")[0].split("#")[0].trim();
  if (!path || !path.startsWith("/")) return undefined;
  if (path.startsWith("/admin")) return null; // signals: drop event
  return path.slice(0, 120);
}

function sanitizeTarget(value) {
  if (typeof value !== "string") return undefined;
  // eslint-disable-next-line no-control-regex -- stripping control chars is the point
  let target = value.trim().replace(/[\u0000-\u001f\u007f]/g, "");
  if (!target) return undefined;

  // Internal paths: keep pathname only (strip query/tokens).
  if (target.startsWith("/")) {
    target = target.split("?")[0].split("#")[0];
    if (target.startsWith("/admin")) return undefined;
    return target.slice(0, 160);
  }

  // URLs: keep hostname only — never query strings, credentials, or emails.
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(target) || target.includes("://")) {
    try {
      return new URL(target).hostname.slice(0, 160);
    } catch {
      return undefined;
    }
  }

  // Bare hostnames / domains.
  if (/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(target) && !target.includes("@")) {
    return target.split(/[/?#]/)[0].slice(0, 160);
  }

  // Email-shaped values are dropped entirely.
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(target)) return undefined;

  // Clean labels (e.g. resume_pdf, project_live): word chars, dash, underscore.
  if (/^[a-z0-9_-]+$/i.test(target)) return target.slice(0, 160);

  // Anything else: strip query/fragment and whitespace-heavy leftovers.
  target = target.split("?")[0].split("#")[0].replace(/\s+/g, "_");
  if (!target || target.includes("@")) return undefined;
  return target.slice(0, 160);
}

function sanitizeLabel(value) {
  const cleaned = cleanString(value, 100);
  if (!cleaned) return undefined;
  return cleaned.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "").trim().slice(0, 100) || undefined;
}

function buildDoc(event, base) {
  if (!event || typeof event !== "object") return null;
  const type = event.type;
  if (!EVENT_TYPES.has(type)) return null;

  const path = sanitizePath(event.path);
  if (path === null) return null; // /admin path — drop

  let section;
  if (type === "section_view") {
    section = typeof event.section === "string" ? event.section.toLowerCase() : "";
    if (!SECTIONS.has(section)) return null;
  } else if (typeof event.section === "string" && SECTIONS.has(event.section.toLowerCase())) {
    section = event.section.toLowerCase();
  }

  const doc = { ...base, type };
  if (path) doc.path = path;
  if (section) doc.section = section;

  const target = sanitizeTarget(event.target);
  if (target) doc.target = target;

  const label = sanitizeLabel(event.label);
  if (label) doc.label = label;

  const durationMs = clampNumber(event.durationMs, 0, 7200000);
  if (durationMs !== undefined) doc.durationMs = durationMs;

  const maxScrollPct = clampNumber(event.maxScrollPct, 0, 100);
  if (maxScrollPct !== undefined) doc.maxScrollPct = maxScrollPct;

  if (type === "pageview") {
    const referrerDomain = extractExternalReferrerDomain(
      typeof event.referrer === "string" ? event.referrer : "",
      base.host
    );
    if (referrerDomain) doc.referrerDomain = referrerDomain.slice(0, 120);
    const utmSource = cleanString(event.utmSource, 60);
    if (utmSource) doc.utmSource = utmSource;
    const utmMedium = cleanString(event.utmMedium, 60);
    if (utmMedium) doc.utmMedium = utmMedium;
    const utmCampaign = cleanString(event.utmCampaign, 80);
    if (utmCampaign) doc.utmCampaign = utmCampaign;
  }

  delete doc.host;
  return doc;
}

/**
 * Records a contact-form conversion server-side (called from contact route).
 * Silent by contract: never throws, never alters the caller's response.
 */
export async function recordConversionEvent(req) {
  try {
    if (shouldSkipAnalytics(req)) return;
    if (!process.env.MONGODB_URI) return;
    const ua = req.headers["user-agent"] || "";
    const visitorHash = hashVisitor(getClientIp(req), ua);
    if (!visitorHash) return;
    const { browser, os, deviceType } = parseUserAgent(ua);
    const { country, city } = getVercelGeo(req);
    await connectDB();
    await AnalyticsEvent.create({
      visitorHash,
      sessionId: `contact-${crypto.randomBytes(8).toString("hex")}`,
      type: "conversion",
      path: "/contact",
      target: "contact_form",
      label: "Contact Form",
      country,
      city,
      browser,
      os,
      deviceType,
    });
  } catch {
    // Analytics must never impact visitors.
  }
}

router.post("/collect", async (req, res) => {
  try {
    if (shouldSkipAnalytics(req)) return res.status(204).end();
    if (!process.env.MONGODB_URI) return res.status(204).end();

    let body = req.body;
    if (typeof body === "string") {
      if (body.length > MAX_BODY_CHARS) return res.status(204).end();
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(204).end();
      }
    }
    if (!body || typeof body !== "object") return res.status(204).end();
    if (JSON.stringify(body).length > MAX_BODY_CHARS) return res.status(204).end();

    const sessionId = body.sessionId;
    if (typeof sessionId !== "string" || !SESSION_ID_RE.test(sessionId)) {
      return res.status(204).end();
    }

    let events = body.events;
    if (!Array.isArray(events) && body.type) events = [body];
    if (!Array.isArray(events) || events.length < 1 || events.length > 25) {
      return res.status(204).end();
    }

    const ua = req.headers["user-agent"] || "";
    const visitorHash = hashVisitor(getClientIp(req), ua);
    if (!visitorHash) return res.status(204).end();

    const { browser, os, deviceType } = parseUserAgent(ua);
    const { country, city } = getVercelGeo(req);
    const base = {
      visitorHash,
      sessionId,
      country,
      city,
      browser,
      os,
      deviceType,
      host: getRequestHost(req),
    };

    const seenSections = new Set();
    const docs = [];
    for (const event of events) {
      const doc = buildDoc(event, base);
      if (!doc) continue;
      if (doc.type === "section_view") {
        if (seenSections.has(doc.section)) continue;
        seenSections.add(doc.section);
      }
      docs.push(doc);
    }

    if (docs.length === 0) return res.status(204).end();

    await connectDB();
    await AnalyticsEvent.insertMany(docs, { ordered: false });
    return res.status(204).end();
  } catch {
    return res.status(204).end();
  }
});

export default router;
