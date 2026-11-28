import { Material, Membership, Review, Role, Submission, Task, TaskSet, User } from "@prisma/client";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/Badge";
import { AnchorButton, Button, LinkButton } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { CopyButton } from "@/components/CopyButton";
import { ErrorBanner, SuccessBanner } from "@/components/ErrorBanner";
import { Header } from "@/components/Header";
import { ProgressBar } from "@/components/ProgressBar";
import {
  CopyForm,
  TaskCard,
  type TaskWithStudentSubmission,
  type TeacherGroupOption,
} from "@/components/TaskCard";
import { getCurrentUser } from "@/lib/auth";
import { getT, type TFunction, type TranslationKey } from "@/lib/i18n";
import { parseEntityId } from "@/lib/params";
import { prisma } from "@/lib/prisma";
import { getTrainingTaskIds, notInTrainingSetFilter } from "@/lib/training";
import { Tab, LibraryTask, GroupForPage, SubmissionForTeacher } from "./_tabs/shared";
import { MaterialsTab } from "./_tabs/MaterialsTab";
import { getStatusFilter, TasksTab } from "./_tabs/TasksTab";
import { SetProgress, getStudentSetProgress, SetsTab } from "./_tabs/SetsTab";
import { ReviewFilter, getSubmissionSort, sortSubmissions, SubmissionsTab } from "./_tabs/SubmissionsTab";
import { MembersTab } from "./_tabs/MembersTab";

