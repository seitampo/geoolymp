/**
 * Темы задач. Учитель вводит их одной строкой через запятую; по ним ученики ищут задачи
 * в архиве. Регистр при сравнении не учитывается: «Климат» и «климат» — одна тема.
 */

export const MAX_TAGS = 5;
export const MAX_TAG_LENGTH = 30;

export function tagKey(tag: string) {
  return tag.toLocaleLowerCase("ru");
}

export function parseTags(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of raw.split(/[,;\n]/)) {
    const tag = part
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^#+\s*/, "")
      .slice(0, MAX_TAG_LENGTH)
      .trim();
    const key = tagKey(tag);

    if (!tag || seen.has(key)) {
      continue;
    }
    seen.add(key);
    tags.push(tag);

    if (tags.length === MAX_TAGS) {
      break;
    }
  }

  return tags;
}

export function formatTags(tags: string[]) {
  return tags.join(", ");
}
