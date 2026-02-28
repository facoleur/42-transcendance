import { UserStatus } from "@/types/user";

export type DirectMessage = {
  id: string;
  recipientId: number;
  recipientDisplayName: string;
  recipientUsername: string;
  recipientAvatarUrl: string;
  recipientStatus: UserStatus;
  lastMessagePreview?: string;
  lastMessageAt?: Date;
  unreadCount?: number;
};
