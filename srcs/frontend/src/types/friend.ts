import { UserStatus } from "@/types/user";

export type Friend = {
  id: string;
  username: string;
  avatar: string;
  status?: UserStatus;
};

export type FriendProfile = {
  username: string;
  avatar: string;
  bio: string;
  status?: UserStatus;
};

export type FriendRequestUser = {
  id: string;
  username: string;
  avatar: string;
};

export type FriendRequest = {
  id: string;
  sender: FriendRequestUser;
  receiver: FriendRequestUser;
  status: "pending" | "accepted" | "rejected";
};
