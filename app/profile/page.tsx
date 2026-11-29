import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { ErrorBanner, SuccessBanner } from "@/components/ErrorBanner";
import { TextInput } from "@/components/FormFields";
import { Header } from "@/components/Header";
import { loadArchive, weakTopics } from "@/lib/archive";
import { getCurrentUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { NICKNAME_MAX } from "@/lib/nickname";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // Ники и профили есть только у учеников; учителя видят настоящие имена.
  if (user.role !== "STUDENT") redirect("/dashboard");

  const { error, ok } = await searchParams;
  const t = await getT();

  // «Что западает»: видит только сам ученик. Темы берутся из тем задач, а ошибки из проверенных решений.
  const archive = await loadArchive(user.id);
  const weak = weakTopics(archive);
  const hasGraded = archive.some(
    (item) => item.status === "solved" || item.status === "partial" || item.status === "wrong",
  );

  return (
    <>
      <Header user={user} />
      <main className="mx-auto max-w-xl px-4 py-8 sm:px-6">
        <Link
          className="mb-4 inline-flex min-h-10 items-center gap-1 text-sm text-ink-mute transition-colors hover:text-ink"
          href="/dashboard"
        >
          <span aria-hidden="true">←</span> {t("ach.toDashboard")}
        </Link>
        <h1 className="font-heading text-xl font-semibold tracking-tight text-ink">
          {t("profile.title")}
        </h1>
        <p className="mt-1 text-sm text-ink-soft">{t("profile.realName")}: {user.name}</p>

        <div className="mt-5">
          <ErrorBanner message={error} />
          <SuccessBanner message={ok} />
        </div>

        <section className={`${cardClasses} mb-6`}>
          <h2 className="font-heading text-[15px] font-semibold text-ink">
            {t("profile.weakTitle")}
          </h2>
          <p className="mt-0.5 text-xs text-ink-mute">{t("profile.weakHint")}</p>
          {weak.length > 0 ? (
            <ul className="mt-3 divide-y divide-line/70">
              {weak.map((topic) => (
                <li
                  key={topic.tag}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{topic.tag}</p>
                    <p className="text-xs text-ink-mute">
                      {t("profile.weakMistakes")} {topic.mistakes} {t("stats.of")} {topic.attempted}
                    </p>
                  </div>
                  <Link
                    className="inline-flex min-h-9 items-center text-sm font-medium text-navy hover:underline"
                    href={`/archive?tag=${encodeURIComponent(topic.tag)}&status=retry`}
                  >
                    {t("profile.weakRepeat")} →
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">
              {hasGraded ? t("profile.weakNone") : t("profile.weakEmpty")}
            </p>
          )}
        </section>

        <form
          className={`${cardClasses} grid gap-4`}
          action="/api/profile"
          method="post"
        >
          <div>
            <TextInput
              label={t("profile.nickname")}
              name="nickname"
              defaultValue={user.nickname ?? ""}
              placeholder="Aizhan_07"
              maxLength={NICKNAME_MAX}
            />
            <p className="mt-1.5 text-xs text-ink-mute">
              {t("profile.nicknameHint")}
            </p>
          </div>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              name="hidden"
              value="1"
              defaultChecked={user.profileHidden}
              className="mt-1 h-4 w-4"
            />
            <span>
              <span className="block text-sm font-medium text-ink">
                {t("profile.hide")}
              </span>
              <span className="block text-xs text-ink-mute">
                {t("profile.hideHint")}
              </span>
            </span>
          </label>
          <Button className="w-fit">{t("profile.save")}</Button>
        </form>
      </main>
    </>
  );
}
