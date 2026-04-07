"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AvatarStatus } from "@/components/ui/avatar-status";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/typography";
import { useSendFriendRequest } from "@/hooks/friends/use-add-friend";
import useFriends from "@/hooks/friends/use-friends";
import { useUserStatus } from "@/hooks/use-presence";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { BannedMember, ServerMember } from "@/types/server";
import {
  IconCheck,
  IconChevronsUp,
  IconLoader2,
  IconShieldCheck,
  IconShieldX,
  IconUserMinus,
  IconUserPlus,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";

type BannedMemberItemProps = {
  member: BannedMember;
  isPending: boolean;
  onUnban: () => void;
};

export type MemberItemProps = {
  member: ServerMember;
  isAdmin: boolean;
  isPending: boolean;
  onKick: () => void;
  onBan: () => void;
  onPromote: () => void;
};

export function MemberItem({
  member,
  isAdmin,
  isPending,
  onKick,
  onBan,
  onPromote,
}: MemberItemProps) {
  const t = useTranslations("server");
  const { user } = useRequireAuth();
  const isUser = member.id === user?.id;
  const status = useUserStatus(member.id);
  const { data: friends = [] } = useFriends();
  const isFriend = friends.some((f) => f.id === member.id);

  const {
    submit: sendFriendRequest,
    isPending: isSendingFriendRequest,
    isSuccess,
    error,
  } = useSendFriendRequest();

  console.log(member.username, member.role);

  return (
    <div className="group/member hover:bg-base-200 flex items-center justify-between gap-2 px-1 py-1">
      <div className="flex min-w-0 items-center gap-2">
        <AvatarStatus
          size="sm"
          showUsername={false}
          username={member.username}
          status={status}
          avatar={member.avatar}
        />
        <div className="min-w-0">
          <div className="flex flex-row items-center gap-2">
            <Label.Sm className="block truncate font-medium">
              {member.username}
            </Label.Sm>
            {isUser && (
              <Label.Xs className="text-base-500 block italic">
                {t("you")}
              </Label.Xs>
            )}
          </div>

          {member.role === "admin" && (
            <Label.Xs className="text-base-500 block">Admin</Label.Xs>
          )}
        </div>
      </div>

      <div className="flex items-center gap-0.5 opacity-0 group-hover/member:opacity-100">
        {!isUser && !isFriend && (
          <Button
            variant="ghost"
            size="icon-xs"
            tooltip={t("addFriend")}
            onClick={() => sendFriendRequest(member.username)}
          >
            {isSendingFriendRequest ? (
              <IconLoader2 className="animate-spin" size={14} />
            ) : isSuccess ? (
              <IconCheck size={14} />
            ) : (
              <IconUserPlus size={14} />
            )}
          </Button>
        )}
        {isAdmin && !isUser && (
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
            {member.role !== "admin" && (
              <Button
                variant="ghost"
                size="icon-xs"
                tooltip={t("promoteMember")}
                disabled={isPending}
                onClick={onPromote}
              >
                <IconChevronsUp size={14} />
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function BannedMemberItem({
  member,
  isPending,
  onUnban,
}: BannedMemberItemProps) {
  const t = useTranslations("server");

  return (
    <div className="group/member hover:bg-base-200 flex items-center justify-between gap-2 px-1 py-1">
      <div className="flex min-w-0 items-center gap-2">
        <Avatar size={"sm"}>
          <AvatarImage src={member.avatar} alt={member.username} />
          <AvatarFallback>{member.username[0].toUpperCase()}</AvatarFallback>
        </Avatar>
        <Label.Sm className="block truncate font-medium">
          {member.username}
        </Label.Sm>
      </div>

      <div className="flex items-center gap-0.5 opacity-0 group-hover/member:opacity-100">
        <Button
          variant="ghost"
          size="icon-xs"
          tooltip={t("unbanMember")}
          disabled={isPending}
          onClick={onUnban}
        >
          <IconShieldCheck size={14} />
        </Button>
      </div>
    </div>
  );
}
