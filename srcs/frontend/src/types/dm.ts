import { UserStatus } from "@/types/user";

export type ChannelMessage = {
  id: string;
  name: string;
  recipientId: number;
  recipientAvatarUrl?: string;
  recipientStatus?: UserStatus;
  lastMessageAt?: Date;
  unreadCount?: number;
  type: "dm" | "group_dm";
};
