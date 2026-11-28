import assert from "node:assert/strict";
import test from "node:test";
import { TaskType } from "@prisma/client";
import {
  autoCheckAnswer,
  normalizeMultipleChoiceAnswer,
  parseMapNumber,
  parseTaskOptions,
  scoreMultipleChoice,
} from "../lib/tasks";

test("multiple choice: extra options are subtracted from the correct ones", () => {
  // верных 5, отмечено 3 верных + 1 лишний → (3 - 1) / 5 от 10 = 4
  const result = scoreMultipleChoice("А; Б; В; Лишний", "А; Б; В; Г; Д", 10);
  assert.deepEqual(
    { hit: result.hit, extra: result.extra, total: result.total, exact: result.exact, score: result.score },
    { hit: 3, extra: 1, total: 5, exact: false, score: 4 },
  );
});

test("multiple choice: order does not matter, score never goes below zero", () => {
  assert.equal(scoreMultipleChoice("Б; А", "А; Б", 8).score, 8);
  assert.equal(scoreMultipleChoice("X; Y; Z", "А", 5).score, 0);
});

test("multiple choice: an incomplete answer never gets the maximum because of rounding", () => {
  const correct = Array.from({ length: 100 }, (_, i) => `v${i}`);
  const given = correct.slice(0, 99).join(";");
  assert.equal(scoreMultipleChoice(given, correct.join(";"), 10).score, 9);
});

test("map task: inside the radius is correct, outside or garbage is not", () => {
  const map = {
    type: TaskType.MAP_POINT,
    correctAnswer: null,
    mapTargetX: 50,
    mapTargetY: 50,
    mapRadius: 10,
  };
  assert.equal(autoCheckAnswer(map, "55;55"), true);
  assert.equal(autoCheckAnswer(map, "70;70"), false);
  assert.equal(autoCheckAnswer(map, "abc"), false);
});

test("text task without auto-check is left to the teacher", () => {
  const text = {
    type: TaskType.TEXT,
    correctAnswer: "эталон",
    mapTargetX: null,
    mapTargetY: null,
    mapRadius: null,
  };
  assert.equal(autoCheckAnswer(text, "ответ"), null);
});

test("form parsing helpers", () => {
  assert.deepEqual(parseTaskOptions(" А \n\n Б\n"), ["А", "Б"]);
  assert.deepEqual(parseTaskOptions(null), []);
  assert.equal(normalizeMultipleChoiceAnswer(["Б ", "", "А"]), "А; Б");
  assert.equal(parseMapNumber("", 0, 100), null);
  assert.equal(parseMapNumber("101", 0, 100), undefined);
  assert.equal(parseMapNumber("12.3456", 0, 100), 12.35);
});
