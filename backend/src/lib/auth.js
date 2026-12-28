import crypto from "crypto";
import prisma from "./prisma.js";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SESSION_COOKIE_NAME = "admin_session";

function sha256Buffer(value) {
  return crypto.createHash("sha256").update(String(value), "utf8").digest();
}

export function hashSessionToken(token) {
  return crypto.createHash("sha256").update(String(token), "utf8").digest("hex");
}

function verifyScryptHash(password, storedHash) {
  const parts = String(storedHash).split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex || expectedHex.length % 2 !== 0) {
    return false;
  }
  const expected = Buffer.from(expectedHex, "hex");
  const derived = crypto.scryptSync(String(password), salt, expected.length);
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_SECRET);
}

export function verifyAdminPassword(password) {
  if (typeof password !== "string" || !password) {
    return false;
  }

  if (process.env.ADMIN_PASSWORD_HASH) {
    return verifyScryptHash(password, process.env.ADMIN_PASSWORD_HASH);
  }

  if (!process.env.ADMIN_SECRET) {
    return false;
  }

  const inputDigest = sha256Buffer(password);
  const secretDigest = sha256Buffer(process.env.ADMIN_SECRET);
  return crypto.timingSafeEqual(inputDigest, secretDigest);
}

export function getSessionCookieOptions(maxAge = SESSION_TTL_MS) {
  const isProd = process.env.NODE_ENV === "production";
  const allowCrossSite = process.env.CROSS_SITE_COOKIES === "true";
  const sameSite = isProd && allowCrossSite ? "none" : "lax";

  return {
    httpOnly: true,
    sameSite,
    secure: isProd,
    path: "/",
    maxAge
  };
}

export async function createAdminSession() {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  await prisma.adminSession.deleteMany({
    where: { expiresAt: { lt: now } }
  });

  await prisma.adminSession.create({
    data: { tokenHash, expiresAt }
  });

  return { rawToken, expiresAt };
}

export async function validateAdminSession(request) {
  const rawToken = request.cookies?.[SESSION_COOKIE_NAME];
  if (typeof rawToken !== "string" || rawToken.length < 32 || rawToken.length > 128) {
    return false;
  }

  const tokenHash = hashSessionToken(rawToken);
  const session = await prisma.adminSession.findUnique({
    where: { tokenHash }
  });

  if (!session) {
    return false;
  }

  if (session.expiresAt <= new Date()) {
    await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
    return false;
  }

  return true;
}

export async function revokeAdminSession(request) {
  const rawToken = request.cookies?.[SESSION_COOKIE_NAME];
  if (typeof rawToken !== "string" || !rawToken) {
    return;
  }

  const tokenHash = hashSessionToken(rawToken);
  await prisma.adminSession.deleteMany({
    where: { tokenHash }
  });
}

export { SESSION_COOKIE_NAME };
