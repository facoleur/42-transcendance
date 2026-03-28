"use client";

import NoChannel from "@/app/channels/[serverId]/[textChannelId]/no-channel";
import { Chat } from "@/components/chat/chat";
import useServerChannels from "@/hooks/servers/use-server-channels";
import { notFound, useParams } from "next/navigation";

export default function ChannelPage() {
  const params = useParams();
  const serverId = params.serverId as string;
  const textChannelId = params.textChannelId as string;

  const { textChannels, isLoading } = useServerChannels(serverId);
  const channel = textChannels.find((c) => c.id === textChannelId);

  if (isLoading) return null;

  if (textChannels.length === 0) {
    return <NoChannel />;
  }

  if (!channel) notFound();

  return <Chat channelName={channel.name} channelId={textChannelId} />;
}
