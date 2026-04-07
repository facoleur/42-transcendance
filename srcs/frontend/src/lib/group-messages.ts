import type { MessageGroup } from "@/types/chat";
import type { Message } from "@/types/messages";

const MERGE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes

export function groupMessages(messages: Message[]): MessageGroup[] {
  const groups: MessageGroup[] = [];

  for (const msg of messages) {
    const last = groups[groups.length - 1];

    const msgTime = new Date(msg.createdAt).getTime();
    const lastMsgTime = last
      ? new Date(last.messages[last.messages.length - 1].createdAt).getTime()
      : 0;

    const shouldMerge =
      last &&
      last.authorId === msg.userId &&
      msgTime - lastMsgTime < MERGE_WINDOW_MS;

    if (shouldMerge) {
      last.messages.push(msg);
    } else {
      groups.push({
        id: msg.id,
        authorId: msg.userId,
        authorAvatar: msg.user?.avatar,
        author: msg.user?.username ?? "user",
        messages: [msg],
      });
    }
  }

  return groups;
}
