import Link from "next/link";
import { Badge } from "@/components/Badge";
import { AnchorButton, Button, LinkButton } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { FileInput, inputClasses, SelectField, TextArea, TextInput } from "@/components/FormFields";
import { AutoSubmitForm } from "@/components/AutoSubmitForm";
import { getT, type TFunction, type TranslationKey } from "@/lib/i18n";
import { isAutoCheckedTask } from "@/lib/tasks";
import { enumKey, SubmissionForTeacher } from "./shared";

export type ReviewFilter = "all" | "pending";

/** Порядок решений на вкладке «Решения». По умолчанию — сначала те, что ждут проверки. */
export type SubmissionSort = "pending-first" | "task" | "student" | "newest";

export const submissionSorts: { value: SubmissionSort; key: TranslationKey }[] = [
  { value: "pending-first", key: "sort.pendingFirst" },
  { value: "task", key: "sort.byTask" },
  { value: "student", key: "sort.byStudent" },
  { value: "newest", key: "sort.newest" },
];

export function getSubmissionSort(value?: string): SubmissionSort {
  return submissionSorts.some((item) => item.value === value) ? (value as SubmissionSort) : "pending-first";
}

/** Сортировка в памяти: список решений группы уже загружен целиком. */
export function sortSubmissions(submissions: SubmissionForTeacher[], sort: SubmissionSort) {
  const byNewest = (a: SubmissionForTeacher, b: SubmissionForTeacher) => b.id - a.id;
  const copy = [...submissions];

  if (sort === "task") {
    return copy.sort((a, b) => a.task.title.localeCompare(b.task.title) || byNewest(a, b));
  }
  if (sort === "student") {
    return copy.sort((a, b) => a.student.name.localeCompare(b.student.name) || byNewest(a, b));
  }
  if (sort === "pending-first") {
    const weight = (item: SubmissionForTeacher) => (item.status === "PENDING" ? 0 : 1);
    return copy.sort((a, b) => weight(a) - weight(b) || byNewest(a, b));
  }
  return copy.sort(byNewest);
}

