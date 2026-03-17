"use client";

import { ChannelHeader } from "@/components/channel-header";
import { MessageComposer } from "@/components/chat/message-composer";
import { MessageList } from "@/components/chat/message-list";
import { Label } from "@/components/ui/typography";
import { UseMessagesHookReturn } from "@/types/messages";
import { IconHash } from "@tabler/icons-react";

type ChatProps = {
  channelName: string;
  roomId: string;
  useMessages: (roomId: string) => UseMessagesHookReturn;
};

const Chat = ({ channelName, roomId, useMessages }: ChatProps) => {
  const { messages, sendMessage } = useMessages(roomId);

  console.log(`Messages: ${JSON.stringify(messages)}`);

  return (
    <div className="flex h-full w-full flex-col gap-1">
      <ChannelHeader>
        <ChatHeader channelName={channelName} />
      </ChannelHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <MessageList messages={messages} />
      </div>
      <MessageComposer channelName={channelName} onSend={sendMessage} />
    </div>
  );
};

type ChatHeaderProps = {
  channelName: string;
};

const ChatHeader = ({ channelName }: ChatHeaderProps) => {
  return (
    <div className="text-base-900 flex items-center gap-1 font-medium">
      <IconHash size={16} />
      <Label.Sm>{channelName}</Label.Sm>
    </div>
  );
};

export { Chat };
