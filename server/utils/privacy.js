import crypto from "node:crypto";

const BOT_RE =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|pingdom|uptimerobot|curl|wget|python-requests|go-http-client|facebookexternalhit|whatsapp|slackbot|discordbot|preview/i;

/** In-memory only — used for hashing/rate-limiting, never persisted or returned. */
export function getClientIp(req) {
  try {
    const forwarded = req?.headers?.["x-forwarded-for"];
    if (forwarded) {
      const first = String(forwarded).split(",")[0].trim();
      if (first) return first;
    }
    const realIp = (req?.headers?.["x-real-ip"] || "").trim();
    if (realIp) return realIp;
    return req?.socket?.remoteAddress || req?.connection?.remoteAddress || "";
  } catch {
    return "";
  }
}

export function getRequestHost(req) {
  const forwarded = (req?.headers?.["x-forwarded-host"] || "").split(",")[0].trim();
  const host = forwarded || (req?.headers?.host || "");
  return host.split(":")[0].toLowerCase();
}

export function hashVisitor(ip, userAgent) {
  const secret = process.env.ANALYTICS_SALT || process.env.SESSION_SECRET;
  if (!secret) {
    // No stable secret: skip hashing cleanly in production; dev may use an
    // ephemeral fallback so local testing still exercises the pipeline.
    if (process.env.NODE_ENV === "production") return null;
  }
  const effectiveSecret = secret || "ephemeral-fallback";
  const utcDateStr = new Date().toISOString().slice(0, 10);
  return crypto
    .createHmac("sha256", effectiveSecret)
    .update(`${ip || ""}|${userAgent || ""}|${utcDateStr}`)
    .digest("hex")
    .slice(0, 24);
}

export function isBotUserAgent(ua) {
  if (!ua || !String(ua).trim()) return true;
  return BOT_RE.test(String(ua));
}

export function parseUserAgent(ua) {
  const s = String(ua || "").toLowerCase();

  let browser = "Other";
  if (/edg\//.test(s)) browser = "Edge";
  else if (/opr\/|opera/.test(s)) browser = "Opera";
  else if (/samsungbrowser/.test(s)) browser = "Samsung Internet";
  else if (/crios|chrome\//.test(s)) browser = "Chrome";
  else if (/firefox\/|fxios/.test(s)) browser = "Firefox";
  else if (/trident|msie/.test(s)) browser = "Internet Explorer";
  else if (/safari\//.test(s)) browser = "Safari";

  let os = "Unknown";
  if (/windows/.test(s)) os = "Windows";
  else if (/iphone|ipad|ipod/.test(s)) os = "iOS";
  else if (/android/.test(s)) os = "Android";
  else if (/cros/.test(s)) os = "ChromeOS";
  else if (/macintosh|mac os x/.test(s)) os = "macOS";
  else if (/linux/.test(s)) os = "Linux";

  let deviceType = "desktop";
  if (/ipad|tablet|kindle|silk|playbook/.test(s) || (/android/.test(s) && !/mobile/.test(s))) {
    deviceType = "tablet";
  } else if (/iphone|ipod|android.*mobile|mobile|windows phone/.test(s)) {
    deviceType = "mobile";
  }

  return { browser, os, deviceType };
}

export function getVercelGeo(req) {
  const country = (req?.headers?.["x-vercel-ip-country"] || "").trim() || "Unknown";
  const rawCity = (req?.headers?.["x-vercel-ip-city"] || "").trim();
  let city = "Unknown";
  if (rawCity) {
    try {
      city = decodeURIComponent(rawCity);
    } catch {
      city = rawCity;
    }
  }
  return { country, city };
}

export function extractExternalReferrerDomain(referrer, reqHost) {
  if (!referrer || typeof referrer !== "string") return "";
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (!host) return "";
    const currentHost = String(reqHost || "").split(":")[0].toLowerCase();
    if (host === currentHost) return "";
    if (host === "localhost" || host === "127.0.0.1" || host === "::1") return "";
    // Same-site preview deployments (e.g. *-vercel.app) count as self-referrals.
    if (host.endsWith(".vercel.app") && currentHost.endsWith(".vercel.app")) return "";
    return host;
  } catch {
    return "";
  }
}
