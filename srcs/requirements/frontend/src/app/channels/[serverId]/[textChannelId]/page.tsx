"use client";

import { Chat } from "@/components/chat/chat";
import { ServerMemberList } from "@/components/server-member-list";
import { useChannelMessages } from "@/hooks/messages/use-channel-messages";
import useServerChannels from "@/hooks/servers/use-server-channels";
import useServerMembers from "@/hooks/servers/use-server-members";
import { useParams } from "next/navigation";

export default function ChannelPage() {
  const params = useParams();
  const serverId = params.serverId as string;
  const textChannelId = params.textChannelId as string;

  const { textChannels, isLoading: channelsLoading } =
    useServerChannels(serverId);
  const { data: members = [] } = useServerMembers();

  const channel = textChannels.find((c) => c.id === textChannelId);

  if (channelsLoading) return null;

  if (!channel) return null;

  return (
    <div className="flex w-full flex-1">
      <div className="flex w-full flex-1">
        <Chat
          channelName={channel.name}
          roomId={textChannelId}
          useMessages={useChannelMessages}
        />
      </div>

      <div className="w-60">
        <ServerMemberList members={members} />
      </div>
    </div>
  );
}
