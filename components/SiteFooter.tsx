import Link from "next/link";
import { aiGradingEnabled } from "@/lib/ai/service";
import { getT } from "@/lib/i18n";
import { authorContact, authorName } from "@/lib/site";

/**
 * Подвал на всех страницах: название, автор, политика конфиденциальности, контакт.
 * Автор и контакт задаются переменными NEXT_PUBLIC_AUTHOR_NAME / NEXT_PUBLIC_AUTHOR_CONTACT,
 * чтобы менять их без правки кода; пока не заданы, блок автора не показывается.
 */
export async function SiteFooter() {
  const t = await getT();
  const name = authorName();
  const contact = authorContact();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-line bg-white/60">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-ink-mute sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-medium text-ink-soft">
            © {year} Olympic Meridian
          </p>
          <p>{t("footer.tagline")}</p>
          {name && (
            <p>
              {t("footer.author")}: <span className="text-ink-soft">{name}</span>
            </p>
          )}
          {aiGradingEnabled() && <p>{t("footer.ai")}</p>}
        </div>
        <nav
          className="flex flex-wrap gap-x-5 gap-y-2 sm:justify-end"
          aria-label={t("footer.nav")}
        >
          <Link
            className="inline-flex min-h-8 items-center transition-colors hover:text-ink"
            href="/privacy"
          >
            {t("footer.privacy")}
          </Link>
          {contact && (
            <a
              className="inline-flex min-h-8 items-center transition-colors hover:text-ink"
              href={contact.href}
              {...(contact.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {t("footer.contact")}
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
}