export default async function GroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    tab?: string;
    error?: string;
    ok?: string;
    q?: string;
    status?: string;
    filter?: string;
    after?: string;
    sort?: string;
  }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const { tab, error, ok, q, status, filter, after, sort } = await searchParams;
  const t = await getT();
  const searchQuery = (q ?? "").trim();
  const statusFilter = getStatusFilter(status);
  const reviewFilter: ReviewFilter = filter === "pending" ? "pending" : "all";
  const afterId = after ? parseEntityId(after) : null;
  const submissionSort = getSubmissionSort(sort);
  const groupId = parseEntityId(id);

  if (groupId === null) {
    notFound();
  }

  const isTeacher = user.role === "TEACHER";
  const activeTab = getActiveTab(tab, user.role);

  // Грузим только то, что нужно текущей вкладке. Каждый запрос к Neon — ~100 мс, а раньше
  // любая вкладка тянула материалы, задачи, подборки и всех участников с их решениями.
  // Ученику материалы и задачи нужны на всех вкладках: полоски прогресса и точка «новый результат».
  const needMaterials = activeTab === "materials" || !isTeacher;
  const needTasks = activeTab === "tasks" || !isTeacher;
  const needSets = activeTab === "sets";
  const needMembers = activeTab === "members";

  // Доступ проверяем прямо в WHERE (учитель группы или участник) — отдельный запрос не нужен.
  const rawGroup = await prisma.group.findFirst({
    where: { id: groupId, OR: [{ teacherId: user.id }, { memberships: { some: { userId: user.id } } }] },
    include: {
      materials: needMaterials ? { orderBy: { uploadedAt: "desc" } } : false,
      tasks: needTasks
        ? {
            orderBy: { id: "asc" },
            // Тренировочные задачи для ученика существуют только внутри тренировки.
            where: user.role === "STUDENT" ? { ...notInTrainingSetFilter } : undefined,
            include: {
              submissions: {
                where: user.role === "STUDENT" ? { studentId: user.id } : undefined,
                include: { review: true },
              },
            },
          }
        : false,
      taskSets: needSets
        ? { orderBy: { id: "asc" }, include: { _count: { select: { items: true } } } }
        : false,
      memberships: needMembers
        ? {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  submissions: {
                    where: { task: { groupId }, status: "REVIEWED" },
                    select: { review: { select: { score: true } } },
                  },
                },
              },
            },
          }
        : false,
    },
  });

  if (!rawGroup) {
    notFound();
  }

  const group = {
    ...rawGroup,
    materials: rawGroup.materials ?? [],
    tasks: rawGroup.tasks ?? [],
    taskSets: rawGroup.taskSets ?? [],
    memberships: rawGroup.memberships ?? [],
  } as unknown as GroupForPage;

  // Остальное не зависит друг от друга — берём одним заходом, а не по очереди.
  const [
    allSubmissions,
    teacherGroups,
    trainingTaskIds,
    libraryTasks,
    membersCount,
    viewedMaterialIds,
    setProgress,
  ] = await Promise.all([
    // Полный список решений нужен только на вкладке «Решения» у учителя.
    isTeacher && activeTab === "submissions"
      ? prisma.submission.findMany({
          where: { task: { groupId } },
          include: { student: true, task: true, review: true },
          orderBy: { id: "desc" },
        })
      : Promise.resolve([] as SubmissionForTeacher[]),
    // Все группы учителя — для выбора, куда копировать задачу или материал.
    isTeacher
      ? prisma.group.findMany({
          where: { teacherId: user.id },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([] as TeacherGroupOption[]),
    // Задачи, занятые в тренировочных подборках, — учителю показываем бейдж-предупреждение.
    isTeacher && activeTab === "tasks" ? getTrainingTaskIds(groupId) : Promise.resolve(new Set<number>()),
    // Библиотека: задачи учителя из других его групп — для переиспользования копией.
    isTeacher && activeTab === "tasks"
      ? prisma.task.findMany({
          where: { group: { teacherId: user.id }, groupId: { not: groupId } },
          include: { group: { select: { name: true } } },
          orderBy: { id: "desc" },
        })
      : Promise.resolve([] as LibraryTask[]),
    // Число учеников — для статистики «сдали X из N» в карточках задач учителя.
    isTeacher && activeTab === "tasks"
      ? prisma.membership.count({ where: { groupId } })
      : Promise.resolve(0),
    // Изученные материалы ученика — для полосок прогресса и отметок «Изучено».
    isTeacher
      ? Promise.resolve(new Set<number>())
      : prisma.materialView
          .findMany({ where: { userId: user.id, material: { groupId } }, select: { materialId: true } })
          .then((views) => new Set(views.map((view) => view.materialId))),
    !isTeacher && activeTab === "sets"
      ? getStudentSetProgress(group, user.id)
      : Promise.resolve(new Map<number, SetProgress>()),
  ]);
  const sortedSubmissions = sortSubmissions(allSubmissions, submissionSort);

  // Непросмотренные результаты проверки — пометки «Новый результат» и точка на вкладке.
  const hasUnseenResults =
    !isTeacher &&
    group.tasks.some((task) => {
      const review = task.submissions[0]?.review;
      return review != null && review.seenByStudentAt === null;
    });

  if (!isTeacher && activeTab === "tasks" && hasUnseenResults) {
    // Ученик открыл вкладку задач: снимаем пометку. Данные для рендера уже загружены,
    // поэтому в этом ответе бейджи ещё видны, а при следующем открытии исчезнут.
    await prisma.review.updateMany({
      where: { seenByStudentAt: null, submission: { studentId: user.id, task: { groupId } } },
      data: { seenByStudentAt: new Date() },
    });
  }

  return (
    <>
      <Header user={user} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <ErrorBanner message={error} />
        <SuccessBanner message={ok} />

        <div className="mb-6">
          <Link
            className="mb-4 inline-flex items-center gap-1 text-sm text-ink-mute transition-colors hover:text-ink"
            href="/dashboard"
          >
            <span aria-hidden="true">←</span> {t("group.back")}
          </Link>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="font-heading text-xl font-semibold tracking-tight text-ink">{group.name}</h1>
              <p className="mt-1 text-sm text-ink-soft">{group.description}</p>
              {isTeacher && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone="emerald">
                    {t("group.inviteCode")}: <span className="font-mono">{group.inviteCode}</span>
                  </Badge>
                  <CopyButton value={group.inviteCode} />
                </div>
              )}
            </div>
            {isTeacher && (
              <form
                className="shrink-0"
                action={`/api/groups/${group.id}/delete`}
                method="post"
                data-confirm={t("task.groupDeleteConfirm")}
              >
                <Button variant="danger" size="sm">
                  {t("group.deleteGroup")}
                </Button>
              </form>
            )}
          </div>
        </div>

        {!isTeacher && <StudentProgress group={group} viewedMaterialIds={viewedMaterialIds} t={t} />}

        <nav className="mb-6 flex flex-wrap gap-2" aria-label={t("group.navAria")}>
          <TabLink groupId={group.id} tab="materials" activeTab={activeTab} label={t("group.tabMaterials")} />
          <TabLink
            groupId={group.id}
            tab="tasks"
            activeTab={activeTab}
            label={t("group.tabTasks")}
            showDot={hasUnseenResults && activeTab !== "tasks"}
            dotTitle={t("group.newResultDot")}
          />
          <TabLink groupId={group.id} tab="sets" activeTab={activeTab} label={t("group.tabSets")} />
          {isTeacher && (
            <TabLink groupId={group.id} tab="submissions" activeTab={activeTab} label={t("group.tabSubmissions")} />
          )}
          <TabLink groupId={group.id} tab="members" activeTab={activeTab} label={t("group.tabMembers")} />
        </nav>

        {activeTab === "materials" && (
          <MaterialsTab
            group={group}
            isTeacher={isTeacher}
            viewedMaterialIds={viewedMaterialIds}
            searchQuery={searchQuery}
            teacherGroups={teacherGroups}
            t={t}
          />
        )}
        {activeTab === "tasks" && (
          <TasksTab
            group={group}
            isTeacher={isTeacher}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            teacherGroups={teacherGroups}
            libraryTasks={libraryTasks}
            trainingTaskIds={trainingTaskIds}
            membersCount={membersCount}
            t={t}
          />
        )}
        {activeTab === "sets" && <SetsTab group={group} isTeacher={isTeacher} setProgress={setProgress} t={t} />}
        {activeTab === "submissions" && isTeacher && (
          <SubmissionsTab
            submissions={sortedSubmissions}
            sort={submissionSort}
            groupId={group.id}
            reviewFilter={reviewFilter}
            afterId={afterId}
            t={t}
          />
        )}
        {activeTab === "members" && (
          <MembersTab memberships={group.memberships} isTeacher={isTeacher} groupId={group.id} t={t} />
        )}
      </main>
    </>
  );
}

