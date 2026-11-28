import { Role } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { redirectWithError, redirectWithSuccess } from "@/lib/formResponse";
import { getT, type TranslationKey } from "@/lib/i18n";
import { validateNickname } from "@/lib/nickname";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** Ученик сохраняет свой ник и настройку «скрыть профиль». */
export async function POST(request: NextRequest) {
  const t = await getT();
  const user = await getCurrentUserFromRequest(request);

  if (!user || user.role !== Role.STUDENT) {
    return NextResponse.json({ error: "Нет доступа." }, { status: 403 });
  }

  const formData = await request.formData();
  const check = validateNickname(String(formData.get("nickname") ?? ""));
  const hidden = formData.get("hidden") === "1";

  if (!check.ok) {
    return redirectWithError(
      request,
      "/profile",
      t(`profile.err.${check.error}` as TranslationKey),
    );
  }

  // Ник уникален без учёта регистра: «Аян» и «аян» — один и тот же ник.
  const taken = await prisma.user.findFirst({
    where: {
      id: { not: user.id },
      nickname: { equals: check.value, mode: "insensitive" },
    },
    select: { id: true },
  });
  if (taken) {
    return redirectWithError(request, "/profile", t("profile.err.taken"));
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { nickname: check.value, profileHidden: hidden },
    });
  } catch (error) {
    // Два ученика одновременно заняли один ник: уникальный индекс не даст записать второго.
    if ((error as { code?: string }).code === "P2002") {
      return redirectWithError(request, "/profile", t("profile.err.taken"));
    }
    throw error;
  }

  return redirectWithSuccess(request, "/profile", t("profile.saved"));
}
