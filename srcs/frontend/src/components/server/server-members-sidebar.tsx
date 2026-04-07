"use client";

import { BanMemberDialog } from "@/components/server/ban-member-dialog";
import { KickMemberDialog } from "@/components/server/kick-member-dialog";
import { BannedMemberItem, MemberItem } from "@/components/server/member-item";
import { PromoteMemberDialog } from "@/components/server/promote-member-dialog";
import { ServerAccessDenied } from "@/components/server/server-access-denied";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/ui/sidebar";
import { Label } from "@/components/ui/typography";
import { useServerMembersSidebar } from "@/hooks/servers/use-server-members-sidebar";
import { IconChevronRight } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

type ServerMembersSidebarProps = {
  serverId: string;
};

export function ServerMembersSidebar({ serverId }: ServerMembersSidebarProps) {
  const t = useTranslations("server");
  const {
    user,
    isRemoved,
    isAdmin,
    isOpen,
    setIsOpen,
    filter,
    setFilter,
    memberFilters,
    filtered,
    bannedMembers,
    dialog,
    setDialog,
    kick,
    isKicking,
    ban,
    isBanning,
    promote,
    isPromoting,
    unban,
    isUnbanning,
  } = useServerMembersSidebar(serverId);

  if (!user) return null;
  if (isRemoved) return <ServerAccessDenied />;

  return (
    <div className="flex">
      {isOpen && (
        <div className="bg-base-100 flex w-full shrink-0 flex-col gap-3 overflow-y-auto md:w-60">
          <Sidebar.Header title={t("members")} />

          <div className="flex w-full gap-1">
            {memberFilters.map((f) => (
              <Button
                key={f}
                onClick={() => setFilter(f)}
                size={"xs"}
                variant={filter === f ? "secondary" : "ghost"}
                className="flex-1"
              >
                {t(f)}
              </Button>
            ))}
          </div>

          <div className="flex flex-col">
            {filter === "banned" ? (
              bannedMembers.length === 0 ? (
                <Label.Sm className="text-base-500 px-2 py-1">
                  {t("noBannedMembers")}
                </Label.Sm>
              ) : (
                bannedMembers.map((member) => (
                  <BannedMemberItem
                    key={member.id}
                    member={member}
                    isPending={isUnbanning}
                    onUnban={() => unban(member.id)}
                  />
                ))
              )
            ) : (
              filtered.map((member) => (
                <MemberItem
                  key={member.id}
                  member={member}
                  isAdmin={isAdmin}
                  isPending={isKicking || isBanning || isPromoting}
                  onKick={() => setDialog({ type: "kick", member })}
                  onBan={() => setDialog({ type: "ban", member })}
                  onPromote={() => setDialog({ type: "promote", member })}
                />
              ))
            )}
          </div>
        </div>
      )}

      {!isOpen && (
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={() => setIsOpen(true)}
          tooltip={t("members")}
        >
          <IconChevronRight size={14} className="rotate-180" />
        </Button>
      )}

      <KickMemberDialog
        member={dialog?.type === "kick" ? dialog.member : null}
        open={dialog?.type === "kick"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        onConfirm={() => dialog?.type === "kick" && kick(dialog.member.id)}
        isPending={isKicking}
      />
      <BanMemberDialog
        member={dialog?.type === "ban" ? dialog.member : null}
        open={dialog?.type === "ban"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        onConfirm={() => dialog?.type === "ban" && ban(dialog.member.id)}
        isPending={isBanning}
      />
      <PromoteMemberDialog
        member={dialog?.type === "promote" ? dialog.member : null}
        open={dialog?.type === "promote"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        onConfirm={() =>
          dialog?.type === "promote" && promote(dialog.member.id)
        }
        isPending={isPromoting}
      />
    </div>
  );
}
