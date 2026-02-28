import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/typography";
import { getusernameInitials } from "@/lib/utils";
import type { Message } from "@/types/messages";
import type { MessageGroup as MessageGroupType } from "@/types/chat";

type MessageGroupProps = {
  group: MessageGroupType;
};

const MessageGroup = ({ group }: MessageGroupProps) => {
  return (
    <div className="mb-3 flex gap-2">
      <Avatar>
        <AvatarImage src={group.authorAvatar} />
        <AvatarFallback>
          {getusernameInitials(group.authorName)}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col gap-0">
        <div className="flex flex-row items-center gap-2">
          <Label.Md>{group.authorName}</Label.Md>
          <Label.Sm>
            {new Date(group.messages[0].createdAt).toLocaleString()}
          </Label.Sm>
        </div>

        {group.messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>
    </div>
  );
};

type MessageBubbleProps = {
  message: Message;
};

const MessageBubble = ({ message }: MessageBubbleProps) => {
  return <Label.Md>{message.content}</Label.Md>;
};

export { MessageGroup };
