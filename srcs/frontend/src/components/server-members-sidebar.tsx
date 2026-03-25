"use client";

import { BanMemberDialog } from "@/components/ban-member-dialog";
import { KickMemberDialog } from "@/components/kick-member-dialog";
import { BannedMemberItem, MemberItem } from "@/components/member-item";
import { PromoteMemberDialog } from "@/components/promote-member-dialog";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/ui/sidebar";
import { Label } from "@/components/ui/typography";
import useBanMember from "@/hooks/servers/use-ban-member";
import useBannedMembers from "@/hooks/servers/use-banned-members";
import useKickMember from "@/hooks/servers/use-kick-member";
import usePromoteMember from "@/hooks/servers/use-promote-member";
import useServerMembers from "@/hooks/servers/use-server-members";
import { useServerMembersRealtime } from "@/hooks/servers/use-server-members-realtime";
import useUnbanMember from "@/hooks/servers/use-unban-member";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useServerRemoved } from "@/hooks/servers/use-server-removed";
import { ServerAccessDenied } from "@/components/server-access-denied";
import { useSocketStore } from "@/lib/socket-store";
import { ServerMember } from "@/types/server";
import { IconChevronRight } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type Filter = "all" | "online" | "offline" | "banned";

type ServerMembersSidebarProps = {
  serverId: string;
};

export function ServerMembersSidebar({ serverId }: ServerMembersSidebarProps) {
  const t = useTranslations("server");
  const [isOpen, setIsOpen] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [kickTarget, setKickTarget] = useState<ServerMember | null>(null);
  const [banTarget, setBanTarget] = useState<ServerMember | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<ServerMember | null>(null);

  const { user } = useRequireAuth();
  const isAdmin = useIsAdmin(serverId);
  const isRemoved = useServerRemoved(serverId);
  const presences = useSocketStore((s) => s.presences);
  const { data: members = [] } = useServerMembers(serverId);
  useServerMembersRealtime(serverId);

  console.log("members: ", members);

  const { data: bannedMembers = [] } = useBannedMembers(serverId);
  const { submit: kick, isPending: isKicking } = useKickMember(serverId, {
    onSuccess: () => setKickTarget(null),
  });
  const { submit: ban, isPending: isBanning } = useBanMember(serverId, {
    onSuccess: () => setBanTarget(null),
  });
  const { submit: promote, isPending: isPromoting } = usePromoteMember(
    serverId,
    {
      onSuccess: () => setPromoteTarget(null),
    },
  );
  const { submit: unban, isPending: isUnbanning } = useUnbanMember(serverId);

  const isPending = isKicking || isBanning || isPromoting;

  const filtered = members.filter((m) => {
    if (filter === "online") return presences.get(m.id) === "online";
    if (filter === "offline") return presences.get(m.id) !== "online";
    return true;
  });

  const memberFilters: Filter[] = ["all", "online", "offline"];
  if (isAdmin) memberFilters.push("banned");

  if (!user) return null;

  if (isRemoved) return <ServerAccessDenied />;

  return (
    <div className="flex">
      {isOpen && (
        <div className="bg-base-100 flex w-60 shrink-0 flex-col gap-3 overflow-y-auto">
          <Sidebar.Header
            title={t("members")}
            actions={
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setIsOpen(false)}
              >
                <IconChevronRight size={16} />
              </Button>
            }
          />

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
                  canModerate={
                    isAdmin &&
                    member.id !== user.id &&
                    member.role !== "admin" &&
                    member.role !== "owner"
                  }
                  isPending={isPending}
                  onKick={() => setKickTarget(member)}
                  onBan={() => setBanTarget(member)}
                  onPromote={() => setPromoteTarget(member)}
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
        member={kickTarget}
        open={kickTarget !== null}
        onOpenChange={(open) => {
          if (!open) setKickTarget(null);
        }}
        onConfirm={() => kickTarget && kick(kickTarget.id)}
        isPending={isKicking}
      />
      <BanMemberDialog
        member={banTarget}
        open={banTarget !== null}
        onOpenChange={(open) => {
          if (!open) setBanTarget(null);
        }}
        onConfirm={() => banTarget && ban(banTarget.id)}
        isPending={isBanning}
      />
      <PromoteMemberDialog
        member={promoteTarget}
        open={promoteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setPromoteTarget(null);
        }}
        onConfirm={() => promoteTarget && promote(promoteTarget.id)}
        isPending={isPromoting}
      />
    </div>
  );
}
