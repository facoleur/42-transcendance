import { UserStatus } from "@/types/user";

export type ChannelMessage = {
  id: string;
  recipientId: number;
  recipientDisplayName: string;
  recipientUsername: string;
  recipientAvatarUrl: string;
  recipientStatus: UserStatus;
  lastMessageAt?: Date;
  unreadCount?: number;
  type: "dm" | "group_dm";
};
