import { describe, expect, it } from "vitest";
import { parseTrainingMinutes } from "../lib/training";

describe("parseTrainingMinutes", () => {
  it("пусто → null (обычный сборник)", () => {
    expect(parseTrainingMinutes("")).toBeNull();
    expect(parseTrainingMinutes("   ")).toBeNull();
  });

  it("целое от 1 до 600 принимается", () => {
    expect(parseTrainingMinutes("45")).toBe(45);
    expect(parseTrainingMinutes("1")).toBe(1);
    expect(parseTrainingMinutes("600")).toBe(600);
  });

  it("всё остальное → undefined (ошибка формы)", () => {
    for (const bad of ["0", "601", "-5", "1.5", "abc"]) {
      expect(parseTrainingMinutes(bad)).toBeUndefined();
    }
  });
});
