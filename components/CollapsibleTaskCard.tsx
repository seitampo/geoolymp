"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Сворачиваемая карточка задачи для учителя: в свёрнутом виде — заголовок, бейджи и
 * одна строка условия. Раскрывается кликом; при переходе по якорю `#task-ID`
 * (возврат после сохранения/удаления разбора) раскрывается сама.
 */
export function CollapsibleTaskCard({
  id,
  className,
  summary,
  preview,
  children,
}: {
  id: string;
  className?: string;
  summary: ReactNode;
  /** Короткая строка условия, видна только когда карточка свёрнута. */
  preview: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function openIfTargeted() {
      if (window.location.hash === `#${id}` && ref.current) {
        ref.current.open = true;
      }
    }
    openIfTargeted();
    window.addEventListener("hashchange", openIfTargeted);
    return () => window.removeEventListener("hashchange", openIfTargeted);
  }, [id]);

  return (
    <details ref={ref} id={id} data-task-card className={`group ${className ?? ""}`}>
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <div className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-xs text-ink-mute transition-transform group-open:rotate-90"
          >
            ▶
          </span>
          <div className="min-w-0 flex-1">
            {summary}
            <p className="mt-1 line-clamp-1 text-sm text-ink-soft group-open:hidden">{preview}</p>
          </div>
        </div>
      </summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

/** «Развернуть все / Свернуть все» для списка карточек задач. */
export function TaskCardsToggle({ expandLabel, collapseLabel }: { expandLabel: string; collapseLabel: string }) {
  function setAll(open: boolean) {
    document.querySelectorAll<HTMLDetailsElement>("details[data-task-card]").forEach((el) => {
      el.open = open;
    });
  }

  const cls =
    "rounded-md border border-ink/25 bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink/50 hover:bg-paper";

  return (
    <div className="flex gap-2">
      <button type="button" className={cls} onClick={() => setAll(true)}>
        {expandLabel}
      </button>
      <button type="button" className={cls} onClick={() => setAll(false)}>
        {collapseLabel}
      </button>
    </div>
  );
}
