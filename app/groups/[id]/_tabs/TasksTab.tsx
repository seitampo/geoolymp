import Link from "next/link";
import { AnchorButton, Button, LinkButton } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { FileInput, inputClasses, SelectField, TextArea, TextInput } from "@/components/FormFields";
import { TaskCardsToggle } from "@/components/CollapsibleTaskCard";
import { mapEditorLabels, setModeLabels, taskFieldsLabels } from "@/lib/mapLabels";
import {
  CopyForm,
  TaskCard,
  type TaskWithStudentSubmission,
  type TeacherGroupOption,
} from "@/components/TaskCard";
import { TaskFields } from "@/components/TaskFields";
import { getT, type TFunction, type TranslationKey } from "@/lib/i18n";
import { LibraryTask, createSummaryClasses, enumKey, GroupForPage, matchesSearch } from "./shared";

export type StudentTaskStatus = "not-submitted" | "pending" | "solved";

export type TaskFilter = "all" | StudentTaskStatus;

export const taskFilters: { value: TaskFilter; key: TranslationKey }[] = [
  { value: "all", key: "filter.all" },
  { value: "not-submitted", key: "filter.notSubmitted" },
  { value: "pending", key: "filter.pending" },
  { value: "solved", key: "filter.solved" },
];

/** Статус задачи глазами ученика — тот же порядок приоритетов, что у TaskStatusBadge. */
export function getStudentTaskStatus(task: TaskWithStudentSubmission): StudentTaskStatus {
  const submission = task.submissions[0];

  if (submission?.status === "REVIEWED") {
    return "solved";
  }

  if (submission?.status === "PENDING") {
    return "pending";
  }

  return "not-submitted";
}

export function getStatusFilter(value: string | undefined): TaskFilter {
  return taskFilters.some((filter) => filter.value === value) ? (value as TaskFilter) : "all";
}

/** Поиск по задачам (одна GET-форма). */
export function TaskFiltersForm({
  groupId,
  query,
  statusFilter,
  t,
}: {
  groupId: number;
  query: string;
  statusFilter?: TaskFilter;
  t: TFunction;
}) {
  const keepStatus = statusFilter && statusFilter !== "all" ? statusFilter : null;

  return (
    <form className="grid gap-3" method="get" action={`/groups/${groupId}`} role="search">
      <input type="hidden" name="tab" value="tasks" />
      {keepStatus && <input type="hidden" name="status" value={keepStatus} />}
      <div className="flex flex-wrap gap-2">
        <input
          className={`${inputClasses} min-w-full flex-1 sm:min-w-0`}
          type="search"
          name="q"
          defaultValue={query}
          placeholder={t("search.tasksPlaceholder")}
          aria-label={t("search.tasksPlaceholder")}
        />
        <Button variant="secondary" className="shrink-0">
          {t("action.apply")}
        </Button>
        <LinkButton href={`/groups/${groupId}?tab=tasks`} variant="secondary" className="shrink-0">
          {t("action.reset")}
        </LinkButton>
      </div>
    </form>
  );
}

