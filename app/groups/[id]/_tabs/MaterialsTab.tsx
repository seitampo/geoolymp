import { Material, Membership, Review, Role, Submission, Task, TaskSet, User } from "@prisma/client";
import { Badge } from "@/components/Badge";
import { AnchorButton, Button, LinkButton } from "@/components/Button";
import { cardClasses } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { FileInput, inputClasses, SelectField, TextArea, TextInput } from "@/components/FormFields";
import {
  CopyForm,
  TaskCard,
  type TaskWithStudentSubmission,
  type TeacherGroupOption,
} from "@/components/TaskCard";
import { getT, type TFunction, type TranslationKey } from "@/lib/i18n";
import { isPreviewableMaterial, materialTypes } from "@/lib/materials";
import { maxUploadLabel } from "@/lib/uploads";
import { Tab, createSummaryClasses, enumKey, GroupForPage, matchesSearch, formatDate } from "./shared";
import { TaskFilter } from "./TasksTab";

export function SearchForm({
  groupId,
  tab,
  query,
  statusFilter,
  placeholder,
  t,
}: {
  groupId: number;
  tab: Tab;
  query: string;
  statusFilter?: TaskFilter;
  placeholder: string;
  t: TFunction;
}) {
  const keepStatus = statusFilter && statusFilter !== "all" ? statusFilter : null;
  const resetHref = `/groups/${groupId}?tab=${tab}${keepStatus ? `&status=${keepStatus}` : ""}`;

  return (
    <form className="flex flex-col gap-2 sm:flex-row" method="get" action={`/groups/${groupId}`} role="search">
      <input type="hidden" name="tab" value={tab} />
      {keepStatus && <input type="hidden" name="status" value={keepStatus} />}
      <input
        className={`sm:max-w-xs ${inputClasses}`}
        type="search"
        name="q"
        defaultValue={query}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <div className="flex gap-2">
        <Button variant="secondary" className="shrink-0">
          {t("action.find")}
        </Button>
        {query && (
          <LinkButton href={resetHref} variant="secondary" className="shrink-0">
            {t("action.reset")}
          </LinkButton>
        )}
      </div>
    </form>
  );
}

