import { describe, expect, it } from "vitest";
import { createSessionCookie, readUserIdFromCookie } from "../lib/auth";
import { isValidExternalUrl } from "../lib/materials";
import { parseEntityId } from "../lib/params";
import { hashPassword, verifyPassword } from "../lib/password";
import { contentDisposition, sanitizeFileName } from "../lib/uploads";

describe("сессионная cookie", () => {
  it("читается обратно в id пользователя", () => {
    expect(readUserIdFromCookie(createSessionCookie(42))).toBe(42);
  });

  it("с подделанным id или подписью отклоняется", () => {
    const [id, expires, signature] = createSessionCookie(42).split(".");
    expect(readUserIdFromCookie(`43.${expires}.${signature}`)).toBeNull();
    expect(readUserIdFromCookie(`${id}.${expires}.${"0".repeat(signature.length)}`)).toBeNull();
  });

  it("с подправленным сроком действия отклоняется", () => {
    const [id, , signature] = createSessionCookie(42).split(".");
    expect(readUserIdFromCookie(`${id}.${Date.now() + 10 ** 12}.${signature}`)).toBeNull();
  });

  it("с истёкшим сроком отклоняется", () => {
    const realNow = Date.now;
    const cookie = createSessionCookie(7);
    Date.now = () => realNow() + 15 * 24 * 60 * 60 * 1000; // 15 дней > срока в 14
    try {
      expect(readUserIdFromCookie(cookie)).toBeNull();
    } finally {
      Date.now = realNow;
    }
  });

  it("мусор и пустое значение отклоняются", () => {
    expect(readUserIdFromCookie(undefined)).toBeNull();
    expect(readUserIdFromCookie("abc")).toBeNull();
    expect(readUserIdFromCookie("1.2")).toBeNull();
  });
});

describe("пароли", () => {
  it("верный пароль проходит, неверный нет, хэши солятся", async () => {
    const hash = await hashPassword("секрет-123");
    expect(await verifyPassword("секрет-123", hash)).toBe(true);
    expect(await verifyPassword("секрет-124", hash)).toBe(false);
    expect(await hashPassword("секрет-123")).not.toBe(hash);
  });

  it("битый сохранённый хэш не проходит и не падает", async () => {
    expect(await verifyPassword("x", "без-двоеточия")).toBe(false);
    expect(await verifyPassword("x", "")).toBe(false);
  });
});

describe("входные данные", () => {
  it("parseEntityId принимает только положительные целые", () => {
    expect(parseEntityId("12")).toBe(12);
    for (const bad of ["abc", "0", "-3", "1.5", "", "NaN"]) {
      expect(parseEntityId(bad)).toBeNull();
    }
  });

  it("ссылки материалов — только http/https (не javascript:)", () => {
    expect(isValidExternalUrl("https://example.com/a")).toBe(true);
    expect(isValidExternalUrl("javascript:alert(1)")).toBe(false);
    expect(isValidExternalUrl("не ссылка")).toBe(false);
  });

  it("имя файла очищается от путей и спецсимволов", () => {
    expect(sanitizeFileName("../../etc/passwd")).toBe("passwd");
    expect(sanitizeFileName("карта<>.png")).toBe("карта__.png");
  });

  it("Content-Disposition: кириллица в filename*, в ASCII-запасе нет кавычек", () => {
    const header = contentDisposition("attachment", 'Карта "1".pdf');
    expect(header).toContain("filename*=UTF-8''");
    expect(header).toContain(encodeURIComponent('Карта "1".pdf'));
    expect(header).not.toContain('"1"');
  });
});
