import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/Badge";
import { Header } from "@/components/Header";
import { TaskCard } from "@/components/TaskCard";
import { archiveTaskWhere } from "@/lib/archive";
import { getCurrentUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { parseEntityId } from "@/lib/params";
import { prisma } from "@/lib/prisma";

/**
 * Решение задачи из архива. Доступ — по тому же правилу, что и список: задача группы
 * ученика, выдана, не из олимпиады на время. Ответ отправляется обычным маршрутом решений,
 * поэтому автопроверка и предварительная оценка ИИ работают так же, как в занятиях.
 */
export default async function ArchiveTaskPage({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/tasks");

  const taskId = parseEntityId((await params).taskId);
  if (taskId === null) notFound();

  const task = await prisma.task.findFirst({
    where: { id: taskId, ...archiveTaskWhere(user.id) },
    include: {
      group: { select: { name: true } },
      submissions: { where: { studentId: user.id }, include: { review: true } },
    },
  });
  if (!task) notFound();

  const t = await getT();

  return (
    <>
      <Header user={user} />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link
          className="mb-4 inline-flex min-h-10 items-center gap-1 text-sm text-ink-mute transition-colors hover:text-ink"
          href="/archive"
        >
          <span aria-hidden="true">←</span> {t("archive.back")}
        </Link>

        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          {task.tags.map((tag) => (
            <Badge key={tag} tone="emerald">
              {tag}
            </Badge>
          ))}
          <span className="text-xs text-ink-mute">{task.group.name}</span>
        </div>

        <TaskCard
          task={task}
          isTeacher={false}
          teacherGroups={[]}
          membersCount={0}
          submissionContext={{
            returnTo: `/archive/${task.id}`,
            oneShot: false,
            studentId: user.id,
          }}
        />
      </main>
    </>
  );
}
