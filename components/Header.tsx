import Link from "next/link";
import { User } from "@prisma/client";
import { Button } from "@/components/Button";
import { Compass } from "@/components/Compass";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getLocale, getT } from "@/lib/i18n";

export async function Header({ user }: { user: User }) {
  const t = await getT();
  const locale = await getLocale();

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
        <Link
          href="/dashboard"
          aria-label="Olympic Meridian"
          className="flex shrink-0 items-center gap-2 font-heading text-base font-semibold tracking-tight text-ink"
        >
          <Compass className="h-9 w-9" />
          <span className="hidden sm:inline">Olympic Meridian</span>
        </Link>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          {user.role === "STUDENT" && (
            <Link
              href="/achievements"
              className="shrink-0 text-sm font-medium text-ink-soft transition-colors hover:text-navy"
            >
              {t("common.achievements")}
            </Link>
          )}
          <LanguageSwitcher locale={locale} aria={t("lang.aria")} />
          <div className="hidden min-w-0 text-right leading-tight sm:block">
            <p className="truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="text-xs text-ink-mute">
              {user.role === "TEACHER" ? t("common.teacher") : t("common.student")}
            </p>
          </div>
          {/* На телефоне имя не помещается — оставляем инициалы; полное имя и роль в подсказке. */}
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy/10 text-xs font-semibold text-navy sm:hidden"
            title={`${user.name} · ${user.role === "TEACHER" ? t("common.teacher") : t("common.student")}`}
            aria-label={user.name}
          >
            {user.name
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase())
              .join("")}
          </span>
          <form action="/api/auth/logout" method="post">
            <Button variant="secondary" size="sm">
              {t("common.logout")}
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
