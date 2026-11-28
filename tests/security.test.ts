import assert from "node:assert/strict";
import test from "node:test";
import { createSessionCookie, readUserIdFromCookie } from "../lib/auth";
import { isValidExternalUrl } from "../lib/materials";
import { parseEntityId } from "../lib/params";
import { hashPassword, verifyPassword } from "../lib/password";
import { parseTrainingMinutes } from "../lib/training";
import { contentDisposition, sanitizeFileName } from "../lib/uploads";

test("session cookie round-trips to the user id", () => {
  assert.equal(readUserIdFromCookie(createSessionCookie(42)), 42);
});

test("session cookie with a forged id, signature or expiry is rejected", () => {
  const [id, expires, signature] = createSessionCookie(42).split(".");
  assert.equal(readUserIdFromCookie(`43.${expires}.${signature}`), null);
  assert.equal(
    readUserIdFromCookie(`${id}.${expires}.${"0".repeat(signature.length)}`),
    null,
  );
  assert.equal(
    readUserIdFromCookie(`${id}.${Date.now() + 10 ** 12}.${signature}`),
    null,
  );
});

test("expired, empty and malformed session cookies are rejected", () => {
  const realNow = Date.now;
  const cookie = createSessionCookie(7);
  Date.now = () => realNow() + 15 * 24 * 60 * 60 * 1000; // 15 дней > срока в 14
  try {
    assert.equal(readUserIdFromCookie(cookie), null);
  } finally {
    Date.now = realNow;
  }
  assert.equal(readUserIdFromCookie(undefined), null);
  assert.equal(readUserIdFromCookie("abc"), null);
  assert.equal(readUserIdFromCookie("1.2"), null);
});

test("passwords: correct one passes, wrong one fails, hashes are salted", async () => {
  const hash = await hashPassword("секрет-123");
  assert.equal(await verifyPassword("секрет-123", hash), true);
  assert.equal(await verifyPassword("секрет-124", hash), false);
  assert.notEqual(await hashPassword("секрет-123"), hash);
  assert.equal(await verifyPassword("x", "без-двоеточия"), false);
  assert.equal(await verifyPassword("x", ""), false);
});

test("entity ids accept only positive integers", () => {
  assert.equal(parseEntityId("12"), 12);
  for (const bad of ["abc", "0", "-3", "1.5", "", "NaN"]) {
    assert.equal(parseEntityId(bad), null, bad);
  }
});

test("material links must be http or https", () => {
  assert.equal(isValidExternalUrl("https://example.com/a"), true);
  assert.equal(isValidExternalUrl("javascript:alert(1)"), false);
  assert.equal(isValidExternalUrl("не ссылка"), false);
});

test("file names are stripped of paths and special characters", () => {
  assert.equal(sanitizeFileName("../../etc/passwd"), "passwd");
  assert.equal(sanitizeFileName("карта<>.png"), "карта__.png");
});

test("Content-Disposition keeps Cyrillic names in filename* and has no raw quotes", () => {
  const header = contentDisposition("attachment", 'Карта "1".pdf');
  assert.ok(header.includes("filename*=UTF-8''"));
  assert.ok(header.includes(encodeURIComponent('Карта "1".pdf')));
  assert.ok(!header.includes('"1"'));
});

test("training minutes: empty is no timer, 1-600 is valid, the rest is a form error", () => {
  assert.equal(parseTrainingMinutes(""), null);
  assert.equal(parseTrainingMinutes("   "), null);
  assert.equal(parseTrainingMinutes("45"), 45);
  assert.equal(parseTrainingMinutes("600"), 600);
  for (const bad of ["0", "601", "-5", "1.5", "abc"]) {
    assert.equal(parseTrainingMinutes(bad), undefined, bad);
  }
});
