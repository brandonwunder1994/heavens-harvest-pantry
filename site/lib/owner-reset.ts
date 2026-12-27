import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { business } from "@/lib/content";
import { databaseReady, sql } from "@/lib/db";
import { guideSample } from "@/lib/handoff-sample";
import { mailReady, sendMail } from "@/lib/mailer";
import { hashPassword } from "@/lib/owner-auth";
import { newPasswordProblem } from "@/lib/owner-password";
import { createResetToken, resetTokenIsValid } from "@/lib/owner-reset-token";
import { CONTACT_EMAIL, PUBLIC_SITE_URL } from "@/lib/public-site";

type Login = { id: number; username: string | null; session_secret: string | null };

/** The saved logins and the secret they share, which lives on the first row. */
async function savedLogins(): Promise<{ secret: string; usernames: string[] }> {
  const rows = (await sql()`select id, username, session_secret from owner_auth order by id`) as Login[];
  return {
    secret: rows.find((row) => row.id === 1)?.session_secret ?? "",
    usernames: rows.flatMap((row) => (row.username ? [row.username] : [])),
  };
}

/**
 * Emails a reset link. It only ever goes to the pantry's own inbox: whoever
 * presses the button cannot choose, or change, where it is sent.
 */
export async function sendResetLink(): Promise<boolean> {
  if (guideSample || !databaseReady || !mailReady) return false;
  try {
    const { secret, usernames } = await savedLogins();
    if (!secret || usernames.length === 0) return false;

    const token = createResetToken(secret);
    const link = `${PUBLIC_SITE_URL}/owner/reset-password?token=${token}`;
    const intro = "Someone asked to reset the password for the owner's page. This link works once, for the next hour.";
    const ignore = "If this was not you, ignore this email. Your password has not changed.";
    const sent = await sendMail(
      CONTACT_EMAIL,
      `Reset your ${business.shortName} password`,
      [intro, "", link, "", ignore].join("\n"),
      [
        `<p style="font:16px Georgia,serif;color:#3a2712">${intro}</p>`,
        `<p><a href="${link}" style="font:15px Helvetica,Arial,sans-serif;color:#5b3d1e">Choose a new password</a></p>`,
        `<p style="font:13px Helvetica,Arial,sans-serif;color:#8a7a62">${ignore}</p>`,
      ].join(""),
      `owner-reset-${createHash("sha256").update(token).digest("hex").slice(0, 32)}`,
    );
    return sent.ok;
  } catch (error) {
    console.error("[owner-reset] could not send a reset link", error);
    return false;
  }
}

/** The logins a working link may reset, or null when the link is no good. */
export async function resetChoices(token: string): Promise<string[] | null> {
  if (guideSample || !token || !databaseReady) return null;
  try {
    const { secret, usernames } = await savedLogins();
    return resetTokenIsValid(token, secret) ? usernames : null;
  } catch (error) {
    console.error("[owner-reset] could not check a reset link", error);
    return null;
  }
}

export type ResetProblem = "link" | "username" | "short" | "long" | "match" | "save";

/** Saves the new password and signs everybody out, which also ends the link. */
export async function resetOwnerPassword(input: {
  token: string;
  username: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<ResetProblem | null> {
  if (guideSample || !databaseReady) return "save";
  try {
    const { secret, usernames } = await savedLogins();
    if (!resetTokenIsValid(input.token, secret)) return "link";
    if (!usernames.includes(input.username)) return "username";
    const problem = newPasswordProblem(input.newPassword, input.confirmPassword);
    if (problem) return problem;

    const passwordHash = await hashPassword(input.newPassword);
    const nextSecret = randomBytes(32).toString("hex");
    // Swapping the secret first is what makes the link one-use: if two people
    // press save together, the second finds the old secret gone and does nothing.
    const rows = await sql()`
      with rotated as (
        update owner_auth
        set session_secret = ${nextSecret}, updated_at = now(),
            password_hash = case when username = ${input.username} then ${passwordHash} else password_hash end
        where id = 1 and session_secret = ${secret}
          and exists (select 1 from owner_auth where username = ${input.username})
        returning id
      ), other as (
        update owner_auth set password_hash = ${passwordHash}, updated_at = now()
        where id <> 1 and username = ${input.username} and exists (select 1 from rotated)
        returning id
      )
      select id from rotated
    `;
    return rows.length === 1 ? null : "link";
  } catch (error) {
    console.error("[owner-reset] could not save a new password", error);
    return "save";
  }
}
