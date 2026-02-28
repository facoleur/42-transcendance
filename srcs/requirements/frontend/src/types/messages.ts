export interface Message {
  id: string;
  content: string;
  author: string;
  authorAvatarUrl?: string;
  createdAt: string;
  channelId?: string;
  recipientId?: string;
}

export type UseMessagesHookReturn = {
  messages: Message[];
  isLoading: boolean;
  sendMessage: (content: string) => void;
  isConnected: boolean;
};
