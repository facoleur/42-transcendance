import { UserStatus } from "@/types/user";

export type Friend = {
  id: string;
  displayName: string;
  username: string;
  avatarUrl: string;
  status: UserStatus;
};

export type FriendProfile = {
  username: string;
  displayName: string;
  avatarUrl: string;
  bio: string;
  status: UserStatus;
};

export type FriendRequest = {
  id: string;
  senderId: string;
  receiverId: string;
  requestStatus: "pending" | "accepted" | "rejected";
  username: string;
  displayName: string;
  avatarUrl: string;
  status: UserStatus;
};
