import assert from "node:assert/strict";
import test from "node:test";
import {
  filterArchive,
  mergeArchiveDuplicates,
  paginate,
  parseArchiveStatus,
  tagCounts,
  type ArchiveItem,
  type RawArchiveRow,
} from "../lib/archive";
import { parseTags } from "../lib/tags";

const row = (over: Partial<RawArchiveRow> & { id: number }): RawArchiveRow => ({
  title: "Озеро",
  description: "Крупнейшее озеро",
  type: "TEXT",
  maxScore: 5,
  tags: [],
  groupName: "Группа",
  status: "not-submitted",
  fingerprint: `fp-${over.id}`,
  ...over,
});

test("tags: split by comma, trim, drop a leading #, dedupe ignoring case, cap at 5", () => {
  assert.deepEqual(parseTags(" Климат, #Рельеф ;климат\nНаселение  экономика "), [
    "Климат",
    "Рельеф",
    "Население экономика",
  ]);
  assert.deepEqual(parseTags("a,b,c,d,e,f,g"), ["a", "b", "c", "d", "e"]);
  assert.deepEqual(parseTags(" , ;; "), []);
  assert.equal(parseTags("x".repeat(80))[0].length, 30);
});

test("copies of one task are shown once with the best status and merged topics", () => {
  const items = mergeArchiveDuplicates([
    row({ id: 1, fingerprint: "same", status: "not-submitted", tags: ["Климат"] }),
    row({ id: 7, fingerprint: "same", status: "solved", tags: ["климат", "Рельеф"] }),
    row({ id: 9, fingerprint: "other", status: "wrong" }),
  ]);
  assert.equal(items.length, 2);
  const same = items.find((item) => item.id === 7);
  assert.ok(same, "the copy the student actually solved represents the group");
  assert.equal(same.status, "solved");
  assert.deepEqual(same.tags, ["Климат", "Рельеф"]);
  assert.equal(items.some((item) => item.id === 1), false);
  assert.deepEqual(items.map((item) => item.id), [9, 7], "newest first");
});

test("with equal statuses the lowest id represents the group, and no fingerprint leaks out", () => {
  const [item] = mergeArchiveDuplicates([
    row({ id: 5, fingerprint: "same" }),
    row({ id: 3, fingerprint: "same" }),
  ]);
  assert.equal(item.id, 3);
  assert.equal("fingerprint" in item, false);
});

const items: ArchiveItem[] = [
  { id: 1, title: "Озеро Балхаш", description: "Где находится", type: "TEXT", maxScore: 5, tags: ["Гидрография"], groupName: "A", status: "solved" },
  { id: 2, title: "Климат степи", description: "Объясните климат", type: "TEXT", maxScore: 5, tags: ["Климат"], groupName: "A", status: "wrong" },
  { id: 3, title: "Горы", description: "Тянь-Шань", type: "TEXT", maxScore: 5, tags: ["Рельеф", "климат"], groupName: "B", status: "not-submitted" },
  { id: 4, title: "Реки", description: "Иртыш", type: "TEXT", maxScore: 5, tags: [], groupName: "B", status: "partial" },
];

test("filters: by topic (ignoring case), by text and by status", () => {
  assert.deepEqual(filterArchive(items, { q: "", tag: "КЛИМАТ", status: "all" }).map((i) => i.id), [2, 3]);
  assert.deepEqual(filterArchive(items, { q: "тянь", tag: "", status: "all" }).map((i) => i.id), [3]);
  assert.deepEqual(filterArchive(items, { q: "", tag: "", status: "new" }).map((i) => i.id), [3]);
  assert.deepEqual(filterArchive(items, { q: "", tag: "", status: "retry" }).map((i) => i.id), [2, 4]);
  assert.deepEqual(filterArchive(items, { q: "", tag: "", status: "solved" }).map((i) => i.id), [1]);
  assert.equal(filterArchive(items, { q: "", tag: "", status: "all" }).length, 4);
});

test("topic counts merge spellings and sort by popularity", () => {
  const counts = tagCounts(items);
  assert.deepEqual(counts[0], { tag: "Климат", count: 2 });
  assert.equal(counts.length, 3);
});

test("status filter parsing falls back to all; pagination clamps the page", () => {
  assert.equal(parseArchiveStatus("solved"), "solved");
  assert.equal(parseArchiveStatus("whatever"), "all");
  assert.equal(parseArchiveStatus(undefined), "all");

  const many = Array.from({ length: 45 }, (_, i) => i);
  assert.deepEqual(
    { page: paginate(many, 3).page, pages: paginate(many, 3).pages, count: paginate(many, 3).items.length },
    { page: 3, pages: 3, count: 5 },
  );
  assert.equal(paginate(many, 99).page, 3);
  assert.equal(paginate(many, -4).page, 1);
  assert.equal(paginate([], 1).pages, 1);
});

import { weakTopics } from "../lib/archive";

const item = (id: number, status: ArchiveItem["status"], tags: string[]): ArchiveItem => ({
  id, title: `t${id}`, description: "", type: "TEXT", maxScore: 5, tags, groupName: "A", status,
});

test("weak topics: only checked tasks count and only topics with at least one mistake are listed", () => {
  const result = weakTopics([
    item(1, "wrong", ["Климат"]),
    item(2, "partial", ["Климат", "Рельеф"]),
    item(3, "solved", ["Климат"]),
    item(4, "solved", ["Рельеф"]),
    item(5, "solved", ["Реки"]),
    item(6, "not-submitted", ["Реки"]),
    item(7, "pending", ["Реки"]),
    item(8, "wrong", []),
  ]);
  assert.deepEqual(result, [
    { tag: "Климат", mistakes: 2, attempted: 3 },
    { tag: "Рельеф", mistakes: 1, attempted: 2 },
  ]);
});

test("weak topics: ties are broken by the share of mistakes, spellings merge, and the list is capped", () => {
  // «Реки»: 1 ошибка из 1; «Горы»: 1 ошибка из 3 — при равенстве числа ошибок выше доля.
  const tied = weakTopics([
    item(1, "wrong", ["Реки"]),
    item(2, "wrong", ["горы"]),
    item(3, "solved", ["Горы"]),
    item(4, "solved", ["Горы"]),
  ]);
  assert.deepEqual(tied.map((t) => t.tag), ["Реки", "горы"]);
  assert.equal(tied[1].attempted, 3, "«горы» and «Горы» are one topic");

  const many = Array.from({ length: 8 }, (_, i) => item(i, "wrong", [`Тема ${i}`]));
  assert.equal(weakTopics(many).length, 5);
  assert.equal(weakTopics(many, 2).length, 2);
  assert.deepEqual(weakTopics([]), []);
});
