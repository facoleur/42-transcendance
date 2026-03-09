"use client";

import { ServerAccessDenied } from "@/components/server-access-denied";
import { ServerSidebar } from "@/components/server-sidebar";
import useServerChannels from "@/hooks/servers/use-server-channels";
import useServerDetail from "@/hooks/servers/use-server-detail";
import { useParams } from "next/navigation";

export default function ServerSidebarSlot() {
  const params = useParams();
  const serverId = params.serverId as string;

  const { data: server, isLoading, isError, error } = useServerDetail(serverId);
  const { textChannels, voiceChannels } = useServerChannels(serverId);

  console.log("ServerSidebarSlot", JSON.stringify(server));

  if (isError || (!server?.name && !isLoading)) return <ServerAccessDenied />;

  if (isLoading || !server) return <div>Loading...</div>;

  return <ServerSidebar server={{ ...server, textChannels, voiceChannels }} />;
}
