import type { GradingLanguage } from "./grading";

/**
 * Какой текст комментария показать. ИИ присылает комментарий сразу на двух языках (один запрос),
 * а выбор языка делается при показе: казахский — если ответ или интерфейс казахские и казахский
 * текст есть, иначе русский. Комментарий учителя (feedbackKk пуст) показывается как есть.
 */
export function pickFeedback(
  review: { feedback: string; feedbackKk?: string | null },
  language: GradingLanguage,
) {
  return language === "kk" && review.feedbackKk?.trim()
    ? review.feedbackKk
    : review.feedback;
}
