import { UserStatus } from "@/types/user";

export type BaseServer = {
  id: string;
  name: string;
  logoUrl?: string;
  description?: string;
};

export type UserServer = BaseServer & {
  role: "admin" | "member";
};

export type ServerMember = {
  id: string;
  username: string;
  avatarUrl: string;
  status?: UserStatus;
  role: "owner" | "admin" | "member";
};

export type ServerWithChannels = BaseServer & {
  voiceChannels: VoiceChannel[];
  textChannels: TextChannel[];
};

export type ServerWithCount = BaseServer & {
  onlineCount: number;
  membersCount: number;
};

export type ServerWithMembers = BaseServer & {
  members: ServerMember[];
};

export type BannedMember = {
  id: string;
  username: string;
  avatarUrl: string;
};

export type BaseChannel = {
  id: string;
  serverId: string;
  name: string;
  users: ServerMember[];
};

export type VoiceChannel = BaseChannel & {
  type: "voice";
};

export type TextChannel = BaseChannel & {
  type: "text";
};
