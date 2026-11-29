import assert from "node:assert/strict";
import test from "node:test";
import { countSolvedByStudent } from "../lib/groupSolved";
import { validateNickname } from "../lib/nickname";

test("nicknames: letters of any alphabet, digits, underscore and hyphen are allowed", () => {
  for (const ok of ["Аян", "Aizhan_07", "Бек-3", "Қыран", "abc"]) {
    const result = validateNickname(ok);
    assert.equal(result.ok, true, ok);
  }
});

test("nicknames are trimmed and checked by length in characters", () => {
  assert.deepEqual(validateNickname("  Аян  "), { ok: true, value: "Аян" });
  assert.deepEqual(validateNickname("ab"), { ok: false, error: "tooShort" });
  assert.deepEqual(validateNickname("   "), { ok: false, error: "tooShort" });
  assert.deepEqual(validateNickname("a".repeat(21)), { ok: false, error: "tooLong" });
  assert.equal(validateNickname("а".repeat(20)).ok, true);
});

test("nicknames cannot contain spaces, at-signs or symbols (so not an email or a full name)", () => {
  for (const bad of ["Иван Иванов", "me@mail.ru", "hi!", "<b>x</b>", "a.b.c", "😀😀😀"]) {
    assert.deepEqual(validateNickname(bad), { ok: false, error: "invalidChars" }, bad);
  }
});

test("solved counts: only full scores, each task once, per student", () => {
  const counts = countSolvedByStudent([
    { studentId: 1, taskId: 10, maxScore: 5, score: 5 },
    { studentId: 1, taskId: 10, maxScore: 5, score: 5 }, // та же задача из олимпиады
    { studentId: 1, taskId: 11, maxScore: 5, score: 4 }, // частично — не решено
    { studentId: 1, taskId: 12, maxScore: 0, score: 0 }, // нулевой максимум — не считаем
    { studentId: 2, taskId: 10, maxScore: 5, score: 5 },
  ]);
  assert.equal(counts.get(1), 1);
  assert.equal(counts.get(2), 1);
  assert.equal(counts.get(3), undefined);
});

import { authorContact } from "../lib/site";

test("footer contact: email, link and @telegram are accepted, anything else is ignored", () => {
  assert.deepEqual(authorContact("me@example.com"), { href: "mailto:me@example.com", external: false });
  assert.deepEqual(authorContact("https://github.com/someone"), { href: "https://github.com/someone", external: true });
  assert.deepEqual(authorContact(" @asan_geo "), { href: "https://t.me/asan_geo", external: true });
  for (const bad of ["", "   ", undefined, "javascript:alert(1)", "not a contact", "@ab"]) {
    assert.equal(authorContact(bad), null, String(bad));
  }
});
