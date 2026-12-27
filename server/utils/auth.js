import crypto from "node:crypto";

export const COOKIE_NAME = "hb_admin_session";

const MUTATING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

export function parseCookies(req) {
  const cookies = {};
  try {
    const header = req?.headers?.cookie || "";
    for (const part of header.split(";")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const name = trimmed.slice(0, eq).trim();
      const rawValue = trimmed.slice(eq + 1).trim();
      try {
        cookies[name] = decodeURIComponent(rawValue);
      } catch {
        cookies[name] = rawValue;
      }
    }
  } catch {
    return cookies;
  }
  return cookies;
}

export function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") return false;
  try {
    const match = storedHash.match(/^scrypt\$([0-9a-f]+)\$([0-9a-f]+)$/i);
    if (!match) return false;
    const salt = Buffer.from(match[1], "hex");
    const expected = Buffer.from(match[2], "hex");
    if (expected.length === 0) return false;
    const derived = crypto.scryptSync(password, salt, expected.length);
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function safeEqualString(a, b) {
  const digestA = crypto.createHash("sha256").update(String(a ?? "")).digest();
  const digestB = crypto.createHash("sha256").update(String(b ?? "")).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function sessionTtlSeconds() {
  const parsed = Number.parseInt(process.env.SESSION_TTL_HOURS || "24", 10);
  const hours = Number.isFinite(parsed) ? Math.min(168, Math.max(1, parsed)) : 24;
  return hours * 3600;
}

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

export function signSessionToken({ email } = {}) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: "admin",
    email: email || process.env.ADMIN_EMAIL || "",
    iat: now,
    exp: now + sessionTtlSeconds(),
  };
  const payloadPart = base64url(JSON.stringify(payload));
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payloadPart)
    .digest("base64url");
  return `${payloadPart}.${signature}`;
}

export function verifySessionToken(token) {
  try {
    const secret = process.env.SESSION_SECRET;
    if (!secret || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    const [payloadPart, signature] = parts;
    const expected = crypto
      .createHmac("sha256", secret)
      .update(payloadPart)
      .digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(actual, expected)) return null;
    const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
    if (!payload || payload.sub !== "admin") return null;
    if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function isSecureRequest(req) {
  if (process.env.NODE_ENV === "production") return true;
  if (process.env.VERCEL === "1") return true;
  const proto = (req?.headers?.["x-forwarded-proto"] || "").split(",")[0].trim();
  return proto === "https";
}

function cookieString(req, value, maxAgeSec) {
  const parts = [
    `${COOKIE_NAME}=${value}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/api",
    `Max-Age=${Math.max(0, Math.floor(maxAgeSec))}`,
  ];
  if (isSecureRequest(req)) parts.push("Secure");
  return parts.join("; ");
}

export function setSessionCookie(res, req, token, maxAgeSec) {
  res.setHeader("Set-Cookie", cookieString(req, token, maxAgeSec));
}

export function clearSessionCookie(res, req) {
  res.setHeader("Set-Cookie", cookieString(req, "", 0));
}

export function getAdminSessionFromRequest(req) {
  try {
    if (!process.env.SESSION_SECRET) return null;
    const token = parseCookies(req)[COOKIE_NAME];
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

function requestHostname(req) {
  const forwarded = (req?.headers?.["x-forwarded-host"] || "").split(",")[0].trim();
  const host = forwarded || (req?.headers?.host || "");
  return host.split(":")[0].toLowerCase();
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  let hostname;
  try {
    hostname = new URL(origin).hostname.toLowerCase();
  } catch {
    return false;
  }
  const allowed = new Set();
  const reqHost = requestHostname(req);
  if (reqHost) allowed.add(reqHost);
  for (const entry of (process.env.ALLOWED_ORIGINS || "").split(",")) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    try {
      allowed.add(new URL(trimmed).hostname.toLowerCase());
    } catch {
      allowed.add(trimmed.split(":")[0].toLowerCase());
    }
  }
  return allowed.has(hostname);
}

export function requireAdmin(req, res, next) {
  res.setHeader("Cache-Control", "no-store, private");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (
    !process.env.SESSION_SECRET ||
    !process.env.ADMIN_EMAIL ||
    !process.env.ADMIN_PASSWORD_HASH
  ) {
    return res.status(503).json({ error: "Admin auth is not configured." });
  }

  const payload = getAdminSessionFromRequest(req);
  if (!payload) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (MUTATING_METHODS.has(req.method)) {
    if (req.headers["sec-fetch-site"] === "cross-site") {
      return res.status(403).json({ error: "Forbidden" });
    }
    if (!isAllowedOrigin(req)) {
      return res.status(403).json({ error: "Forbidden" });
    }
  }

  req.admin = payload;
  return next();
}
