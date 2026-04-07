import { HttpError } from "../errors";
import { ChannelType } from "../generated/prisma/client";
import { pub } from "../redis";
import { channelRepo } from "../repositories/channel.repo";
import { serverRepo } from "../repositories/server.repo";
import { userBlockRepo } from "../repositories/userBlock.repo";
import { messageService } from "./message.service";

export const channelService = {
  async getUserChannels(data: { userId: string }) {
    const channels = await channelRepo.getUserChannels(data);
    return channels.map((ch) => ({
      ...ch,
      name: ch.type === "dm" ? (ch.users[0]?.username ?? ch.name) : ch.name,
      recipientId: ch.type === "dm" ? ch.users[0]?.id : undefined,
      recipientAvatar:
        ch.type === "dm" ? (ch.users[0]?.avatar ?? undefined) : undefined,
    }));
  },

  async createChannel(data: {
    name?: string | null;
    userId: string;
    type: ChannelType;
    serverId?: string | null;
    friendId?: string | null;
  }) {
    if (data.type === "dm" && data.friendId) {
      const existing = await channelRepo.findDmBetweenUsers({
        userId: data.userId,
        friendId: data.friendId,
      });
      if (existing) return existing;
    }

    const channel = await channelRepo.createChannel(data);
    if (channel.type === "dm") {
      pub.publish(
        "channel:created",
        JSON.stringify({ ...channel, users: [data.userId, data.friendId] }),
      );
    } else {
      const serverUsers = data.serverId
        ? await serverRepo.getServerUsers({ serverId: data.serverId })
        : [];
      pub.publish(
        "channel:created",
        JSON.stringify({ ...channel, users: serverUsers.map((u) => u.id) }),
      );
    }
    return channel;
  },

  async getDmChannel(data: { userId: string; friendId: string }) {
    return channelRepo.findDmBetweenUsers(data);
  },

  async getChannel(data: { channelId: string }) {
    return channelRepo.getChannel(data);
  },

  async updateChannel(data: {
    channelId: string;
    userId: string;
    name: string;
    serverId?: string | null;
  }) {
    const result = await channelRepo.updateChannel(data);
    if (data.serverId) {
      pub.publish(
        "channel:updated",
        JSON.stringify({ channelId: data.channelId, serverId: data.serverId }),
      );
    }
    return result;
  },

  async deleteChannel(data: { channelId: string; serverId: string }) {
    const result = await channelRepo.deleteChannel(data);
    pub.publish(
      "channel:deleted",
      JSON.stringify({ channelId: data.channelId, serverId: data.serverId }),
    );
    return result;
  },

  async getChannelMessages(data: { channelId: string; userId: string }) {
    return messageService.getMessages(data);
  },

  async createChannelMessage(data: {
    channelId: string;
    userId: string;
    text: string;
  }) {
    const channel = await channelRepo.getChannel({ channelId: data.channelId });
    if (channel?.type === "dm") {
      const users = await channelRepo.getChannelUsers({
        channelId: data.channelId,
      });
      const recipient = users?.find((u) => u.id !== data.userId);
      if (recipient) {
        const block1 = await userBlockRepo.getBlock({
          userId: recipient.id,
          blockedUserId: data.userId,
        });
        const block2 = await userBlockRepo.getBlock({
          userId: data.userId,
          blockedUserId: recipient.id,
        });
        if (block1 || block2) throw new HttpError(403, "Forbidden");
      }
    }
    return messageService.createMessage(data);
  },

  async getChannelUsers(data: {
    channelId: string;
    serverId: string;
    type: string;
  }) {
    let users;

    if (data.type === "dm") {
      users = await channelRepo.getChannelUsers({
        channelId: data.channelId,
      });
    } else {
      users = await serverRepo.getServerUsers({
        serverId: data.serverId,
      });
    }
    return users;
  },
};
