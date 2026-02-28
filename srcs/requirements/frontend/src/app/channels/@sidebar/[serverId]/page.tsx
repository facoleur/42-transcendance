"use client";

import { ServerSidebar } from "@/components/server-sidebar";
import useServerChannels from "@/hooks/servers/use-server-channels";
import useServerDetail from "@/hooks/servers/use-server-detail";
import { useParams } from "next/navigation";

export default function ServerSidebarSlot() {
  const params = useParams();
  const serverId = params.serverId as string;

  const { data: server, isLoading } = useServerDetail(serverId);
  const { textChannels, voiceChannels } = useServerChannels(serverId);

  console.log(server);

  if (isLoading || !server) return <div>Loading...</div>;

  return <ServerSidebar server={{ ...server, textChannels, voiceChannels }} />;
}
