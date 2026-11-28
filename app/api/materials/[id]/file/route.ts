import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { canOpenGroup } from "@/lib/permissions";
import { recordMaterialView } from "@/lib/materials";
import { parseEntityId } from "@/lib/params";
import { prisma } from "@/lib/prisma";
import { contentDisposition, readUploadedFile } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUserFromRequest(request);
  const { id } = await params;
  const materialId = parseEntityId(id);

  if (!user) {
    return NextResponse.json({ error: "Нет доступа." }, { status: 403 });
  }

  if (materialId === null) {
    return NextResponse.json({ error: "Материал не найден." }, { status: 404 });
  }

  const material = await prisma.material.findUnique({
    where: { id: materialId },
  });
  if (
    !material ||
    (user.role === "STUDENT" && !material.isPublished) ||
    !(await canOpenGroup(user.id, material.groupId))
  ) {
    return NextResponse.json({ error: "Материал не найден." }, { status: 404 });
  }

  // Прогресс отмечаем только по явному клику «Открыть» (?open=1): этот же роут
  // используется для миниатюр PDF/изображений, которые грузятся сами при рендере вкладки.
  if (
    user.role === "STUDENT" &&
    request.nextUrl.searchParams.get("open") === "1"
  ) {
    await recordMaterialView(material.id, user.id);
  }

  if (material.url) {
    return NextResponse.redirect(material.url);
  }

  if (!material.filePath) {
    return NextResponse.json({ error: "Файл не найден." }, { status: 404 });
  }

  const file = await readUploadedFile(material.filePath);
  if (!file) {
    return NextResponse.json({ error: "Файл не найден." }, { status: 404 });
  }

  return new NextResponse(file, {
    headers: {
      "Content-Type": getContentType(material.originalFileName ?? ""),
      "Content-Disposition": contentDisposition(
        "inline",
        material.originalFileName ?? "material",
      ),
      "X-Content-Type-Options": "nosniff",
      // Файл приватный (только в браузере пользователя), но не меняется за минуты:
      // без кэша каждая картинка заново шла в R2 и в базу при каждом заходе на страницу.
      "Cache-Control": "private, max-age=300",
    },
  });
}

function getContentType(fileName: string) {
  const lowerName = fileName.toLowerCase();

  if (lowerName.endsWith(".pdf")) return "application/pdf";
  if (lowerName.endsWith(".png")) return "image/png";
  if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg"))
    return "image/jpeg";
  if (lowerName.endsWith(".webp")) return "image/webp";
  if (lowerName.endsWith(".docx")) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (lowerName.endsWith(".pptx")) {
    return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
  }
  if (lowerName.endsWith(".zip")) return "application/zip";

  return "application/octet-stream";
}
