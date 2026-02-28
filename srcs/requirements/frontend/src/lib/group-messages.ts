import type { Message } from "@/types/messages";
import type { MessageGroup } from "@/types/chat";

const MERGE_WINDOW_MS = 5 * 60 * 1000;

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
      last.authorName === msg.author &&
      msgTime - lastMsgTime < MERGE_WINDOW_MS;

    if (shouldMerge) {
      last.messages.push(msg);
    } else {
      groups.push({
        id: msg.id,
        authorName: msg.author,
        authorAvatar: msg.authorAvatarUrl,
        messages: [msg],
      });
    }
  }

  return groups;
}
