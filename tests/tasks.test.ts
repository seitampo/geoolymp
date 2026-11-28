import { TaskType } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  autoCheckAnswer,
  isAnswerCorrect,
  normalizeMultipleChoiceAnswer,
  parseMapNumber,
  parseMapPoint,
  parseTaskOptions,
  scoreMultipleChoice,
} from "../lib/tasks";

describe("scoreMultipleChoice", () => {
  it("даёт полный балл только за точное совпадение множеств, порядок не важен", () => {
    expect(scoreMultipleChoice("Б; А", "А; Б", 8)).toMatchObject({ score: 8, exact: true });
  });

  it("вычитает лишние варианты из верно отмеченных", () => {
    // верных 5, отмечено 3 верных + 1 лишний → (3-1)/5 от 10 = 4
    const result = scoreMultipleChoice("А; Б; В; Лишний", "А; Б; В; Г; Д", 10);
    expect(result).toMatchObject({ hit: 3, extra: 1, total: 5, exact: false, score: 4 });
  });

  it("не опускается ниже нуля", () => {
    expect(scoreMultipleChoice("X; Y; Z", "А", 5).score).toBe(0);
  });

  it("неполный ответ никогда не получает максимум из-за округления", () => {
    // 99 из 100 верных: округление дало бы maxScore, но кап — maxScore - 1
    const correct = Array.from({ length: 100 }, (_, i) => `v${i}`);
    const given = correct.slice(0, 99).join(";");
    expect(scoreMultipleChoice(given, correct.join(";"), 10).score).toBe(9);
  });
});

describe("isAnswerCorrect", () => {
  it("для нескольких вариантов не зависит от порядка и пробелов", () => {
    expect(isAnswerCorrect(TaskType.MULTIPLE_CHOICE, " Китай ;Россия", "Россия; Китай")).toBe(true);
    expect(isAnswerCorrect(TaskType.MULTIPLE_CHOICE, "Китай", "Россия; Китай")).toBe(false);
  });

  it("для остальных типов сравнивает строки после обрезки пробелов", () => {
    expect(isAnswerCorrect(TaskType.SINGLE_CHOICE, " Балхаш ", "Балхаш")).toBe(true);
    expect(isAnswerCorrect(TaskType.SINGLE_CHOICE, "Зайсан", "Балхаш")).toBe(false);
  });
});

describe("autoCheckAnswer", () => {
  const map = { type: TaskType.MAP_POINT, correctAnswer: null, mapTargetX: 50, mapTargetY: 50, mapRadius: 10 };

  it("картозадача: точка внутри радиуса верна, снаружи — нет", () => {
    expect(autoCheckAnswer(map, "55;55")).toBe(true);
    expect(autoCheckAnswer(map, "70;70")).toBe(false);
  });

  it("картозадача: мусорный ответ — неверно, а не ошибка", () => {
    expect(autoCheckAnswer(map, "abc")).toBe(false);
  });

  it("текстовая задача без автопроверки возвращает null (оценивает учитель)", () => {
    const text = { type: TaskType.TEXT, correctAnswer: "эталон", mapTargetX: null, mapTargetY: null, mapRadius: null };
    expect(autoCheckAnswer(text, "ответ")).toBeNull();
  });
});

describe("разбор данных форм", () => {
  it("parseTaskOptions убирает пустые строки и пробелы", () => {
    expect(parseTaskOptions(" А \n\n Б\n")).toEqual(["А", "Б"]);
    expect(parseTaskOptions(null)).toEqual([]);
  });

  it("normalizeMultipleChoiceAnswer сортирует и склеивает", () => {
    expect(normalizeMultipleChoiceAnswer(["Б ", "", "А"])).toBe("А; Б");
  });

  it("parseMapPoint принимает ровно две координаты", () => {
    expect(parseMapPoint("10; 20")).toEqual({ x: 10, y: 20 });
    expect(parseMapPoint("10")).toBeNull();
    expect(parseMapPoint("10;x")).toBeNull();
  });

  it("parseMapNumber: пусто → null, вне диапазона → undefined, иначе округление до сотых", () => {
    expect(parseMapNumber("", 0, 100)).toBeNull();
    expect(parseMapNumber("101", 0, 100)).toBeUndefined();
    expect(parseMapNumber("12.3456", 0, 100)).toBe(12.35);
  });
});
