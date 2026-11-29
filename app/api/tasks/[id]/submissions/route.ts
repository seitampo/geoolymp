import { Role } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { redirectWithError, redirectWithSuccess } from "@/lib/formResponse";
import { pickFeedback } from "@/lib/ai/feedback";
import { detectFeedbackLanguage, isSameAnswer } from "@/lib/ai/grading";
import { isAiGradable, tryAiGrade } from "@/lib/ai/service";
import { getLocale, getT } from "@/lib/i18n";
import { parseEntityId } from "@/lib/params";
import { canOpenGroup } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { isTaskIssued } from "@/lib/lessonAccess";
import {
  autoCheckAnswer,
  isAutoGradedTask,
  isMapTask,
  normalizeMultipleChoiceAnswer,
  parseMapPoint,
  parseTaskOptions,
  scoreMultipleChoice,
} from "@/lib/tasks";
import { isTaskInTrainingSet } from "@/lib/training";
import {
  deleteUploadedFile,
  hasStorageRoom,
  isAllowedImageFileName,
  isUploadTooLarge,
  maxUploadLabel,
  saveUploadedFile,
  storageLimitLabel,
} from "@/lib/uploads";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getT();
  const user = await getCurrentUserFromRequest(request);
  const { id } = await params;
  const taskId = parseEntityId(id);

  if (!user || user.role !== Role.STUDENT) {
    return NextResponse.json({ error: "Нет доступа." }, { status: 403 });
  }

  if (taskId === null) {
    return NextResponse.json({ error: "Задача не найдена." }, { status: 404 });
  }

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (user.role === "STUDENT" && !(await isTaskIssued(taskId)))
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  // Задача из чужой группы для ученика не существует.
  if (!task || !(await canOpenGroup(user.id, task.groupId))) {
    return NextResponse.json({ error: "Задача не найдена." }, { status: 404 });
  }

  const formData = await request.formData();
  // Форма из подборки передаёт returnTo (куда вернуться) и once=1 (контест: один ответ).
  const backTo = safeReturnTo(
    String(formData.get("returnTo") ?? ""),
    task.groupId,
  );
  const submitOnce = String(formData.get("once") ?? "") === "1";

  // Тренировочные задачи решаются только внутри попытки (/api/training/*):
  // обычная отправка раскрыла бы правильный ответ автопроверкой до тренировки.
  if (await isTaskInTrainingSet(task.id)) {
    return redirectWithError(request, backTo, t("err.taskOnlyTraining"));
  }

  const selectedAnswers = formData
    .getAll("answer")
    .map((value) => String(value));
  const answer =
    task.type === "MULTIPLE_CHOICE"
      ? normalizeMultipleChoiceAnswer(selectedAnswers)
      : String(formData.get("answer") ?? "").trim();
  const file = formData.get("file");

  const oldSubmission = await prisma.submission.findUnique({
    where: { taskId_studentId: { taskId, studentId: user.id } },
  });

  // В подборке (контест) переотправка недоступна: задача решается один раз.
  if (submitOnce && oldSubmission) {
    return redirectWithError(request, backTo, t("err.oneShotResubmit"));
  }

  // Для задач с вариантами принимаем только ответы из списка — иначе прямой POST
  // мог бы записать произвольную строку и сломать автопроверку.
  if (isAutoGradedTask(task.type)) {
    const options = parseTaskOptions(task.options);
    const givenAnswers =
      task.type === "MULTIPLE_CHOICE"
        ? selectedAnswers.map((value) => value.trim()).filter(Boolean)
        : answer
          ? [answer]
          : [];

    if (
      givenAnswers.length === 0 ||
      givenAnswers.some((value) => !options.includes(value))
    ) {
      return redirectWithError(request, backTo, t("err.selectAnswerOption"));
    }
  }

  if (isMapTask(task.type) && parseMapPoint(answer) === null) {
    return redirectWithError(request, backTo, t("err.mapPointStudent"));
  }

  if (file instanceof File && isUploadTooLarge(file.size)) {
    return redirectWithError(
      request,
      backTo,
      `${t("err.fileTooBig")} ${maxUploadLabel()}.`,
    );
  }

  if (
    task.type === "IMAGE_UPLOAD" &&
    file instanceof File &&
    file.size > 0 &&
    !isAllowedImageFileName(file.name)
  ) {
    return redirectWithError(request, backTo, t("err.imageFormat"));
  }

  if (
    file instanceof File &&
    file.size > 0 &&
    !(await hasStorageRoom(file.size))
  ) {
    return redirectWithError(
      request,
      backTo,
      `${t("err.storagePre")} (${storageLimitLabel()})${t("err.storageTeacherPost")}`,
    );
  }

  if (
    (task.type === "IMAGE_UPLOAD" || task.type === "FILE_UPLOAD") &&
    !(file instanceof File && file.size > 0) &&
    !oldSubmission?.filePath
  ) {
    return redirectWithError(request, backTo, t("err.answerContent"));
  }

  // Текстовый ответ не изменился: ничего не пересчитываем и заново в ИИ не отправляем,
  // показываем то, что уже есть (оценку ИИ или учителя).
  if (
    oldSubmission &&
    isAiGradable(task.type) &&
    isSameAnswer(answer, oldSubmission.answer) &&
    !(file instanceof File && file.size > 0)
  ) {
    const existing = await prisma.review.findUnique({
      where: { submissionId: oldSubmission.id },
    });
    if (request.headers.get("accept")?.includes("application/json"))
      return NextResponse.json({
        ok: true,
        review: existing
          ? {
              score: existing.score,
              feedback: pickFeedback(
                existing,
                detectFeedbackLanguage(answer, task.description, await getLocale()),
              ),
              aiScored: existing.aiScored,
              aiNoReference: existing.aiNoReference,
            }
          : null,
        maxScore: task.maxScore,
      });
    return redirectWithSuccess(request, backTo, t("ok.answerSubmitted"));
  }

  const savedFile =
    file instanceof File && file.size > 0
      ? await saveUploadedFile(file, "submissions")
      : null;

  if (!answer && !savedFile && !oldSubmission?.filePath) {
    return redirectWithError(request, backTo, t("err.answerContent"));
  }

  // Автопроверка (варианты и картозадачи): балл выставляется сразу при отправке,
  // учителю такие решения вручную проверять не нужно. Для MULTIPLE_CHOICE —
  // частичный балл по олимпиадной схеме (верные минус лишние), для остальных
  // типов — всё или ничего.
  const verdict = autoCheckAnswer(task, answer);
  let autoReview: { score: number; feedback: string } | null = null;

  if (verdict !== null) {
    if (verdict) {
      autoReview = {
        score: task.maxScore,
        feedback: t("feedback.autoCorrect"),
      };
    } else if (task.type === "MULTIPLE_CHOICE" && task.correctAnswer) {
      const partial = scoreMultipleChoice(
        answer,
        task.correctAnswer,
        task.maxScore,
      );
      const extraNote =
        partial.extra > 0
          ? `, ${t("feedback.autoPartialExtra")} ${partial.extra}`
          : "";
      autoReview = {
        score: partial.score,
        feedback: `${t("feedback.autoPartialPre")} ${partial.hit}/${partial.total}${extraNote}.`,
      };
    } else {
      autoReview = { score: 0, feedback: t("feedback.autoWrong") };
    }
  }

  // ИИ-проверка текстовых ответов: предварительная оценка, которую ученик видит сразу.
  // Решение при этом остаётся «на проверке»: учитель подтверждает или правит оценку.
  // Если ИИ выключен, не уверен или сбоит, ничего не меняется — ответ ждёт учителя, как раньше.
  let aiReview: {
    score: number;
    feedback: string;
    feedbackKk: string;
    aiScored: true;
    aiNoReference: boolean;
  } | null = null;

  if (!autoReview && isAiGradable(task.type)) {
    const group = await prisma.group.findUnique({
      where: { id: task.groupId },
      select: { teacherId: true },
    });
    const grade = group
      ? await tryAiGrade({
          teacherId: group.teacherId,
          task: {
            description: task.description,
            correctAnswer: task.correctAnswer,
            maxScore: task.maxScore,
            type: task.type,
          },
          answer,
        })
      : null;

    if (grade) {
      aiReview = {
        score: grade.score,
        feedback: grade.feedback,
        feedbackKk: grade.feedbackKk,
        aiScored: true,
        aiNoReference: grade.noReference,
      };
    }
  }

  // Если ученик отправляет ответ повторно, старая проверка больше не актуальна.
  await prisma.$transaction(async (transaction) => {
    if (oldSubmission) {
      await transaction.review.deleteMany({
        where: { submissionId: oldSubmission.id },
      });
    }

    const submission = await transaction.submission.upsert({
      where: { taskId_studentId: { taskId, studentId: user.id } },
      update: {
        answer,
        status: autoReview ? "REVIEWED" : "PENDING",
        filePath: savedFile?.filePath ?? oldSubmission?.filePath,
        originalFileName:
          savedFile?.originalFileName ?? oldSubmission?.originalFileName,
      },
      create: {
        taskId,
        studentId: user.id,
        answer,
        status: autoReview ? "REVIEWED" : "PENDING",
        filePath: savedFile?.filePath,
        originalFileName: savedFile?.originalFileName,
      },
    });

    if (autoReview) {
      await transaction.review.create({
        data: { submissionId: submission.id, ...autoReview },
      });
    } else if (aiReview) {
      await transaction.review.create({
        data: { submissionId: submission.id, ...aiReview },
      });
    }

    if (savedFile && oldSubmission?.filePath) {
      await deleteUploadedFile(oldSubmission.filePath);
    }
  });

  if (request.headers.get("accept")?.includes("application/json"))
    return NextResponse.json({
      ok: true,
      review: aiReview
        ? {
            ...aiReview,
            // Комментарий ИИ приходит на двух языках; показываем на языке ответа или интерфейса.
            feedback: pickFeedback(
              aiReview,
              detectFeedbackLanguage(answer, task.description, await getLocale()),
            ),
          }
        : autoReview,
      maxScore: task.maxScore,
    });
  return redirectWithSuccess(request, backTo, t("ok.answerSubmitted"));
}

/**
 * Куда вернуть ученика после отправки. Разрешаем только внутренние пути группы
 * (страница подборки или вкладка задач) — защита от open redirect.
 */
function safeReturnTo(value: string, groupId: number): string {
  if (
    value.startsWith("/groups/" + groupId + "?") ||
    value === "/groups/" + groupId ||
    value.startsWith("/groups/" + groupId + "/sets/")
  ) {
    return value;
  }
  return `/groups/${groupId}?tab=tasks`;
}
