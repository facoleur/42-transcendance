"use client";

import { ServerAccessDenied } from "@/components/server/server-access-denied";
import { ServerSidebar } from "@/components/server/server-sidebar";
import { Loading } from "@/components/ui/loading";
import useServerChannels from "@/hooks/servers/use-server-channels";
import { useServerChannelsRealtime } from "@/hooks/servers/use-server-channels-realtime";
import useServerDetail from "@/hooks/servers/use-server-detail";
import { useVoice } from "@/lib/voice-context";
import { useParams } from "next/navigation";
import { useEffect } from "react";

export default function ServerSidebarSlot() {
  const { serverId } = useParams<{ serverId: string }>();
  const { data: server, isLoading, isError } = useServerDetail(serverId);
  const { textChannels, voiceChannels } = useServerChannels(serverId);
  useServerChannelsRealtime(serverId);
  const { joinServerRoom, leaveServerRoom } = useVoice();

  useEffect(() => {
    joinServerRoom(serverId);
    return () => leaveServerRoom(serverId);
  }, [serverId]);

  if (isError || (!server?.name && !isLoading)) return <ServerAccessDenied />;
  if (isLoading || !server) return <Loading size={20} />;

  return <ServerSidebar server={{ ...server, textChannels, voiceChannels }} />;
}
