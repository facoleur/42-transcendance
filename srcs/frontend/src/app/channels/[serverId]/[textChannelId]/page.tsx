"use client";

import { Chat } from "@/components/chat/chat";
import { useChannelMessages } from "@/hooks/messages/use-channel-messages";
import useServerChannels from "@/hooks/servers/use-server-channels";
import { useParams } from "next/navigation";

export default function ChannelPage() {
  const params = useParams();
  const serverId = params.serverId as string;
  const textChannelId = params.textChannelId as string;

  const { textChannels, isLoading } = useServerChannels(serverId);

  const channel = textChannels.find((c) => c.id === textChannelId);

  if (isLoading || !channel) return null;

  return (
    <Chat
      channelName={channel.name}
      roomId={textChannelId}
      useMessages={useChannelMessages}
    />
  );
}
