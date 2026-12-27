import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The key inside a password reset link.
 *
 * Nothing is stored. The link is signed with the owner session secret, and
 * saving a new password replaces that secret, so a used link (and every other
 * link still sitting in the inbox) stops working at that moment.
 */
export const RESET_LINK_MS = 60 * 60_000;
const RESEND_MS = 5 * 60_000;

// The prefix keeps a reset signature from ever passing as a sign-in cookie.
const signature = (expires: string, secret: string) =>
  createHmac("sha256", secret).update(`owner-password-reset:${expires}`).digest("base64url");

/**
 * Requests in the same five minutes make the identical link, so the mail
 * provider can drop the repeats and nobody can flood the inbox. Rounded up:
 * a link always has at least an hour left when it is sent.
 */
export function createResetToken(secret: string, now = Date.now()): string {
  const expires = String(Math.ceil(now / RESEND_MS) * RESEND_MS + RESET_LINK_MS);
  return `${expires}.${signature(expires, secret)}`;
}

export function resetTokenIsValid(token: string, secret: string, now = Date.now()): boolean {
  if (!secret) return false;
  const [expires, given, extra] = token.split(".");
  if (!given || extra !== undefined || !/^\d{13}$/.test(expires)) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(signature(expires, secret));
  return a.length === b.length && timingSafeEqual(a, b) && Number(expires) > now;
}
