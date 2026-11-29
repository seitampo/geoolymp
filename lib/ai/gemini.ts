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
 * Проверенная на живом ключе быстрая модель. Алиас gemini-flash-latest в проверке отвечал 503 и
 * таймаутами, а gemini-2.5-flash новым ключам недоступна (404). Другую модель можно задать через
 * GEMINI_MODEL; список доступных ключу — GET /v1beta/models.
 */
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";
// Модель работает в фоне, ученик её не ждёт: таймаут можно сделать щедрым.
const TIMEOUT_MS = 30_000;

type GeminiOptions = {
  apiKey: string;
  model?: string;
  /** Для тестов. */
  fetchImpl?: typeof fetch;
};

export function createGeminiProvider(options: GeminiOptions): GradingProvider {
  const model = options.model || DEFAULT_GEMINI_MODEL;
  const fetchImpl = options.fetchImpl ?? fetch;

  return {
    async grade(request: GradingRequest): Promise<GradingResult> {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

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
            ? "Gemini не ответил вовремя."
            : "Не удалось обратиться к Gemini.",
        );
      } finally {
        clearTimeout(timer);
      }

      if (!response.ok) {
        throw new AiGradingError(
          "provider_error",
          `Gemini вернул ошибку ${response.status}.`,
        );
      }

      let body: unknown;
      try {
        body = await response.json();
      } catch {
        throw new AiGradingError("invalid_response", "Ответ Gemini не JSON.");
      }

      const text = (
        body as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        }
      )?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("");

      if (!text) {
        throw new AiGradingError("invalid_response", "Gemini вернул пустой ответ.");
      }

      return parseGradingResponse(text, request.maxScore);
    },
  };
}