export function TaskFilterChips({
  groupId,
  active,
  query,
  t,
}: {
  groupId: number;
  active: TaskFilter;
  query: string;
  t: TFunction;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1" aria-label={t("filter.aria")}>
      {taskFilters.map((filter) => {
        const isActive = filter.value === active;
        const params = new URLSearchParams({ tab: "tasks" });
        if (filter.value !== "all") {
          params.set("status", filter.value);
        }
        if (query) {
          params.set("q", query);
        }

        return (
          <Link
            key={filter.value}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              isActive
                ? "border-navy bg-navy text-white"
                : "border-line bg-white text-ink-soft hover:border-ink/25 hover:text-ink"
            }`}
            href={`/groups/${groupId}?${params.toString()}`}
            aria-current={isActive ? "true" : undefined}
          >
            {t(filter.key)}
          </Link>
        );
      })}
    </div>
  );
}

export function TasksTab({
  group,
  isTeacher,
  searchQuery,
  statusFilter,
  teacherGroups,
  libraryTasks,
  trainingTaskIds,
  membersCount,
  t,
}: {
  group: GroupForPage;
  isTeacher: boolean;
  searchQuery: string;
  statusFilter: TaskFilter;
  teacherGroups: TeacherGroupOption[];
  libraryTasks: LibraryTask[];
  trainingTaskIds: Set<number>;
  membersCount: number;
  t: TFunction;
}) {
  const normalizedQuery = searchQuery.toLowerCase();
  const visibleTasks = group.tasks.filter((task) => {
    const matchesStatus =
      isTeacher || statusFilter === "all" || getStudentTaskStatus(task) === statusFilter;
    return matchesStatus && matchesSearch(task, normalizedQuery);
  });
  const hasActiveFilter = Boolean(searchQuery) || (!isTeacher && statusFilter !== "all");

  return (
    <section className="space-y-5">
      {group.tasks.length > 0 && (
        <div className="space-y-3">
          <TaskFiltersForm
            groupId={group.id}
            query={searchQuery}
            statusFilter={isTeacher ? undefined : statusFilter}
            t={t}
          />
          {!isTeacher && (
            <TaskFilterChips
              groupId={group.id}
              active={statusFilter}
              query={searchQuery}
              t={t}
            />
          )}
        </div>
      )}
      {isTeacher && (
        <details className={cardClasses}>
          <summary className="cursor-pointer text-sm font-medium text-ink-soft hover:text-ink">
            {t("task.library")} ({libraryTasks.length})
          </summary>
          <p className="mt-2 text-xs text-ink-mute">{t("task.libraryDesc")}</p>
          {libraryTasks.length === 0 ? (
            <p className="mt-3 text-sm text-ink-mute">{t("task.libraryEmpty")}</p>
          ) : (
            <ul className="mt-2 divide-y divide-line/70">
              {libraryTasks.map((task) => (
                <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={task.id}>
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{task.title}</p>
                    <p className="mt-0.5 text-xs text-ink-mute">
                      {task.group.name} · {t(enumKey("taskType", task.type))}
                    </p>
                  </div>
                  <form action={`/api/tasks/${task.id}/copy`} method="post">
                    <input type="hidden" name="targetGroupId" value={group.id} />
                    <Button variant="secondary" size="sm">
                      {t("action.add")}
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </details>
      )}
      {isTeacher && (
        <details className={cardClasses}>
          <summary className={createSummaryClasses}>
            {t("task.create")}
          </summary>
          <form
            className="mt-4 grid gap-4"
            action={`/api/groups/${group.id}/tasks`}
            method="post"
            encType="multipart/form-data"
          >
          <TextInput label={t("field.title")} name="title" />
          <TextArea label={t("task.condition")} name="description" />
          <TaskFields labels={taskFieldsLabels(t, t("task.image"))} mapLabels={mapEditorLabels(t)} />
            <Button className="w-fit">{t("action.create")}</Button>
          </form>
        </details>
      )}

      {group.tasks.length === 0 ? (
        <EmptyState
          title={t("task.emptyTitle")}
          description={isTeacher ? t("task.emptyTeacher") : t("task.emptyStudent")}
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          title={t("search.noResults")}
          description={hasActiveFilter ? t("search.noTasksFiltered") : t("search.noTasks")}
        />
      ) : (
        <div className="space-y-4">
          {isTeacher && visibleTasks.length > 1 && (
            <TaskCardsToggle expandLabel={t("task.expandAll")} collapseLabel={t("task.collapseAll")} />
          )}
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isTeacher={isTeacher}
              teacherGroups={teacherGroups}
              membersCount={membersCount}
              inTraining={trainingTaskIds.has(task.id)}
              submissionContext={{
                returnTo: `/groups/${group.id}?tab=tasks#task-${task.id}`,
                oneShot: false,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
