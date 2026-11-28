"use client";

import type { ReactNode } from "react";

/**
 * GET-форма, которая отправляется сама при смене любого поля (например, выбор сортировки).
 * Без JS остаётся обычной формой: кнопку «Применить» кладём в <noscript>.
 */
export function AutoSubmitForm({
  action,
  className,
  children,
}: {
  action: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <form className={className} method="get" action={action} onChange={(event) => event.currentTarget.requestSubmit()}>
      {children}
    </form>
  );
}
