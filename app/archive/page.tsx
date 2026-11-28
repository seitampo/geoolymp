import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { inputClasses } from "@/components/FormFields";
import { Header } from "@/components/Header";
import {
  filterArchive,
  loadArchive,
  paginate,
  parseArchiveStatus,
  tagCounts,
  type ArchiveStatusFilter,
} from "@/lib/archive";
import { getCurrentUser } from "@/lib/auth";
import { getT, type TranslationKey } from "@/lib/i18n";
import type { StudentTaskStatus } from "@/lib/taskStatus";

const STATUS_LABEL: Record<StudentTaskStatus, TranslationKey> = {
  "not-submitted": "taskStatus.notSubmitted",
  pending: "taskStatus.pending",
  solved: "taskStatus.solved",
  partial: "taskStatus.partial",
  wrong: "taskStatus.wrong",
};

const STATUS_TONE: Record<StudentTaskStatus, "green" | "amber" | "red" | "gray"> = {
  "not-submitted": "gray",
  pending: "amber",
  solved: "green",
  partial: "amber",
  wrong: "red",
};

const STATUS_CHIPS: { value: ArchiveStatusFilter; key: TranslationKey }[] = [
  { value: "all", key: "archive.statusAll" },
  { value: "new", key: "archive.statusNew" },
  { value: "retry", key: "archive.statusRetry" },
  { value: "solved", key: "archive.statusSolved" },
];

const MAX_TOPIC_CHIPS = 30;

function href(params: { q?: string; tag?: string; status?: string; page?: number }) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.tag) search.set("tag", params.tag);
  if (params.status && params.status !== "all") search.set("status", params.status);
  if (params.page && params.page > 1) search.set("page", String(params.page));
  const query = search.toString();
  return "/archive" + (query ? "?" + query : "");
}

function chipClasses(active: boolean) {
  return `inline-flex min-h-9 items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
    active
      ? "border-navy bg-navy text-white"
      : "border-line bg-white text-ink-soft hover:border-ink/25 hover:text-ink"
  }`;
}

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; status?: string; page?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // Архив — для учеников; учитель работает с задачами в «Мои задачи» и занятиях.
  if (user.role !== "STUDENT") redirect("/tasks");

  const query = await searchParams;
  const t = await getT();
  const q = (query.q ?? "").trim().slice(0, 100);
  const tag = (query.tag ?? "").trim().slice(0, 60);
  const status = parseArchiveStatus(query.status);

  const all = await loadArchive(user.id);
  const topics = tagCounts(all);
  const filtered = filterArchive(all, { q, tag, status });
  const paged = paginate(filtered, Number(query.page));

  return (
    <>
      <Header user={user} />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Link
          className="mb-4 inline-flex min-h-10 items-center gap-1 text-sm text-ink-mute transition-colors hover:text-ink"
          href="/dashboard"
        >
          <span aria-hidden="true">←</span> {t("ach.toDashboard")}
        </Link>
        <h1 className="font-heading text-xl font-semibold tracking-tight text-ink">
          {t("archive.title")}
        </h1>
        <p className="mt-1 text-sm text-ink-soft">{t("archive.subtitle")}</p>

        {all.length === 0 ? (
          <div className="mt-6">
            <EmptyState title={t("archive.title")} description={t("archive.emptyAll")} />
          </div>
        ) : (
          <>
            <form
              className="mt-5 flex flex-col gap-2 sm:flex-row"
              method="get"
              action="/archive"
              role="search"
            >
              {tag && <input type="hidden" name="tag" value={tag} />}
              {status !== "all" && <input type="hidden" name="status" value={status} />}
              <input
                className={`${inputClasses} sm:max-w-sm`}
                type="search"
                name="q"
                defaultValue={q}
                placeholder={t("archive.search")}
                aria-label={t("archive.search")}
              />
              <Button variant="secondary" className="shrink-0">
                {t("action.find")}
              </Button>
            </form>

            {topics.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2" aria-label={t("task.tags")}>
                <Link className={chipClasses(!tag)} href={href({ q, status })}>
                  {t("archive.allTopics")}
                </Link>
                {topics.slice(0, MAX_TOPIC_CHIPS).map((topic) => (
                  <Link
                    key={topic.tag}
                    className={chipClasses(tag.toLocaleLowerCase("ru") === topic.tag.toLocaleLowerCase("ru"))}
                    href={href({ q, tag: topic.tag, status })}
                  >
                    {topic.tag} · {topic.count}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              {STATUS_CHIPS.map((chip) => (
                <Link
                  key={chip.value}
                  className={chipClasses(chip.value === status)}
                  href={href({ q, tag, status: chip.value })}
                  aria-current={chip.value === status ? "true" : undefined}
                >
                  {t(chip.key)}
                </Link>
              ))}
            </div>

            <p className="mt-4 text-sm text-ink-mute">
              {t("archive.found")}: {filtered.length}
            </p>

            {filtered.length === 0 ? (
              <div className="mt-3">
                <EmptyState title={t("archive.title")} description={t("archive.empty")} />
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                {paged.items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/archive/${item.id}`}
                    className={`${cardClasses} block transition hover:border-navy/40 hover:shadow-md`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="font-semibold text-ink">{item.title}</h2>
                      <Badge tone={STATUS_TONE[item.status]}>
                        {t(STATUS_LABEL[item.status])}
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-soft">
                      {item.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {item.tags.map((value) => (
                        <Badge key={value} tone="emerald">
                          {value}
                        </Badge>
                      ))}
                      <span className="text-xs text-ink-mute">
                        {item.groupName} · {t("taskCard.maxScore")}: {item.maxScore}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {paged.pages > 1 && (
              <nav
                className="mt-6 flex items-center justify-between gap-3 text-sm"
                aria-label={t("archive.page")}
              >
                {paged.page > 1 ? (
                  <Link
                    className="inline-flex min-h-10 items-center text-navy"
                    href={href({ q, tag, status, page: paged.page - 1 })}
                  >
                    ← {t("archive.prev")}
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-ink-mute">
                  {t("archive.page")} {paged.page} / {paged.pages}
                </span>
                {paged.page < paged.pages ? (
                  <Link
                    className="inline-flex min-h-10 items-center text-navy"
                    href={href({ q, tag, status, page: paged.page + 1 })}
                  >
                    {t("archive.next")} →
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </>
        )}
      </main>
    </>
  );
}
