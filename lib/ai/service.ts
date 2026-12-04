import { TaskType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseTaskOptions } from "@/lib/tasks";
import { createGeminiProvider } from "./gemini";
import {
  AiGradingError,
  isTrustworthy,
  type GradingProvider,
} from "./grading";

/**
 * Оркестрация ИИ-проверки: включена ли функция, лимиты на учителя, вызов провайдера.
 * Главное правило: сбой ИИ никогда не ломает отправку решения — функция возвращает null,
 * и решение остаётся на проверке у учителя, как раньше.
 */

export type AiLimits = { perMinute: number; perDay: number };

export function readLimits(env: Record<string, string | undefined> = process.env): AiLimits {
  const read = (value: string | undefined, fallback: number) => {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
  };
  return {
    perMinute: read(env.AI_GRADING_PER_MINUTE, 20),
    perDay: read(env.AI_GRADING_PER_DAY, 300),
  };
}

export function isOverLimit(
  usedLastMinute: number,
  usedLastDay: number,
  limits: AiLimits,
) {
  return usedLastMinute >= limits.perMinute || usedLastDay >= limits.perDay;
}

/** Функция включена, если задан ключ и её явно не выключили (AI_GRADING=off). */
export function aiGradingEnabled(env: Record<string, string | undefined> = process.env) {
  return Boolean(env.GEMINI_API_KEY) && env.AI_GRADING !== "off";
}

let cachedProvider: GradingProvider | null = null;

function getProvider(): GradingProvider {
  if (!cachedProvider) {
    cachedProvider = createGeminiProvider({
      apiKey: process.env.GEMINI_API_KEY ?? "",
      model: process.env.GEMINI_MODEL,
    });
  }
  return cachedProvider;
}

export type AiGrade = {
  score: number;
  feedback: string;
  feedbackKk: string;
  /** У задачи не было эталона: оценка по знаниям модели. */
  noReference: boolean;
};

type GradeInput = {
  teacherId: number;
  task: {
    description: string;
    correctAnswer: string | null;
    maxScore: number;
    type: TaskType;
    options?: string | null;
  };
  answer: string;
};

/**
 * ИИ проверяет текстовые ответы, а также тесты с вариантами, у которых нет ключа (иначе их
 * пришлось бы целиком проверять учителю). Тесты с ключом проверяет точная автопроверка.
 */
export function isChoiceWithoutKey(task: { type: TaskType; correctAnswer: string | null }) {
  return (
    (task.type === TaskType.SINGLE_CHOICE || task.type === TaskType.MULTIPLE_CHOICE) &&
    !task.correctAnswer?.trim()
  );
}

export function isAiGradable(task: { type: TaskType; correctAnswer: string | null }) {
  return task.type === TaskType.TEXT || isChoiceWithoutKey(task);
}

export async function tryAiGrade(
  input: GradeInput,
  provider: GradingProvider = getProvider(),
): Promise<AiGrade | null> {
  if (!aiGradingEnabled() || !isAiGradable(input.task)) {
    return null;
  }
  const answer = input.answer.trim();
  if (!answer) {
    return null;
  }

  try {
    const now = Date.now();
    const [usedLastMinute, usedLastDay] = await Promise.all([
      prisma.aiUsage.count({
        where: {
          teacherId: input.teacherId,
          createdAt: { gte: new Date(now - 60_000) },
        },
      }),
      prisma.aiUsage.count({
        where: {
          teacherId: input.teacherId,
          createdAt: { gte: new Date(now - 24 * 60 * 60_000) },
        },
      }),
    ]);

    if (isOverLimit(usedLastMinute, usedLastDay, readLimits())) {
      throw new AiGradingError("rate_limited", "Лимит ИИ-проверок исчерпан.");
    }

    // Вызов учитывается до запроса: даже неудачные попытки расходуют лимит.
    await prisma.aiUsage.create({ data: { teacherId: input.teacherId } });

    const reference = input.task.correctAnswer?.trim() || null;
    const options = parseTaskOptions(input.task.options ?? null);
    const result = await provider.grade({
      task: input.task.description,
      reference,
      answer,
      maxScore: input.task.maxScore,
      choice:
        isChoiceWithoutKey(input.task) && options.length > 0
          ? { options, multiple: input.task.type === TaskType.MULTIPLE_CHOICE }
          : undefined,
    });

    if (!isTrustworthy(result)) {
      return null;
    }

    return {
      score: result.score,
      feedback: result.feedback,
      feedbackKk: result.feedbackKk,
      noReference: reference === null,
    };
  } catch (error) {
    if (error instanceof AiGradingError) {
      console.warn("ИИ-проверка пропущена:", error.kind, error.message);
    } else {
      console.error("ИИ-проверка не удалась:", error);
    }
    return null;
  }
}