function StudentProgress({
  group,
  viewedMaterialIds,
  t,
}: {
  group: GroupForPage;
  viewedMaterialIds: Set<number>;
  t: TFunction;
}) {
  const materialsDone = group.materials.filter((material) => viewedMaterialIds.has(material.id)).length;
  const materialsTotal = group.materials.length;

  const solvedTasks = group.tasks.filter((task) => task.submissions[0]?.status === "REVIEWED").length;
  const tasksTotal = group.tasks.length;

  // Средний балл — по проверенным решениям: среднее отношение балла к максимуму задачи.
  const reviewedRatios = group.tasks
    .map((task) => {
      const review = task.submissions[0]?.review;
      return review && task.maxScore > 0 ? review.score / task.maxScore : null;
    })
    .filter((ratio): ratio is number => ratio !== null);
  const averagePercent =
    reviewedRatios.length > 0
      ? Math.round((reviewedRatios.reduce((sum, ratio) => sum + ratio, 0) / reviewedRatios.length) * 100)
      : null;

  const toPercent = (done: number, total: number) => (total > 0 ? (done / total) * 100 : 0);

  return (
    <section className={`${cardClasses} mb-6`}>
      <h2 className="font-heading text-[15px] font-semibold text-ink">{t("progress.title")}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
            <span className="text-ink-soft">{t("progress.materials")}</span>
            <span className="font-semibold text-ink">
              {materialsDone}/{materialsTotal}
            </span>
          </div>
          <ProgressBar percent={toPercent(materialsDone, materialsTotal)} />
        </div>
        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
            <span className="text-ink-soft">{t("progress.tasksSolved")}</span>
            <span className="font-semibold text-ink">
              {solvedTasks}/{tasksTotal}
            </span>
          </div>
          <ProgressBar percent={toPercent(solvedTasks, tasksTotal)} />
        </div>
        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
            <span className="text-ink-soft">{t("progress.avgScore")}</span>
            <span className="font-semibold text-ink">
              {averagePercent === null ? "—" : `${averagePercent}%`}
            </span>
          </div>
          <ProgressBar percent={averagePercent ?? 0} />
        </div>
      </div>
    </section>
  );
}

function getActiveTab(tab: string | undefined, role: Role): Tab {
  if (tab === "tasks" || tab === "members" || tab === "materials" || tab === "sets") {
    return tab;
  }

  if (role === "TEACHER" && tab === "submissions") {
    return "submissions";
  }

  return "materials";
}

function TabLink({
  groupId,
  tab,
  activeTab,
  label,
  showDot = false,
  dotTitle,
}: {
  groupId: number;
  tab: Tab;
  activeTab: Tab;
  label: string;
  showDot?: boolean;
  dotTitle?: string;
}) {
  const isActive = tab === activeTab;

  return (
    <Link
      className={`inline-flex items-center whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors sm:px-4 ${
        isActive
          ? "bg-navy text-white"
          : "border border-line bg-white text-ink-soft hover:border-ink/25 hover:text-ink"
      }`}
      href={`/groups/${groupId}?tab=${tab}`}
      aria-current={isActive ? "page" : undefined}
    >
      {label}
      {showDot && (
        <span
          className="ml-1.5 inline-block h-2 w-2 rounded-full bg-gold"
          title={dotTitle}
        />
      )}
    </Link>
  );
}
