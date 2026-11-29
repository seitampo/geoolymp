import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/Badge";
import { BadgeGlyph } from "@/components/BadgeGlyph";
import { LinkButton } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { Header } from "@/components/Header";
import { badgeCatalog } from "@/lib/achievements";
import { getCurrentUser } from "@/lib/auth";
import { groupSolvedCounts } from "@/lib/groupSolved";
import { getT, type TranslationKey } from "@/lib/i18n";
import { parseEntityId } from "@/lib/params";
import { canOpenGroup } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

/**
 * Профиль ученика внутри группы: ник, число решённых задач именно в этой группе и значки.
 * Одногруппники видят только ник; настоящее имя видит учитель. Ученик может скрыть профиль.
 */
export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string; userId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id, userId } = await params;
  const groupId = parseEntityId(id);
  const targetId = parseEntityId(userId);

  if (
    groupId === null ||
    targetId === null ||
    !(await canOpenGroup(user.id, groupId))
  ) {
    notFound();
  }

  // Профиль есть только у ученика этой группы.
  const membership = await prisma.membership.findFirst({
    where: { groupId, userId: targetId },
    select: {
      user: {
        select: { id: true, name: true, nickname: true, profileHidden: true },
      },
    },
  });
  if (!membership) notFound();

  const t = await getT();
  const target = membership.user;
  const isTeacher = user.role === "TEACHER";
  const isSelf = user.id === target.id;
  const canSeeDetails = isTeacher || isSelf || !target.profileHidden;
  const nickname = target.nickname ?? t("profile.noNick");

  const [solved, earned] = canSeeDetails
    ? await Promise.all([
        groupSolvedCounts(groupId, [target.id]),
        prisma.earnedBadge.findMany({
          where: { userId: target.id },
          orderBy: { earnedAt: "desc" },
        }),
      ])
    : [new Map<number, number>(), []];

  const catalog = new Map(badgeCatalog.map((badge) => [badge.code, badge]));

  return (
    <>
      <Header user={user} />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Link
          className="mb-4 inline-flex min-h-10 items-center gap-1 text-sm text-ink-mute transition-colors hover:text-ink"
          href={`/groups/${groupId}?tab=members`}
        >
          <span aria-hidden="true">←</span> {t("profile.back")}
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-heading text-xl font-semibold tracking-tight text-ink">
              {nickname}
              {isSelf && (
                <span className="ml-2 text-sm font-normal text-ink-mute">
                  ({t("profile.you")})
                </span>
              )}
            </h1>
            {isTeacher && (
              <p className="mt-1 text-sm text-ink-soft">{target.name}</p>
            )}
          </div>
          {isSelf && (
            <LinkButton href="/profile" variant="secondary" size="sm">
              {t("profile.edit")}
            </LinkButton>
          )}
        </div>

        {!canSeeDetails ? (
          <p className={`${cardClasses} mt-5 text-sm text-ink-soft`}>
            {t("profile.hidden")}
          </p>
        ) : (
          <>
            <section className={`${cardClasses} mt-5`}>
              <p className="text-sm text-ink-soft">
                {t("profile.solvedInGroup")}
              </p>
              <p className="mt-1 text-3xl font-bold text-ink">
                {solved.get(target.id) ?? 0}
              </p>
            </section>

            <section className="mt-5">
              <h2 className="mb-3 font-heading text-[15px] font-semibold text-ink">
                {t("profile.badges")}
              </h2>
              {earned.length === 0 ? (
                <p className="text-sm text-ink-mute">{t("profile.noBadges")}</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {earned.map((badge) => {
                    const def = catalog.get(badge.code);
                    if (!def) return null;
                    return (
                      <article
                        key={badge.code}
                        className={`${cardClasses} flex items-center gap-3`}
                      >
                        <BadgeGlyph
                          family={def.family}
                          className="h-9 w-9 shrink-0 text-gold"
                        />
                        <div className="min-w-0">
                          <h3 className="font-semibold text-ink">
                            {t(`badge.${def.code}.title` as TranslationKey)}
                          </h3>
                          <p className="text-xs text-ink-soft">
                            {t(`badge.${def.code}.desc` as TranslationKey)}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
        {isSelf && !target.nickname && (
          <div className="mt-5">
            <Badge tone="amber">{t("profile.setNickPrompt")}</Badge>
          </div>
        )}
      </main>
    </>
  );
}
