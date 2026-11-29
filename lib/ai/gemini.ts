import {
  AiGradingError,
  buildSystemPrompt,
  buildUserPrompt,
  parseGradingResponse,
  type GradingProvider,
  type GradingRequest,
  type GradingResult,
} from "./grading";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Цепочка моделей по умолчанию: сначала точные Flash (на бесплатном тарифе у каждой ~20 запросов
 * в сутки), потом облегчённые Flash-Lite (~500 в сутки у каждой) как запас, когда Flash исчерпаны.
 * Лимиты у моделей раздельные. Lite оценивает мягче, поэтому стоит только в конце цепочки.
 * Свою цепочку можно задать через GEMINI_MODEL (через запятую); список доступных ключу
 * моделей: GET /v1beta/models.
 */
export const DEFAULT_GEMINI_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
];

/** Одна модель в режиме по умолчанию (для совместимости со старыми вызовами). */
export const DEFAULT_GEMINI_MODEL = DEFAULT_GEMINI_MODELS[0];

// Модель работает в фоне, ученик её не ждёт: таймауты щедрые, но весь запрос ограничен бюджетом,
// чтобы уложиться в maxDuration функции (60 с).
const ATTEMPT_TIMEOUT_MS = 25_000;
const TOTAL_BUDGET_MS = 55_000;
const MIN_ATTEMPT_MS = 5_000;

/**
 * Сколько ждать очередную модель: оставшееся время делится поровну между оставшимися моделями,
 * чтобы медленные первые не съели весь бюджет и запасным (Lite) гарантированно хватило времени.
 */
export function attemptTimeout(remainingMs: number, modelsLeft: number) {
  return Math.min(
    ATTEMPT_TIMEOUT_MS,
    Math.max(MIN_ATTEMPT_MS, Math.floor(remainingMs / Math.max(1, modelsLeft))),
    remainingMs,
  );
}

/**
 * Насколько отложить модель, которая только что подвела, чтобы следующие запросы шли сразу к
 * рабочим: лимит (429) — на 5 минут, модели нет у ключа (404) — надолго, остальное
 * (перегрузка, таймаут) — на минуту.
 */
export function cooldownFor(status: number | undefined) {
  if (status === 429) return 5 * 60_000;
  if (status === 404) return 30 * 60_000;
  return 60_000;
}

/** «a, b ,c» -> ["a","b","c"]; пусто -> цепочка по умолчанию. */
export function parseModelList(raw: string | undefined): string[] {
  const models = (raw ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return models.length > 0 ? [...new Set(models)] : DEFAULT_GEMINI_MODELS;
}

/**
 * Можно ли при такой ошибке попробовать следующую модель. Лимит, перегрузка, таймаут, сетевой
 * сбой, отсутствие модели и странный ответ — да. Неверный ключ или запрос (400, 401, 403) — нет:
 * другая модель не поможет, а ошибку нужно увидеть сразу.
 */
export function canTryNextModel(error: unknown): boolean {
  if (!(error instanceof AiGradingError)) return false;
  if (error.kind === "invalid_response") return true;
  if (error.kind !== "provider_error") return false;
  return error.status === undefined || [404, 408, 429, 500, 502, 503, 504].includes(error.status);
}

type GeminiOptions = {
  apiKey: string;
  /** Одна модель или цепочка через запятую: «gemini-3.5-flash,gemini-3.1-flash-lite». */
  model?: string;
  /** Для тестов. */
  fetchImpl?: typeof fetch;
  now?: () => number;
};

export function createGeminiProvider(options: GeminiOptions): GradingProvider {
  const models = parseModelList(options.model);
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? Date.now;
  const cooldownUntil = new Map<string, number>();

  async function callModel(
    model: string,
    request: GradingRequest,
    timeoutMs: number,
  ): Promise<GradingResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      response = await fetchImpl(
        `${ENDPOINT}/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": options.apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: buildSystemPrompt(request) }],
            },
            contents: [
              { role: "user", parts: [{ text: buildUserPrompt(request) }] },
            ],
            generationConfig: {
              temperature: 0,
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT",
                properties: {
                  score: { type: "NUMBER" },
                  feedbackRu: { type: "STRING" },
                  feedbackKk: { type: "STRING" },
                  confidence: {
                    type: "STRING",
                    enum: ["high", "medium", "low"],
                  },
                },
                required: ["score", "feedbackRu", "feedbackKk", "confidence"],
              },
            },
          }),
          signal: controller.signal,
        },
      );
    } catch (error) {
      throw new AiGradingError(
        "provider_error",
        error instanceof Error && error.name === "AbortError"
          ? `Gemini (${model}) не ответил вовремя.`
          : `Не удалось обратиться к Gemini (${model}).`,
      );
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      // Текст ошибки Google (неверный ключ, регион, оплата и т. д.) попадает в лог: по одному
      // числу 400 причину не понять. Ключ из текста вычищаем на всякий случай.
      let detail = "";
      try {
        const errorBody = (await response.json()) as { error?: { message?: string; status?: string } };
        detail = [errorBody?.error?.status, errorBody?.error?.message]
          .filter(Boolean)
          .join(": ")
          .replaceAll(options.apiKey, "<key>")
          .replace(/\s+/g, " ")
          .slice(0, 240);
      } catch {
        /* тело не JSON — оставляем только статус */
      }
      throw new AiGradingError(
        "provider_error",
        `Gemini (${model}) вернул ошибку ${response.status}${detail ? ` (${detail})` : ""}.`,
        response.status,
      );
    }

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw new AiGradingError("invalid_response", `Ответ Gemini (${model}) не JSON.`);
    }

    const text = (
      body as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      }
    )?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("");

    if (!text) {
      throw new AiGradingError("invalid_response", `Gemini (${model}) вернул пустой ответ.`);
    }

    return parseGradingResponse(text, request.maxScore);
  }

  return {
    async grade(request: GradingRequest): Promise<GradingResult> {
      const deadline = now() + TOTAL_BUDGET_MS;
      let lastError: unknown;

      const candidates = models.filter((model) => (cooldownUntil.get(model) ?? 0) <= now());

      for (const [index, model] of candidates.entries()) {
        const remaining = deadline - now();
        if (remaining < 3_000) break;

        try {
          return await callModel(
            model,
            request,
            attemptTimeout(remaining, candidates.length - index),
          );
        } catch (error) {
          lastError = error;
          if (!canTryNextModel(error)) throw error;
          cooldownUntil.set(
            model,
            now() + cooldownFor(error instanceof AiGradingError ? error.status : undefined),
          );
          console.warn(
            `Gemini: ${error instanceof Error ? error.message : error} Пробую следующую модель.`,
          );
        }
      }

      throw (
        lastError ??
        new AiGradingError("provider_error", "Нет доступных моделей Gemini: все на паузе или время вышло.")
      );
    },
  };
}
