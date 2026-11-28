import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { parseEntityId } from "@/lib/params";
import { canOpenGroup } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { isTaskIssued } from "@/lib/lessonAccess";

import { hasTrainingAttemptForTask, isTaskInTrainingSet } from "@/lib/training";
import { readUploadedFile } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUserFromRequest(request);
  const { id } = await params;
  const taskId = parseEntityId(id);

  if (!user) {
    return NextResponse.json({ error: "Нет доступа." }, { status: 403 });
  }

  if (taskId === null) {
    return NextResponse.json(
      { error: "Изображение не найдено." },
      { status: 404 },
    );
  }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { group: true },
  });
  if (user.role === "STUDENT" && !(await isTaskIssued(taskId)))
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!task || !task.imagePath) {
    return NextResponse.json(
      { error: "Изображение не найдено." },
      { status: 404 },
    );
  }

  if (!(await canOpenGroup(user.id, task.groupId))) {
    return NextResponse.json(
      { error: "Изображение не найдено." },
      { status: 404 },
    );
  }

  // Картинку тренировочной задачи ученик видит только начав тренировку —
  // иначе условие можно подсмотреть перебором id до старта.
  if (
    task.group.teacherId !== user.id &&
    (await isTaskInTrainingSet(task.id)) &&
    !(await hasTrainingAttemptForTask(user.id, task.id))
  ) {
    return NextResponse.json(
      { error: "Изображение не найдено." },
      { status: 404 },
    );
  }

  const image = await readUploadedFile(task.imagePath);
  if (!image) {
    return NextResponse.json(
      { error: "Изображение не найдено." },
      { status: 404 },
    );
  }

  return new NextResponse(image, {
    headers: {
      "Content-Type": getImageContentType(task.originalImageName ?? ""),
      "X-Content-Type-Options": "nosniff",
      // Файл приватный (только в браузере пользователя), но не меняется за минуты:
      // без кэша каждая картинка заново шла в R2 и в базу при каждом заходе на страницу.
      "Cache-Control": "private, max-age=300",
    },
  });
}

function getImageContentType(fileName: string) {
  const lowerName = fileName.toLowerCase();

  if (lowerName.endsWith(".png")) return "image/png";
  if (lowerName.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}
