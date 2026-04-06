import { pub } from "../redis";
import { serverRepo } from "../repositories/server.repo";
import { serverBanRepo } from "../repositories/serverBan.repo";
import { serverRoleRepo } from "../repositories/serverRole.repo";
import { channelRepo } from "../repositories/channel.repo";

export const serverService = {
  async createServer(data: { name: string; userId: string }) {
    const userId = data.userId;
    const server = await serverRepo.createServer(data);
    pub.publish("server:created", JSON.stringify({ ...server, userId }));
    pub.publish("server:joined", JSON.stringify({ ...server, userId }));
    return server;
  },

  async getServers() {
    return serverRepo.getServers();
  },

  async getServersMe(data: { userId: string }) {
    return serverRepo.getUserServers(data);
  },

  async getServer(data: { serverId: string }) {
    return serverRepo.getServer(data);
  },

  async updateServer(data: { serverId: string; name?: string }) {
    const result = await serverRepo.updateServer(data);
    pub.publish("server:updated", JSON.stringify({ serverId: data.serverId }));
    return result;
  },

  async updateServerLogo(data: { serverId: string; logo: string }) {
    const result = await serverRepo.updateServer({
      serverId: data.serverId,
      logo: data.logo,
    });
    pub.publish("server:updated", JSON.stringify({ serverId: data.serverId }));
    return result;
  },

  async deleteServer(data: { userId: string; serverId: string }) {
    const result = await serverRepo.deleteServer(data);
    pub.publish("server:deleted", JSON.stringify({ serverId: data.serverId }));
    return result;
  },

  async getServerUsers(data: { serverId: string; userId: string }) {
    return serverRepo.getServerUsers(data);
  },

  async joinServer(data: { userId: string; serverId: string }) {
    const { userId, serverId } = data;

    const server = await serverRepo.joinServer({ userId, serverId });
    pub.publish("server:joined", JSON.stringify({ ...server, userId }));
    return server;
  },

  async leaveServer(data: { userId: string; serverId: string }) {
    const result = await serverRepo.leaveServer(data);
    pub.publish(
      "server:left",
      JSON.stringify({ serverId: data.serverId, userId: data.userId }),
    );
    return result;
  },

  async kickServer(data: {
    userId: string;
    serverId: string;
    targetUserId: string;
  }) {
    const result = await serverRepo.kickServer(data);
    pub.publish(
      "server:left",
      JSON.stringify({ serverId: data.serverId, userId: data.targetUserId }),
    );
    return result;
  },

  async banServer(data: { userId: string; serverId: string }) {
    await serverRepo.kickServer({
      serverId: data.serverId,
      targetUserId: data.userId,
    });
    pub.publish(
      "server:left",
      JSON.stringify({ serverId: data.serverId, userId: data.userId }),
    );
    pub.publish(
      "server:banned",
      JSON.stringify({ serverId: data.serverId, userId: data.userId }),
    );
    return serverBanRepo.createServerBan({
      userId: data.userId,
      serverId: data.serverId,
    });
  },

  async getServerBans(data: { userId: string; serverId: string }) {
    return serverBanRepo.getServerBans({
      serverId: data.serverId,
    });
  },

  async unbanServer(data: { userId: string; serverId: string }) {
    const result = await serverBanRepo.deleteServerBan(data);
    pub.publish(
      "server:banned",
      JSON.stringify({ serverId: data.serverId, userId: data.userId }),
    );
    return result;
  },

  async promoteUser(data: {
    serverId: string;
    targetUserId: string;
    role: "admin" | "user";
  }) {
    const result = await serverRoleRepo.updateServerRole({
      userId: data.targetUserId,
      serverId: data.serverId,
      role: data.role,
    });
    pub.publish("member:promoted", JSON.stringify({ serverId: data.serverId }));
    return result;
  },

  async getUserServerChannels(data: { userId: string; serverId: string }) {
    return channelRepo.getServerChannels({ serverId: data.serverId });
  },
};
