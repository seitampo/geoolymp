import { Role } from "@prisma/client";
import { NextRequest, NextResponse, after } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { redirectAfterPost } from "@/lib/formResponse";
import { parseEntityId } from "@/lib/params";
import { prisma } from "@/lib/prisma";
import { aiGradeAttempt } from "@/lib/ai/attempt";
import { finalizeTrainingAttempt } from "@/lib/training";

// Фоновая ИИ-оценка (after) выполняется в рамках этого лимита.
export const maxDuration = 60;

/** Досрочное завершение тренировки учеником. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUserFromRequest(request);
  const { id } = await params;
  const attemptId = parseEntityId(id);

  if (!user || user.role !== Role.STUDENT) {
    return NextResponse.json({ error: "Нет доступа." }, { status: 403 });
  }

  if (attemptId === null) {
    return NextResponse.json({ error: "Попытка не найдена." }, { status: 404 });
  }

  const attempt = await prisma.trainingAttempt.findUnique({
    where: { id: attemptId },
    include: { set: true },
  });

  if (!attempt || attempt.studentId !== user.id) {
    return NextResponse.json({ error: "Попытка не найдена." }, { status: 404 });
  }

  // ИИ оценивает текстовые ответы один раз — когда попытка завершена именно сейчас.
  // ИИ оценивает текстовые ответы в фоне: ученик сразу видит результат попытки.
  if (await finalizeTrainingAttempt(attempt.id)) {
    const attemptId = attempt.id;
    after(() => aiGradeAttempt(attemptId));
  }

  return redirectAfterPost(request, `/groups/${attempt.set.groupId}/sets/${attempt.setId}/training`);
}
