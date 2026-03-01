import { UserStatus } from "@/types/user";

export type DirectMessage = {
  id: string;
  recipientId: number;
  recipientDisplayName: string;
  recipientUsername: string;
  recipientAvatarUrl: string;
  recipientStatus: UserStatus;
  lastMessageAt?: Date;
  unreadCount?: number;
};
