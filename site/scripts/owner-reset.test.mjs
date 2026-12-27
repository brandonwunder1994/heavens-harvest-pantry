import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// The real reset code with an isolated store and outbox. Nothing is sent.
const state = globalThis.__ownerResetTest = { rows: [], mail: [], mailOk: true, cookie: undefined };
const modules = {
  "server-only": "export {};",
  "next/headers": `export async function cookies(){const s=globalThis.__ownerResetTest;return {get:()=>s.cookie?{value:s.cookie}:undefined,set(){},delete(){}}}`,
  "@/lib/handoff-sample": "export const guideSample=false;",
  "@/lib/mailer": `export const mailReady=true; export async function sendMail(...m){const s=globalThis.__ownerResetTest;s.mail.push(m);return {ok:s.mailOk}}`,
  "@/lib/db": `export const databaseReady=true; export function sql(){return async (strings,...values)=>globalThis.__ownerResetTest.query(strings.join('?'),values)}`,
};
registerHooks({ resolve(specifier, context, next) {
  if (specifier in modules) return { url: "data:text/javascript," + encodeURIComponent(modules[specifier]), shortCircuit: true };
  return next(specifier, context);
} });
state.query = async (query, values) => {
  if (query.includes("with rotated as")) {
    const [nextSecret, username, passwordHash, secret] = values;
    const root = state.rows.find((row) => row.id === 1 && row.session_secret === secret);
    const target = state.rows.find((row) => row.username === username);
    if (!root || !target) return [];
    root.session_secret = nextSecret;
    target.password_hash = passwordHash;
    return [{ id: 1 }];
  }
  return query.includes("where id = 1") ? state.rows.filter((row) => row.id === 1) : state.rows;
};

const auth = await import("../lib/owner-auth.ts");
const reset = await import("../lib/owner-reset.ts");
const { createResetToken, resetTokenIsValid, RESET_LINK_MS } = await import("../lib/owner-reset-token.ts");

async function setup() {
  state.rows = [
    { id: 1, username: "owner", password_hash: await auth.hashPassword("old owner password"), session_secret: "a".repeat(64) },
    { id: 2, username: "helper", password_hash: await auth.hashPassword("old helper password"), session_secret: null },
  ];
  state.mail = []; state.mailOk = true;
}
const linkToken = () => state.mail.at(-1)[2].match(/token=(\S+)/)[1];
const choose = (token, more = {}) => ({ token, username: "owner", newPassword: "a brand new password", confirmPassword: "a brand new password", ...more });

test("the link goes only to the pantry inbox and resets the chosen login once", async () => {
  await setup();
  const helper = state.rows[1].password_hash;
  const session = await auth.createToken();
  assert.equal(await reset.sendResetLink(), true);
  assert.equal(state.mail[0][0], "heavensharvestpantry@gmail.com");
  assert.match(state.mail[0][2], /https:\/\/heavensharvestpantry\.com\/owner\/reset-password\?token=/);
  const token = linkToken();
  assert.deepEqual(await reset.resetChoices(token), ["owner", "helper"]);
  assert.equal(await reset.resetOwnerPassword(choose(token)), null);
  assert.equal(await auth.verifyCredentials("owner", "a brand new password"), true);
  assert.equal(await auth.verifyCredentials("owner", "old owner password"), false);
  assert.equal(state.rows[1].password_hash, helper);
  assert.equal(await auth.tokenIsValid(session), false);
  assert.equal(await reset.resetChoices(token), null);
  assert.equal(await reset.resetOwnerPassword(choose(token)), "link");
});
test("a mistake saves nothing and leaves the link working", async () => {
  await setup(); await reset.sendResetLink(); const token = linkToken(); const before = structuredClone(state.rows);
  assert.equal(await reset.resetOwnerPassword(choose(token, { confirmPassword: "something different" })), "match");
  assert.equal(await reset.resetOwnerPassword(choose(token, { newPassword: "short", confirmPassword: "short" })), "short");
  assert.equal(await reset.resetOwnerPassword(choose(token, { username: "stranger" })), "username");
  assert.deepEqual(state.rows, before);
  assert.equal(await reset.resetOwnerPassword(choose(token, { username: "helper" })), null);
  assert.equal(await auth.verifyCredentials("helper", "a brand new password"), true);
  assert.equal(await auth.verifyCredentials("owner", "old owner password"), true);
});
test("expired, forged and swapped tokens are refused", async () => {
  await setup();
  const secret = state.rows[0].session_secret; const now = 1_800_000_000_001;
  const token = createResetToken(secret, now);
  assert.equal(resetTokenIsValid(token, secret, now + RESET_LINK_MS), true);
  assert.equal(resetTokenIsValid(token, secret, now + RESET_LINK_MS + 5 * 60_000), false);
  assert.equal(resetTokenIsValid(token, "other", now), false);
  assert.equal(resetTokenIsValid(token, "", now), false);
  assert.equal(resetTokenIsValid(token.replace(/^1/, "2"), secret, now), false);
  for (const bad of ["", "x", ".", token + ".x"]) assert.equal(resetTokenIsValid(bad, secret, now), false);
  assert.equal(await auth.tokenIsValid(createResetToken(secret)), false);
  assert.equal(resetTokenIsValid(await auth.createToken(), secret), false);
});
test("never claims an email went out when it did not", async () => {
  await setup(); state.mailOk = false;
  assert.equal(await reset.sendResetLink(), false);
  state.mailOk = true; state.rows[0].session_secret = null;
  assert.equal(await reset.sendResetLink(), false);
  assert.equal(state.mail.length, 1);
});
