import { AnchorButton, Button, LinkButton } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { getT, type TFunction, type TranslationKey } from "@/lib/i18n";
import { GroupForPage } from "./shared";

export function MembersTab({
  memberships,
  isTeacher,
  groupId,
  t,
}: {
  memberships: GroupForPage["memberships"];
  isTeacher: boolean;
  groupId: number;
  t: TFunction;
}) {
  if (memberships.length === 0) {
    return (
      <EmptyState
        title={t("member.emptyTitle")}
        description={isTeacher ? t("member.emptyTeacher") : undefined}
      />
    );
  }

  return (
    <section className="space-y-4">
      {isTeacher && (
        <div className="flex justify-end">
          <AnchorButton href={`/api/groups/${groupId}/export`} variant="secondary" size="sm">
            {t("member.export")}
          </AnchorButton>
        </div>
      )}
      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="border-b border-line bg-paper text-left text-xs font-medium uppercase tracking-wide text-ink-mute">
              <th className="px-4 py-3">{t("member.student")}</th>
              <th className="px-4 py-3">{t("member.reviewed")}</th>
              <th className="px-4 py-3">{t("member.totalScore")}</th>
              {isTeacher && <th className="px-4 py-3">{t("member.actions")}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {memberships.map((membership) => {
              const reviewed = membership.user.submissions.filter((submission) => submission.review);
              const totalScore = reviewed.reduce(
                (sum, submission) => sum + (submission.review?.score ?? 0),
                0,
              );

              return (
                <tr key={membership.user.id}>
                  <td className="px-4 py-3 font-medium text-ink">{membership.user.name}</td>
                  <td className="px-4 py-3 text-ink-soft">{reviewed.length}</td>
                  <td className="px-4 py-3 text-ink-soft">{totalScore}</td>
                  {isTeacher && (
                    <td className="px-4 py-3">
                      <form
                        action={`/api/memberships/${membership.id}/delete`}
                        method="post"
                        data-confirm={t("member.removeConfirm")}
                      >
                        <Button variant="danger" size="sm">
                          {t("member.remove")}
                        </Button>
                      </form>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </section>
  );
}
