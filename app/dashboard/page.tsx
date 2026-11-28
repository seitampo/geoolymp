import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/Badge";
import { BadgeGlyph } from "@/components/BadgeGlyph";
import { Button } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorBanner, SuccessBanner } from "@/components/ErrorBanner";
import { Header } from "@/components/Header";
import { inputClasses, TextArea, TextInput } from "@/components/FormFields";
import { awardEarnedBadges, badgeCatalog, computeAchievementStats } from "@/lib/achievements";
import { getCurrentUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { error, ok } = await searchParams;
  const t = await getT();

  const isTeacher = user.role === "TEACHER";

  // Достижения ученика: начисляем недостающие значки и показываем сводку с пометкой новых.
  async function loadAchievements() {
    const stats = await computeAchievementStats(user!.id);
    await awardEarnedBadges(user!.id, stats);
    const [earnedCount, unseenCount] = await Promise.all([
      prisma.earnedBadge.count({ where: { userId: user!.id } }),
      prisma.earnedBadge.count({ where: { userId: user!.id, seenAt: null } }),
    ]);
    return { earnedCount, unseenCount, streak: stats.currentStreak };
  }

  // Независимые запросы идут одновременно: каждый — отдельный заход к базе (~100 мс).
  const [groups, newResultRows, pendingRows, achievements] = await Promise.all([
    isTeacher
      ? prisma.group.findMany({ where: { teacherId: user.id }, orderBy: { id: "desc" } })
      : prisma.group.findMany({
          where: { memberships: { some: { userId: user.id } } },
          orderBy: { id: "desc" },
        }),
    // Группы с непросмотренными результатами проверки — для пометки «Новый результат».
    isTeacher
      ? Promise.resolve([])
      : prisma.review.findMany({
          where: { seenByStudentAt: null, submission: { studentId: user.id } },
          select: { submission: { select: { task: { select: { groupId: true } } } } },
        }),
    // Учителю — сколько решений ждёт проверки в каждой группе.
    isTeacher
      ? prisma.submission.findMany({
          where: { status: "PENDING", task: { group: { teacherId: user.id } } },
          select: { task: { select: { groupId: true } } },
        })
      : Promise.resolve([]),
    isTeacher ? Promise.resolve(null) : loadAchievements(),
  ]);

  const groupsWithNewResults = new Set(newResultRows.map((review) => review.submission.task.groupId));
  const pendingByGroup = new Map<number, number>();
  for (const entry of pendingRows) {
    pendingByGroup.set(entry.task.groupId, (pendingByGroup.get(entry.task.groupId) ?? 0) + 1);
  }

  // Форма «Создать группу» / «Вступить в группу».
  const joinOrCreate = (() => {
    const hasGroups = groups.length > 0;
    const summaryClasses =
      "inline-flex cursor-pointer list-none items-center gap-2 rounded-md border border-ink/25 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/50 hover:bg-paper [&::-webkit-details-marker]:hidden";
    const title = user.role === "TEACHER" ? t("dashboard.createGroup") : t("dashboard.joinGroup");
    const form =
      user.role === "TEACHER" ? (
        <form className="mt-4 grid gap-4" action="/api/groups" method="post">
          <TextInput label={t("dashboard.groupName")} name="name" placeholder={t("dashboard.groupNamePlaceholder")} />
          <TextArea label={t("dashboard.groupDesc")} name="description" placeholder={t("dashboard.groupDescPlaceholder")} />
          <Button className="w-fit">{t("dashboard.createGroup")}</Button>
        </form>
      ) : (
        <form className="mt-4 flex max-w-md flex-col gap-2 sm:flex-row" action="/api/groups/join" method="post">
          <input
            className={`flex-1 ${inputClasses}`}
            name="inviteCode"
            aria-label={t("dashboard.joinGroup")}
            placeholder={t("dashboard.joinCodePlaceholder")}
            required
          />
          <Button className="shrink-0">{t("dashboard.join")}</Button>
        </form>
      );

    // Когда группы уже есть, форма уходит вниз и сворачивается: сначала то, ради чего пришли.
    return hasGroups ? (
      <details className={`${cardClasses} mt-8`} open={Boolean(error)}>
        <summary className={summaryClasses}>+ {title}</summary>
        {form}
      </details>
    ) : (
      <section className={`${cardClasses} mb-8`}>
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {form}
      </section>
    );
  })();

  return (
    <>
      <Header user={user} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="mb-6 font-heading text-xl font-semibold tracking-tight text-ink">{t("dashboard.title")}</h1>
        <ErrorBanner message={error} />
        <SuccessBanner message={ok} />

        {groups.length === 0 && joinOrCreate}

        {achievements && (
          <Link
            href="/achievements"
            className={`${cardClasses} mb-8 flex flex-wrap items-center justify-between gap-3 transition hover:border-navy/40 hover:shadow-md`}
          >
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-ink">{t("common.achievements")}</h2>
                {achievements.unseenCount > 0 && (
                  <Badge tone="emerald">
                    {t("dashboard.newBadges")}: {achievements.unseenCount}
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-sm text-ink-soft">
                {t("dashboard.badges")}: {achievements.earnedCount} / {badgeCatalog.length} ·{" "}
                {t("dashboard.streak")} {achievements.streak} {t("dashboard.days")}
              </p>
            </div>
            <BadgeGlyph family="streak" className="h-8 w-8 text-gold" />
          </Link>
        )}

        <h2 className="mb-4 font-heading text-base font-semibold text-ink">{t("dashboard.groups")}</h2>
        {groups.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {groups.map((group) => (
              <Link
                className={`${cardClasses} block transition hover:border-navy/40 hover:shadow-md`}
                href={`/groups/${group.id}`}
                key={group.id}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-ink">{group.name}</h3>
                  {groupsWithNewResults.has(group.id) && <Badge tone="emerald">{t("dashboard.newResult")}</Badge>}
                  {(pendingByGroup.get(group.id) ?? 0) > 0 && (
                    <Badge tone="amber">
                      {t("dashboard.toReview")}: {pendingByGroup.get(group.id)}
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-sm text-ink-soft">{group.description}</p>
                {user.role === "TEACHER" && (
                  <div className="mt-3">
                    <Badge tone="emerald">
                      {t("dashboard.code")}: <span className="font-mono">{group.inviteCode}</span>
                    </Badge>
                  </div>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title={t("dashboard.emptyTitle")}
            description={
              user.role === "TEACHER" ? t("dashboard.emptyTeacher") : t("dashboard.emptyStudent")
            }
          />
        )}

        {groups.length > 0 && joinOrCreate}
      </main>
    </>
  );
}