export function SubmissionsTab({
  submissions,
  groupId,
  reviewFilter,
  sort,
  afterId,
  t,
}: {
  submissions: SubmissionForTeacher[];
  groupId: number;
  reviewFilter: ReviewFilter;
  sort: SubmissionSort;
  afterId: number | null;
  t: TFunction;
}) {
  if (submissions.length === 0) {
    return <EmptyState title={t("sub.emptyTitle")} description={t("sub.emptyDesc")} />;
  }

  const pendingCount = submissions.filter((submission) => submission.status === "PENDING").length;
  const filterChips = (
    <div className="flex gap-2 overflow-x-auto pb-1" aria-label={t("sub.aria")}>
      {[
        { value: "all" as const, label: `${t("sub.all")} (${submissions.length})` },
        { value: "pending" as const, label: `${t("sub.pending")} (${pendingCount})` },
      ].map((chip) => {
        const isActive = chip.value === reviewFilter;
        return (
          <Link
            key={chip.value}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              isActive
                ? "border-navy bg-navy text-white"
                : "border-line bg-white text-ink-soft hover:border-ink/25 hover:text-ink"
            }`}
            href={`/groups/${groupId}?tab=submissions${chip.value === "pending" ? "&filter=pending" : ""}`}
            aria-current={isActive ? "true" : undefined}
          >
            {chip.label}
          </Link>
        );
      })}
    </div>
  );

  // Сортировка — обычная GET-форма: работает без JS и сохраняет текущий фильтр.
  const sortForm = (
    <AutoSubmitForm className="flex items-end gap-2" action={`/groups/${groupId}`}>
      <input type="hidden" name="tab" value="submissions" />
      {reviewFilter === "pending" && <input type="hidden" name="filter" value="pending" />}
      <div className="w-56">
        <SelectField
          label={t("sort.label")}
          name="sort"
          defaultValue={sort}
          options={submissionSorts.map((item) => ({ value: item.value, label: t(item.key) }))}
        />
      </div>
      <noscript>
        <Button variant="secondary" className="shrink-0">
          {t("action.apply")}
        </Button>
      </noscript>
    </AutoSubmitForm>
  );

  if (reviewFilter === "pending") {
    return (
      <section className="space-y-4">
        {filterChips}
        {sortForm}
        <ReviewQueue submissions={submissions} groupId={groupId} afterId={afterId} t={t} />
      </section>
    );
  }

  return (
    <section className="space-y-4">
      {filterChips}
      {sortForm}
      {submissions.map((submission) => {
        const isAutoGraded = isAutoCheckedTask(submission.task);

        const reviewForm = (
          <form
            className="mt-4 grid gap-3"
            action={`/api/submissions/${submission.id}/review`}
            method="post"
          >
            <TextInput
              label={`${t("sub.scoreOfPrefix")} ${submission.task.maxScore}`}
              name="score"
              type="number"
              min={0}
              max={submission.task.maxScore}
              defaultValue={submission.review?.score}
            />
            <TextArea label={t("sub.feedback")} name="feedback" defaultValue={submission.review?.feedback} />
            <Button className="w-fit">{t("sub.saveReview")}</Button>
          </form>
        );

        return (
          <article className={cardClasses} key={submission.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-semibold text-ink">{submission.task.title}</h3>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {submission.student.name} · {t(enumKey("taskType", submission.task.type))}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {isAutoGraded && <Badge tone="emerald">{t("sub.autoCheck")}</Badge>}
                {submission.review && (
                  <Badge tone="emerald">
                    {submission.review.score} / {submission.task.maxScore}
                  </Badge>
                )}
                <Badge tone={submission.status === "REVIEWED" ? "green" : "amber"}>
                  {t(enumKey("status", submission.status))}
                </Badge>
              </div>
            </div>
            {submission.answer && (
              <p className="mt-3 whitespace-pre-wrap rounded-lg bg-paper px-3 py-2 text-sm text-ink">
                {submission.answer}
              </p>
            )}
            {submission.originalFileName && (
              <a
                className="mt-2 inline-block break-all text-sm font-medium text-navy hover:underline"
                href={`/api/submissions/${submission.id}/file`}
              >
                {t("sub.downloadFile")}: {submission.originalFileName}
              </a>
            )}
            {isAutoGraded ? (
              // Балл уже выставлен автоматически — ручная форма спрятана,
              // но остаётся доступной, если учитель хочет скорректировать оценку.
              <details className="mt-4 border-t border-line/70 pt-3">
                <summary className="cursor-pointer text-sm font-medium text-ink-soft hover:text-ink">
                  {t("sub.editManual")}
                </summary>
                {reviewForm}
              </details>
            ) : (
              <div className="mt-4 border-t border-line/70 pt-1">{reviewForm}</div>
            )}
          </article>
        );
      })}
    </section>
  );
}

/**
 * Очередь проверки: показывает по одному непроверенному решению (старые сначала).
 * После сохранения проверки страница возвращается в очередь, и следующее
 * непроверенное оказывается сверху; «Пропустить» листает без оценки.
 */
export function ReviewQueue({
  submissions,
  groupId,
  afterId,
  t,
}: {
  submissions: SubmissionForTeacher[];
  groupId: number;
  afterId: number | null;
  t: TFunction;
}) {
  const pending = submissions
    .filter((submission) => submission.status === "PENDING")
    .sort((a, b) => a.id - b.id);

  if (pending.length === 0) {
    return <EmptyState title={t("queue.allDone")} description={t("queue.allDoneDesc")} />;
  }

  const queue = afterId === null ? pending : pending.filter((submission) => submission.id > afterId);
  const current = queue[0];

  if (!current) {
    return (
      <div className="space-y-4">
        <EmptyState
          title={t("queue.end")}
          description={`${t("queue.endDescPrefix")} (${pending.length}). ${t("queue.endDescSuffix")}`}
        />
        <div className="text-center">
          <LinkButton href={`/groups/${groupId}?tab=submissions&filter=pending`} variant="primary">
            {t("queue.restart")}
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        {t("queue.remaining")}: <span className="font-semibold text-ink">{queue.length}</span>
      </p>
      <article className={cardClasses}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-ink">{current.task.title}</h3>
            <p className="mt-0.5 text-sm text-ink-soft">
              {current.student.name} · {t(enumKey("taskType", current.task.type))}
            </p>
          </div>
          <Badge tone={current.status === "REVIEWED" ? "green" : "amber"}>
            {t(enumKey("status", current.status))}
          </Badge>
        </div>
        {current.answer && (
          <p className="mt-3 whitespace-pre-wrap rounded-lg bg-paper px-3 py-2 text-sm text-ink">
            {current.answer}
          </p>
        )}
        {current.originalFileName && (
          <a
            className="mt-2 inline-block break-all text-sm font-medium text-navy hover:underline"
            href={`/api/submissions/${current.id}/file`}
          >
            {t("sub.downloadFile")}: {current.originalFileName}
          </a>
        )}
        <form
          className="mt-4 grid gap-3 border-t border-line/70 pt-4"
          action={`/api/submissions/${current.id}/review`}
          method="post"
        >
          <input type="hidden" name="filter" value="pending" />
          <TextInput
            label={`${t("sub.scoreOfPrefix")} ${current.task.maxScore}`}
            name="score"
            type="number"
            min={0}
            max={current.task.maxScore}
          />
          <TextArea label={t("sub.feedback")} name="feedback" />
          <div className="flex flex-wrap gap-2">
            <Button className="w-fit">{t("queue.saveNext")}</Button>
            <LinkButton
              href={`/groups/${groupId}?tab=submissions&filter=pending&after=${current.id}`}
              variant="secondary"
            >
              {t("queue.skip")}
            </LinkButton>
          </div>
        </form>
      </article>
    </div>
  );
}
