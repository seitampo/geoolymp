/**
 * Ник ученика — единственное имя, которое видят одногруппники. Правила простые, чтобы
 * ник нельзя было спутать с настоящим именем или адресом и он помещался в таблицы.
 */

export const NICKNAME_MIN = 3;
export const NICKNAME_MAX = 20;

export type NicknameError = "tooShort" | "tooLong" | "invalidChars";

export type NicknameCheck =
  | { ok: true; value: string }
  | { ok: false; error: NicknameError };

// Буквы любых алфавитов (кириллица, латиница, казахские), цифры, «_» и «-». Без пробелов и «@».
const ALLOWED = /^[\p{L}\p{N}_-]+$/u;

export function validateNickname(raw: string): NicknameCheck {
  const value = raw.trim();
  const length = [...value].length;

  if (length < NICKNAME_MIN) return { ok: false, error: "tooShort" };
  if (length > NICKNAME_MAX) return { ok: false, error: "tooLong" };
  if (!ALLOWED.test(value)) return { ok: false, error: "invalidChars" };

  return { ok: true, value };
}