/** Форма «Копировать в группу…» — общая для материалов и задач. */
export function MaterialsTab({
  group,
  isTeacher,
  viewedMaterialIds,
  searchQuery,
  teacherGroups,
  t,
}: {
  group: GroupForPage;
  isTeacher: boolean;
  viewedMaterialIds: Set<number>;
  searchQuery: string;
  teacherGroups: TeacherGroupOption[];
  t: TFunction;
}) {
  const normalizedQuery = searchQuery.toLowerCase();
  const visibleMaterials = group.materials.filter((material) => matchesSearch(material, normalizedQuery));

  return (
    <section className="space-y-5">
      {group.materials.length > 0 && (
        <SearchForm
          groupId={group.id}
          tab="materials"
          query={searchQuery}
          placeholder={t("search.materialsPlaceholder")}
          t={t}
        />
      )}
      {isTeacher && (
        <details className={cardClasses}>
          <summary className={createSummaryClasses}>
            {t("material.add")}
          </summary>
          <form
            className="mt-4 grid gap-4"
            action={`/api/groups/${group.id}/materials`}
            method="post"
            encType="multipart/form-data"
          >
          <TextInput label={t("field.title")} name="title" />
          <TextArea label={t("field.description")} name="description" />
          <MaterialTypeSelect t={t} />
          <TextInput
            label={t("material.url")}
            name="url"
            type="url"
            required={false}
            placeholder={t("material.urlPlaceholder")}
          />
          <FileInput
            label={t("material.file")}
            name="file"
            hint={`${t("material.fileHintPrefix")} ${maxUploadLabel()}`}
          />
            <Button className="w-fit">{t("action.add")}</Button>
          </form>
        </details>
      )}

      {group.materials.length === 0 ? (
        <EmptyState
          title={t("material.emptyTitle")}
          description={isTeacher ? t("material.emptyTeacher") : t("material.emptyStudent")}
        />
      ) : visibleMaterials.length === 0 ? (
        <EmptyState title={t("search.noResults")} description={t("search.noMaterialsDesc")} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleMaterials.map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              isTeacher={isTeacher}
              viewed={viewedMaterialIds.has(material.id)}
              teacherGroups={teacherGroups}
              t={t}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function MaterialCard({
  material,
  isTeacher,
  viewed,
  teacherGroups,
  t,
}: {
  material: Material;
  isTeacher: boolean;
  viewed: boolean;
  teacherGroups: TeacherGroupOption[];
  t: TFunction;
}) {
  const materialTypeBadge =
    material.type === "LINK" || material.type === "TEXT"
      ? t(enumKey("materialType", `${material.type}_badge`))
      : t(enumKey("materialType", material.type));
  // Открытие и скачивание идут через API даже для ссылок (роут редиректит на url):
  // так фиксируется отметка «изучено» для прогресса ученика.
  const openHref = `/api/materials/${material.id}/file?open=1`;
  const downloadHref = `/api/materials/${material.id}/download`;
  // У текстового материала нет ни файла, ни ссылки — кнопки «Открыть/Скачать» не нужны.
  const hasContent = Boolean(material.url ?? material.filePath);

  return (
    <article className={cardClasses}>
      {isPreviewableMaterial(material.type) && material.filePath && (
        <div className="mb-4 h-44 overflow-hidden rounded-lg border border-line bg-paper">
          {material.type === "IMAGE" ? (
            <img
              className="h-full w-full object-cover"
              src={`/api/materials/${material.id}/file`}
              alt={material.title}
              loading="lazy"
            />
          ) : (
            <iframe className="h-full w-full" src={`/api/materials/${material.id}/file`} title={material.title} />
          )}
        </div>
      )}
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-ink">{material.title}</h3>
        <div className="flex flex-wrap justify-end gap-1.5">
          {!isTeacher && viewed && <Badge tone="green">{t("material.studied")}</Badge>}
          <Badge>{materialTypeBadge}</Badge>
        </div>
      </div>
      <p className="mt-1 text-sm text-ink-soft">{material.description}</p>
      <div className="mt-3 space-y-0.5 text-xs text-ink-mute">
        <p>{t("material.uploadedAt")}: {formatDate(material.uploadedAt)}</p>
        {material.originalFileName && (
          <p className="break-all">{t("material.fileName")}: {material.originalFileName}</p>
        )}
      </div>
      {hasContent && (
        <div className="mt-4 flex flex-wrap gap-2">
          <AnchorButton href={openHref} variant="primary" size="sm" newTab>
            {t("action.open")}
          </AnchorButton>
          <AnchorButton href={downloadHref} variant="secondary" size="sm">
            {t("action.download")}
          </AnchorButton>
        </div>
      )}
      {!isTeacher && !hasContent && !viewed && (
        <form className="mt-4" action={`/api/materials/${material.id}/viewed`} method="post">
          <Button variant="secondary" size="sm">
            {t("material.markStudied")}
          </Button>
        </form>
      )}
      {isTeacher && (
        <details className="mt-4 border-t border-line/70 pt-3">
          <summary className="cursor-pointer text-sm font-medium text-ink-soft hover:text-ink">
            {t("action.edit")}
          </summary>
          <form
            className="mt-4 grid gap-3"
            action={`/api/materials/${material.id}/update`}
            method="post"
            encType="multipart/form-data"
          >
            <TextInput label={t("field.title")} name="title" defaultValue={material.title} />
            <TextArea label={t("field.description")} name="description" defaultValue={material.description} />
            <MaterialTypeSelect defaultValue={material.type} t={t} />
            <TextInput
              label={t("material.url")}
              name="url"
              type="url"
              required={false}
              defaultValue={material.url ?? ""}
              placeholder={t("material.urlPlaceholder")}
            />
            <FileInput label={t("material.newFile")} name="file" />
            <Button className="w-fit">{t("action.save")}</Button>
          </form>
          <form
            className="mt-3"
            action={`/api/materials/${material.id}/delete`}
            method="post"
            data-confirm={t("material.deleteConfirm")}
          >
            <Button variant="danger" size="sm">
              {t("action.delete")}
            </Button>
          </form>
          <CopyForm
            action={`/api/materials/${material.id}/copy`}
            teacherGroups={teacherGroups}
            currentGroupId={material.groupId}
          />
        </details>
      )}
    </article>
  );
}

export function MaterialTypeSelect({ defaultValue, t }: { defaultValue?: string; t: TFunction }) {
  return (
    <SelectField
      label={t("material.typeLabel")}
      name="type"
      defaultValue={defaultValue ?? "TEXT"}
      options={materialTypes.map((type) => ({ value: type.value, label: t(enumKey("materialType", type.value)) }))}
    />
  );
}
