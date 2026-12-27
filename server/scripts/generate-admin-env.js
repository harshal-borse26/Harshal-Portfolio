#!/usr/bin/env node
/**
 * Generates admin credentials for .env / Vercel Project Settings.
 *
 * Usage:
 *   node server/scripts/generate-admin-env.js <password>
 *   echo "your-password" | node server/scripts/generate-admin-env.js
 *
 * Output (ready to paste):
 *   ADMIN_PASSWORD_HASH=scrypt$<salt-hex>$<derived-key-hex>
 *   SESSION_SECRET=<random-hex>
 *   # also set: ADMIN_EMAIL=<your admin email>
 */
import crypto from "node:crypto";

async function readPassword() {
  const arg = process.argv[2];
  if (arg) return arg;
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "").trim();
}

const password = await readPassword();
if (!password) {
  console.error(
    "Usage: node server/scripts/generate-admin-env.js <password>\n" +
      "   or: echo \"your-password\" | node server/scripts/generate-admin-env.js"
  );
  process.exit(1);
}

const salt = crypto.randomBytes(16);
const derivedKey = crypto.scryptSync(password, salt, 64);
const sessionSecret = crypto.randomBytes(32).toString("hex");

console.log(`ADMIN_PASSWORD_HASH=scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`);
console.log(`SESSION_SECRET=${sessionSecret}`);
console.log("# ADMIN_EMAIL=<your admin email>");
