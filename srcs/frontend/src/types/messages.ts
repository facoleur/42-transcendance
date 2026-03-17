export interface Message {
  id: string;
  text: string;
  userId: string;
  channelId: string;
  createdAt: string;

  // author: string;
  // authorAvatarUrl?: string;
  // recipientId?: string;
}

export type UseMessagesHookReturn = {
  messages: Message[];
  isLoading: boolean;
  sendMessage: (content: string) => void;
  isConnected: boolean;
};
