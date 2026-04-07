"use client";

import useBanMember from "@/hooks/servers/use-ban-member";
import useBannedMembers from "@/hooks/servers/use-banned-members";
import useKickMember from "@/hooks/servers/use-kick-member";
import usePromoteMember from "@/hooks/servers/use-promote-member";
import useServerMembers from "@/hooks/servers/use-server-members";
import { useServerMembersRealtime } from "@/hooks/servers/use-server-members-realtime";
import { useServerRemoved } from "@/hooks/servers/use-server-removed";
import useUnbanMember from "@/hooks/servers/use-unban-member";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useSocketStore } from "@/stores/socket-store";
import { ServerMember } from "@/types/server";
import { UserStatus } from "@/types/user";
import { useEffect, useState } from "react";

export type MemberFilter = "all" | "online" | "offline" | "banned";

export type DialogState =
  | { type: "kick"; member: ServerMember }
  | { type: "ban"; member: ServerMember }
  | { type: "promote"; member: ServerMember }
  | null;

export function useServerMembersSidebar(serverId: string) {
  const [isOpen, setIsOpen] = useState(true);
  const [filter, setFilter] = useState<MemberFilter>("all");
  const [dialog, setDialog] = useState<DialogState>(null);

  const { user } = useRequireAuth();
  const isAdmin = useIsAdmin(serverId);
  const isRemoved = useServerRemoved(serverId);
  const presences = useSocketStore((s) => s.presences);

  const { data: members = [] } = useServerMembers(serverId);
  useServerMembersRealtime(serverId);

  useEffect(() => {
    if (!members.length) return;
    const { emit, setPresence } = useSocketStore.getState();
    emit("presence:get", members.map((m) => m.id), (statuses: Record<string, UserStatus>) => {
      Object.entries(statuses).forEach(([id, status]) => setPresence(id, status));
    });
  }, [members]);

  const { data: bannedMembers = [] } = useBannedMembers(serverId);

  const { submit: kick, isPending: isKicking } = useKickMember(serverId, {
    onSuccess: () => setDialog(null),
  });
  const { submit: ban, isPending: isBanning } = useBanMember(serverId, {
    onSuccess: () => setDialog(null),
  });
  const { submit: promote, isPending: isPromoting } = usePromoteMember(
    serverId,
    {
      onSuccess: () => setDialog(null),
    },
  );
  const { submit: unban, isPending: isUnbanning } = useUnbanMember(serverId);

  const filtered = members.filter((m) => {
    if (filter === "online") return presences.get(m.id) === "online";
    if (filter === "offline") return presences.get(m.id) !== "online";
    return true;
  });

  const memberFilters: MemberFilter[] = ["all", "online", "offline"];
  if (isAdmin) memberFilters.push("banned");

  return {
    user,
    isAdmin,
    isRemoved,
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
  };
}
