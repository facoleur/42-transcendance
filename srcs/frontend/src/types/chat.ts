import type { Message } from "@/types/messages";

export type MessageGroup = {
  id: string;
  authorId: string;
  authorAvatar?: string | null;
  author: string;
  messages: Message[];
};
