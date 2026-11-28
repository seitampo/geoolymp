"use client";

/**
 * Страница ошибки вместо белого экрана 500. Чаще всего это «просыпающаяся» база
 * (Neon усыпляет её после простоя) — повторная попытка обычно помогает.
 * Клиентский компонент: язык берём из cookie `locale` вручную.
 */
function currentLocale(): "ru" | "kk" {
  if (typeof document === "undefined") return "ru";
  return /(?:^|;\s*)locale=kk/.test(document.cookie) ? "kk" : "ru";
}

const texts = {
  ru: {
    title: "Что-то пошло не так",
    desc: "Не удалось загрузить страницу. Возможно, сервер ещё просыпается — попробуйте ещё раз.",
    retry: "Попробовать снова",
    home: "В личный кабинет",
  },
  kk: {
    title: "Бірдеңе дұрыс болмады",
    desc: "Бетті жүктеу мүмкін болмады. Сервер әлі оянып жатқан болуы мүмкін — қайталап көріңіз.",
    retry: "Қайталап көру",
    home: "Жеке кабинетке",
  },
};

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const text = texts[currentLocale()];

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink">{text.title}</h1>
      <p className="mt-3 text-ink-soft">{text.desc}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center rounded-md bg-navy px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-deep"
        >
          {text.retry}
        </button>
        <a
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-md border border-ink/25 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/50 hover:bg-paper"
        >
          {text.home}
        </a>
      </div>
    </main>
  );
}
