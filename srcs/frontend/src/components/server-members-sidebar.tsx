"use client";

import { BannedMemberItem, MemberItem } from "@/components/member-item";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/typography";
import { Sidebar } from "@/components/ui/sidebar";
import useBannedMembers from "@/hooks/servers/use-banned-members";
import useBanMember from "@/hooks/servers/use-ban-member";
import useKickMember from "@/hooks/servers/use-kick-member";
import usePromoteMember from "@/hooks/servers/use-promote-member";
import useServerMembers from "@/hooks/servers/use-server-members";
import useUnbanMember from "@/hooks/servers/use-unban-member";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { ServerMember } from "@/types/server";
import { IconChevronRight, IconLoader2 } from "@tabler/icons-react";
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
  const [banTarget, setBanTarget] = useState<ServerMember | null>(null);

  const { user } = useRequireAuth();
  const isAdmin = useIsAdmin(serverId);
  const { data: members = [] } = useServerMembers(serverId);
  const { data: bannedMembers = [] } = useBannedMembers(serverId);
  const { submit: kick, isPending: isKicking } = useKickMember(serverId);
  const { submit: ban, isPending: isBanning } = useBanMember(serverId, {
    onSuccess: () => setBanTarget(null),
  });
  const { submit: promote, isPending: isPromoting } = usePromoteMember(serverId);
  const { submit: unban, isPending: isUnbanning } = useUnbanMember(serverId);

  const isPending = isKicking || isBanning || isPromoting;

  const filtered = members.filter((m) => {
    if (filter === "online") return m.status === "online";
    if (filter === "offline") return m.status === "offline";
    return true;
  });

  const memberFilters: Filter[] = ["all", "online", "offline"];
  if (isAdmin) memberFilters.push("banned");

  if (!user) return null;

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
                <Label.Sm className="text-base-500 px-2 py-1">{t("noBannedMembers")}</Label.Sm>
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
                    isAdmin && member.id !== user.id && member.role !== "admin" && member.role !== "owner"
                  }
                  isPending={isPending}
                  onKick={() => kick(member.id)}
                  onBan={() => setBanTarget(member)}
                  onPromote={() => promote(member.id)}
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

      <Dialog
        open={banTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isBanning) setBanTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("banMember")}</DialogTitle>
            <DialogDescription>
              {t("banMemberDescription", {
                username: banTarget?.username ?? "",
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost" disabled={isBanning}>
                {t("cancel")}
              </Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={isBanning}
              onClick={() => banTarget && ban(banTarget.id)}
            >
              {isBanning ? (
                <div className="animate-spin">
                  <IconLoader2 size={16} />
                </div>
              ) : (
                t("banMember")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
