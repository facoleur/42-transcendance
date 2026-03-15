"use client";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/ui/sidebar";
import { Label } from "@/components/ui/typography";
import { useSendFriendRequest } from "@/hooks/friends/use-add-friend";
import useBanMember from "@/hooks/servers/use-ban-member";
import useKickMember from "@/hooks/servers/use-kick-member";
import useServerMembers from "@/hooks/servers/use-server-members";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { cn } from "@/lib/utils";
import { ServerMember } from "@/types/server";
import {
  IconCheck,
  IconChevronRight,
  IconLoader2,
  IconShieldX,
  IconUserMinus,
  IconUserPlus,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type Filter = "all" | "online" | "offline";

type MemberRowProps = {
  member: ServerMember;
  canModerate: boolean;
  isPending: boolean;
  onKick: () => void;
  onBan: () => void;
  // onSendFriendRequest: () => void;
};

function MemberRow({
  member,
  canModerate,
  isPending,
  onKick,
  onBan,
  // onSendFriendRequest,
}: MemberRowProps) {
  const t = useTranslations("server");

  const { user } = useRequireAuth();
  const isUser = member.id === user?.id;

  // const { mutate: sendFriendRequest, isPending: isSendingFriendRequest } =
  //   useSendFriendRequest();

  const {
    mutate: sendFriendRequest,
    isPending: isSendingFriendRequest,
    isSuccess,
  } = useSendFriendRequest();

  return (
    <div className="group/member hover:bg-base-200 flex items-center justify-between gap-2 px-1 py-1">
      <div className="flex min-w-0 items-center gap-2">
        <Avatar size={"sm"}>
          <AvatarImage src={member.avatarUrl} alt={member.username} />
          <AvatarFallback>{member.username[0].toUpperCase()}</AvatarFallback>
          <AvatarBadge
            className={cn(
              member.status === "online" ? "bg-emerald-500" : "bg-base-400",
            )}
          />
        </Avatar>
        <div className="min-w-0">
          <Label.Sm className="block truncate font-medium">
            {member.username}
          </Label.Sm>
          {member.role === "owner" && (
            <Label.Xs className="text-base-500 block">Owner</Label.Xs>
          )}
          {member.role === "admin" && (
            <Label.Xs className="text-base-500 block">Admin</Label.Xs>
          )}
        </div>
        {isUser && (
          <Label.Xs className="text-base-500 block italic">{t("you")}</Label.Xs>
        )}
      </div>

      <div className="flex items-center gap-0.5 opacity-0 group-hover/member:opacity-100">
        {!isUser && (
          <Button
            variant="ghost"
            size="icon-xs"
            tooltip={t("addFriend")}
            onClick={() => sendFriendRequest(member.id)}
          >
            {isPending ? (
              <IconLoader2 className="animate-spin" size={14} />
            ) : isSuccess ? (
              <IconCheck size={14} />
            ) : (
              <IconUserPlus size={14} />
            )}
          </Button>
        )}
        {canModerate && (
          <>
            <Button
              variant="ghost"
              size="icon-xs"
              tooltip={t("kickMember")}
              disabled={isPending}
              onClick={onKick}
            >
              <IconUserMinus size={14} />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              tooltip={t("banMember")}
              disabled={isPending}
              onClick={onBan}
            >
              <IconShieldX size={14} />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

type ServerMembersSidebarProps = {
  serverId: string;
};

export function ServerMembersSidebar({ serverId }: ServerMembersSidebarProps) {
  const t = useTranslations("server");
  const [isOpen, setIsOpen] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  const { user } = useRequireAuth();
  const isAdmin = useIsAdmin(serverId);
  const { data: members = [] } = useServerMembers(serverId);
  const { mutate: kick, isPending: isKicking } = useKickMember(serverId);
  const { mutate: ban, isPending: isBanning } = useBanMember(serverId);

  const isPending = isKicking || isBanning;

  const filtered = members.filter((m) => {
    if (filter === "online") return m.status === "online";
    if (filter === "offline") return m.status === "offline";
    return true;
  });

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
            {(["all", "online", "offline"] as Filter[]).map((f) => (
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
            {filtered.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                canModerate={
                  isAdmin && member.id !== user.id && member.role !== "owner"
                }
                isPending={isPending}
                onKick={() => kick(member.id)}
                onBan={() => ban(member.id)}
                // onSendFriendRequest={() => sendFriendRequest(member.id)}
              />
            ))}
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
    </div>
  );
}
