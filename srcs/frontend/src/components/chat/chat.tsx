"use client";

import { ChannelHeader } from "@/components/channel/channel-header";
import { MessageComposer } from "@/components/chat/message-composer";
import { MessageList } from "@/components/chat/message-list";
import { Label } from "@/components/ui/typography";
import { useMessages } from "@/hooks/messages/use-messages";
import { IconAt, IconHash } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

type ChatProps = {
  channelName: string;
  channelId: string;
  channelType?: "dm" | "text";
};

const Chat = ({ channelName, channelId, channelType }: ChatProps) => {
  const { messages, sendMessage } = useMessages(channelId);

  return (
    <div className="flex h-full w-full flex-col gap-1">
      <ChannelHeader>
        <ChatHeader channelName={channelName} channelType={channelType} />
      </ChannelHeader>
      <div className="min-h-0 flex-1">
        {messages.length === 0 ? (
          <EmptyChat channelName={channelName} channelType={channelType} />
        ) : (
          <MessageList messages={messages} />
        )}
      </div>
      <MessageComposer channelName={channelName} onSend={sendMessage} />
    </div>
  );
};

type ChatHeaderProps = {
  channelName: string;
  channelType?: "dm" | "text";
};

const ChatHeader = ({ channelName, channelType }: ChatHeaderProps) => {
  return (
    <div className="text-base-900 flex items-center gap-1 font-medium">
      {channelType === "dm" ? <IconAt size={16} /> : <IconHash size={16} />}
      <Label.Sm>{channelName}</Label.Sm>
    </div>
  );
};

type EmptyChatProps = {
  channelName: string;
  channelType?: "dm" | "text";
};

const EmptyChat = ({ channelName, channelType }: EmptyChatProps) => {
  const t = useTranslations("chat");
  const isDm = channelType === "dm";

  return (
    <div className="flex h-full flex-col items-start justify-end px-4 pb-2">
      {isDm ? (
        <IconAt size={24} className="text-base-500" />
      ) : (
        <IconHash size={24} className="text-base-500" />
      )}
      <Label.Lg className="text-base-800 font-medium">
        {!isDm && t("emptyChannel.title", { channelName })}
      </Label.Lg>
      <Label.Md className="text-base-500 mt-1">
        {isDm
          ? t("emptyDm.description", { channelName })
          : t("emptyChannel.description", { channelName })}
      </Label.Md>
    </div>
  );
};

export { Chat };
