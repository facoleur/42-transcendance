import { UserStatus } from "@/types/user";

export type Friend = {
  id: string;
  displayName: string;
  username: string;
  avatar: string;
  status?: UserStatus;
};

export type FriendProfile = {
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  status?: UserStatus;
};

export type FriendRequest = {
  id: string;
  senderId: string;
  receiverId: string;
  status: "pending" | "accepted" | "rejected";
};
