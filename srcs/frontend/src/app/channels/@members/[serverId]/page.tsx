"use client";

import { ServerMembersSidebar } from "@/components/server/server-members-sidebar";
import { useParams } from "next/navigation";

export default function ServerMembersSlot() {
  const { serverId } = useParams<{ serverId: string }>();

  return <ServerMembersSidebar serverId={serverId} />;
}
