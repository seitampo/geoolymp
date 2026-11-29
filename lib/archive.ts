import type { TaskType } from "@prisma/client";
import { publishedTaskWhere } from "@/lib/lessonAccess";
import { prisma } from "@/lib/prisma";
import { tagKey } from "@/lib/tags";
import { taskFingerprint } from "@/lib/taskFingerprint";
import { studentTaskStatus, type StudentTaskStatus } from "@/lib/taskStatus";
import { notInTrainingSetFilter } from "@/lib/training";

/**
 * Архив задач ученика: все выданные задачи всех его групп (кроме задач олимпиад на время,
 * они существуют только внутри попытки). Одинаковые копии одной задачи (учитель добавил её
 * в несколько занятий — для каждого создаётся копия) показываются один раз, а статус берётся
 * лучший из всех копий: решил в занятии — в архиве тоже «решено».
 */

export type ArchiveItem = {
  id: number;
  title: string;
  description: string;
  type: TaskType;
  maxScore: number;
  tags: string[];
  groupName: string;
  status: StudentTaskStatus;
};

export type RawArchiveRow = ArchiveItem & { fingerprint: string };

const STATUS_RANK: Record<StudentTaskStatus, number> = {
  "not-submitted": 0,
  wrong: 1,
  pending: 2,
  partial: 3,
  solved: 4,
};

/** Склеивает копии одной задачи: лучший статус, объединённые темы, id ответа ученика. */
export function mergeArchiveDuplicates(rows: RawArchiveRow[]): ArchiveItem[] {
  const groups = new Map<string, RawArchiveRow[]>();
  for (const row of rows) {
    groups.set(row.fingerprint, [...(groups.get(row.fingerprint) ?? []), row]);
  }

  const merged: ArchiveItem[] = [];
  for (const copies of groups.values()) {
    // Представитель — копия с лучшим статусом ученика, при равенстве — с меньшим id.
    const best = [...copies].sort(
      (a, b) => STATUS_RANK[b.status] - STATUS_RANK[a.status] || a.id - b.id,
    )[0];

    const seen = new Set<string>();
    const tags: string[] = [];
    for (const tag of copies.flatMap((copy) => copy.tags)) {
      if (!seen.has(tagKey(tag))) {
        seen.add(tagKey(tag));
        tags.push(tag);
      }
    }

    const { fingerprint: _fingerprint, ...item } = best;
    void _fingerprint;
    merged.push({ ...item, tags });
  }

  // Новые задачи сверху.
  return merged.sort((a, b) => b.id - a.id);
}

export type ArchiveStatusFilter = "all" | "new" | "retry" | "solved";

export type ArchiveFilters = {
  q: string;
  tag: string;
  status: ArchiveStatusFilter;
};

export function parseArchiveStatus(value: string | undefined): ArchiveStatusFilter {
  return value === "new" || value === "retry" || value === "solved"
    ? value
    : "all";
}

export function filterArchive(items: ArchiveItem[], filters: ArchiveFilters) {
  const query = filters.q.trim().toLocaleLowerCase("ru");
  const tag = filters.tag ? tagKey(filters.tag) : "";

  return items.filter((item) => {
    if (tag && !item.tags.some((value) => tagKey(value) === tag)) return false;
    if (
      query &&
      !item.title.toLocaleLowerCase("ru").includes(query) &&
      !item.description.toLocaleLowerCase("ru").includes(query)
    )
      return false;

    if (filters.status === "new") return item.status === "not-submitted";
    if (filters.status === "retry")
      return item.status === "wrong" || item.status === "partial";
    if (filters.status === "solved") return item.status === "solved";
    return true;
  });
}

/** Темы со счётчиками (по убыванию); регистр не различается, показывается первое написание. */
export function tagCounts(items: ArchiveItem[]) {
  const counts = new Map<string, { tag: string; count: number }>();
  for (const item of items) {
    for (const tag of item.tags) {
      const entry = counts.get(tagKey(tag));
      if (entry) entry.count += 1;
      else counts.set(tagKey(tag), { tag, count: 1 });
    }
  }
  return [...counts.values()].sort(
    (a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "ru"),
  );
}

export type WeakTopic = {
  tag: string;
  /** Сколько задач по теме решено с ошибкой или не на полный балл. */
  mistakes: number;
  /** Сколько задач по теме уже проверено (решено, с ошибкой или частично). */
  attempted: number;
};

/**
 * Темы, где у ученика больше всего ошибок: считаются только уже проверенные задачи
 * (неотправленные и ожидающие проверки ничего не говорят о знаниях). Оценка ИИ засчитывается
 * так же, как оценка учителя. Сначала темы с большим числом ошибок, при равенстве — с большей
 * долей ошибок. Темы без единой ошибки не показываются.
 */
export function weakTopics(items: ArchiveItem[], limit = 5): WeakTopic[] {
  const stats = new Map<string, WeakTopic>();

  for (const item of items) {
    if (item.status === "not-submitted" || item.status === "pending") continue;
    for (const tag of item.tags) {
      const key = tagKey(tag);
      const entry = stats.get(key) ?? { tag, mistakes: 0, attempted: 0 };
      entry.attempted += 1;
      if (item.status === "wrong" || item.status === "partial") entry.mistakes += 1;
      stats.set(key, entry);
    }
  }

  return [...stats.values()]
    .filter((entry) => entry.mistakes > 0)
    .sort(
      (a, b) =>
        b.mistakes - a.mistakes ||
        b.mistakes / b.attempted - a.mistakes / a.attempted ||
        a.tag.localeCompare(b.tag, "ru"),
    )
    .slice(0, limit);
}

export const ARCHIVE_PAGE_SIZE = 20;

export function paginate<T>(items: T[], page: number, size = ARCHIVE_PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  return {
    page: current,
    pages,
    items: items.slice((current - 1) * size, current * size),
  };
}

/** Условие «задача доступна ученику в архиве»: группа ученика, выдана, не олимпиада. */
export function archiveTaskWhere(userId: number) {
  return {
    group: { memberships: { some: { userId } } },
    AND: [publishedTaskWhere(), notInTrainingSetFilter],
  };
}

export async function loadArchive(userId: number): Promise<ArchiveItem[]> {
  const tasks = await prisma.task.findMany({
    where: archiveTaskWhere(userId),
    select: {
      id: true,
      title: true,
      description: true,
      type: true,
      maxScore: true,
      tags: true,
      // Поля ниже нужны только для отпечатка (поиска одинаковых копий) и наружу не уходят.
      options: true,
      correctAnswer: true,
      originalImageName: true,
      mapTargetX: true,
      mapTargetY: true,
      mapRadius: true,
      group: { select: { name: true } },
      submissions: {
        where: { studentId: userId },
        select: {
          status: true,
          review: { select: { score: true, aiScored: true } },
        },
      },
    },
  });

  return mergeArchiveDuplicates(
    tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      type: task.type,
      maxScore: task.maxScore,
      tags: task.tags,
      groupName: task.group.name,
      status: studentTaskStatus(task.submissions[0], task.maxScore),
      fingerprint: taskFingerprint(task),
    })),
  );
}
