export type StudentTaskStatus =
  | "not-submitted"
  | "pending"
  | "solved"
  | "partial"
  | "wrong";

export function studentTaskStatus(
  submission:
    | {
        status: string;
        // aiScored: предварительная оценка ИИ. Она засчитывается сразу (решено, значки, серия),
        // хотя решение остаётся «на проверке» у учителя, пока тот не подтвердит или не исправит.
        review: { score: number; aiScored?: boolean } | null;
      }
    | null
    | undefined,
  maxScore: number,
): StudentTaskStatus {
  if (!submission) return "not-submitted";
  if (!submission.review) return "pending";
  if (submission.status !== "REVIEWED" && !submission.review.aiScored)
    return "pending";
  if (submission.review.score >= maxScore && maxScore > 0) return "solved";
  return submission.review.score > 0 ? "partial" : "wrong";
}
