import { Material, Membership, Review, Role, Submission, Task, TaskSet, User } from "@prisma/client";
import {
  CopyForm,
  TaskCard,
  type TaskWithStudentSubmission,
  type TeacherGroupOption,
} from "@/components/TaskCard";
import { getT, type TFunction, type TranslationKey } from "@/lib/i18n";

export type Tab = "materials" | "tasks" | "sets" | "submissions" | "members";

export type LibraryTask = Task & { group: { name: string } };

/** Заголовок раскрывающейся формы «Создать…» — выглядит как кнопка, а не как текст. */
export const createSummaryClasses =
  "inline-flex cursor-pointer list-none items-center gap-2 rounded-md bg-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-deep [&::-webkit-details-marker]:hidden";

/** Ключ перевода для значения enum (тип задачи, статус, уровень, тип материала). */
export function enumKey(prefix: string, value: string): TranslationKey {
  return `${prefix}.${value}` as TranslationKey;
}

export type GroupForPage = {
  id: number;
  name: string;
  description: string;
  inviteCode: string;
  materials: Material[];
  tasks: TaskWithStudentSubmission[];
  taskSets: (TaskSet & { _count: { items: number } })[];
  memberships: (Membership & {
    user: { id: number; name: string; submissions: { review: { score: number } | null }[] };
  })[];
};

export type SubmissionForTeacher = Submission & {
  student: User;
  task: Task;
  review: Review | null;
};

export function matchesSearch(item: { title: string; description: string }, normalizedQuery: string) {
  if (!normalizedQuery) {
    return true;
  }

  return (
    item.title.toLowerCase().includes(normalizedQuery) ||
    item.description.toLowerCase().includes(normalizedQuery)
  );
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("ru-RU").format(date);
}
