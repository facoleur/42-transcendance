import type { Message } from "@/types/messages";

export type MessageGroup = {
  id: string;
  authorName: string;
  authorAvatar?: string;
  messages: Message[];
};
