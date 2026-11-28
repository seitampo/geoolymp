import Link from "next/link";
import { Badge } from "@/components/Badge";
import { AnchorButton, Button, LinkButton } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { FileInput, inputClasses, SelectField, TextArea, TextInput } from "@/components/FormFields";
import { mapEditorLabels, setModeLabels, taskFieldsLabels } from "@/lib/mapLabels";
import { SetModeFields } from "@/components/SetModeFields";
import { getT, type TFunction, type TranslationKey } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { getTrainingTaskIds, notInTrainingSetFilter } from "@/lib/training";
import { createSummaryClasses, GroupForPage } from "./shared";

/** Прогресс ученика по подборке: для карточки на вкладке «Подборки». */
export type SetProgress = { status: "none" | "ongoing" | "done"; solved: number; total: number };

/**
 * Сборник: «решено» — задача с проверенным решением на балл > 0 (как на странице подборки).
 * Олимпиада: не начата / идёт попытка / попытка завершена.
 */
export async function getStudentSetProgress(group: GroupForPage, studentId: number) {
  const progress = new Map<number, SetProgress>();
  if (group.taskSets.length === 0) {
    return progress;
  }

  const [items, submissions, attempts, quarantined] = await Promise.all([
    prisma.taskSetItem.findMany({ where: { set: { groupId: group.id } }, select: { setId: true, taskId: true } }),
    prisma.submission.findMany({
      where: { studentId, task: { groupId: group.id } },
      select: { taskId: true, review: { select: { score: true } } },
    }),
    prisma.trainingAttempt.findMany({
      where: { studentId, set: { groupId: group.id } },
      select: { setId: true, finishedAt: true },
    }),
    getTrainingTaskIds(group.id),
  ]);
  const solvedTaskIds = new Set(
    submissions.filter((entry) => entry.review && entry.review.score > 0).map((entry) => entry.taskId),
  );

  for (const set of group.taskSets) {
    if (set.trainingMinutes !== null) {
      const attempt = attempts.find((entry) => entry.setId === set.id);
      progress.set(set.id, {
        status: !attempt ? "none" : attempt.finishedAt ? "done" : "ongoing",
        solved: 0,
        total: set._count.items,
      });
      continue;
    }

    const taskIds = items
      .filter((item) => item.setId === set.id && !quarantined.has(item.taskId))
      .map((item) => item.taskId);
    const solved = taskIds.filter((taskId) => solvedTaskIds.has(taskId)).length;
    progress.set(set.id, {
      status: taskIds.length > 0 && solved === taskIds.length ? "done" : solved > 0 ? "ongoing" : "none",
      solved,
      total: taskIds.length,
    });
  }

  return progress;
}

/** Тематические подборки задач группы. */
export function SetsTab({
  group,
  isTeacher,
  setProgress,
  t,
}: {
  group: GroupForPage;
  isTeacher: boolean;
  setProgress: Map<number, SetProgress>;
  t: TFunction;
}) {
  return (
    <section className="space-y-5">
      {isTeacher && (
        <details className={cardClasses}>
          <summary className={createSummaryClasses}>
            {t("set.create")}
          </summary>
          <form className="mt-4 grid gap-4" action={`/api/groups/${group.id}/sets`} method="post">
          <TextInput label={t("field.title")} name="title" placeholder={t("set.titlePlaceholder")} />
          <TextArea label={t("field.description")} name="description" placeholder={t("set.descPlaceholder")} />
          <SetModeFields labels={setModeLabels(t)} />
            <Button className="w-fit">{t("set.createButton")}</Button>
          </form>
        </details>
      )}

      {group.taskSets.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {group.taskSets.map((set) => (
            <Link
              key={set.id}
              className={`${cardClasses} block transition hover:border-navy/40 hover:shadow-md`}
              href={`/groups/${group.id}/sets/${set.id}`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-ink">{set.title}</h3>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {set.trainingMinutes !== null ? (
                    <Badge tone="amber">
                      {t("set.modeOlympiad")} · {set.trainingMinutes} {t("set.minShort")}
                    </Badge>
                  ) : (
                    <Badge tone="gray">{t("set.modeCollection")}</Badge>
                  )}
                  <Badge tone="emerald">
                    {t("set.tasksBadge")}: {set._count.items}
                  </Badge>
                </div>
              </div>
              <p className="mt-1 text-sm text-ink-soft">{set.description}</p>
              {(() => {
                const progress = setProgress.get(set.id);
                if (!progress) {
                  return null;
                }
                return (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {progress.status === "done" ? (
                      <Badge tone="green">{t("set.statusDone")}</Badge>
                    ) : progress.status === "ongoing" ? (
                      <Badge tone="amber">{t("set.statusOngoing")}</Badge>
                    ) : (
                      <Badge tone="gray">{t("set.statusNone")}</Badge>
                    )}
                    {set.trainingMinutes === null && progress.total > 0 && (
                      <span className="text-xs text-ink-mute">
                        {t("setPage.solvedOf")} {progress.solved} {t("stats.of")} {progress.total}
                      </span>
                    )}
                  </div>
                );
              })()}
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title={t("set.emptyTitle")}
          description={isTeacher ? t("set.emptyTeacher") : t("set.emptyStudent")}
        />
      )}
    </section>
  );
}
