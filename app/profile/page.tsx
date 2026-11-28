import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { ErrorBanner, SuccessBanner } from "@/components/ErrorBanner";
import { TextInput } from "@/components/FormFields";
import { Header } from "@/components/Header";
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
