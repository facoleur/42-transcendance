import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/typography";
import { formatMessageTime } from "@/lib/format-time";
import { getInitials } from "@/lib/utils";
import type { MessageGroup as MessageGroupType } from "@/types/chat";
import type { Message } from "@/types/messages";
import { useLocale } from "next-intl";

type MessageGroupProps = {
  group: MessageGroupType;
};

const MessageGroup = ({ group }: MessageGroupProps) => {
  const locale = useLocale();

  return (
    <div className="mb-3 w-full">
      {group.messages.map((m, i) => (
        <div key={m.id} className="hover:bg-base-200 flex w-full gap-2">
          <div className="w-8 shrink-0 pt-1.5 pl-1.5">
            {i === 0 && (
              <Avatar size="sm">
                <AvatarImage src={group.authorAvatar} />
                <AvatarFallback>{getInitials(group.authorName)}</AvatarFallback>
              </Avatar>
            )}
          </div>

          <div className="flex flex-col">
            {i === 0 && (
              <div className="flex flex-row items-center gap-2">
                <Label.Sm className="text-base-900 font-medium">
                  {group.authorName}
                </Label.Sm>
                <Label.Sm className="text-base-600">
                  {formatMessageTime(
                    new Date(group.messages[0].createdAt),
                    locale as string,
                  )}
                </Label.Sm>
              </div>
            )}
            <MessageBubble message={m} />
          </div>
        </div>
      ))}
    </div>
  );
};

type MessageBubbleProps = {
  message: Message;
};

const MessageBubble = ({ message }: MessageBubbleProps) => {
  return <Label.Sm className="text-base-900">{message.content}</Label.Sm>;
};

export { MessageGroup };
