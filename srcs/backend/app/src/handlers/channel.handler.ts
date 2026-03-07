import { type FastifyRequest } from "fastify";
import { channelService } from "../services/channel.service";


export const channelHandler = {

    async getChannels(req: FastifyRequest) {
        if (req.user) {
            return channelService.getChannels({
                userId: req.user.id
            });
        } 
    },

    async createChannel(
        req: FastifyRequest<{
            Body: {
                name: string,
                type: string,
                serverId: string,
                friendId: string,
            }
        }>
    ) {
        if (req.user) {
            return channelService.createChannel({
                name: req.body.name,
                userId: req.user.id,
                type: req.body.type,
                friendId: req.body.friendId,
                serverId: req.body.serverId,
            });
        } 
    },

    async getChannel(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        if (req.user) {
            return channelService.getChannel({
                userId: req.user.id,
                channelId: req.params.channelId
            });
        } 
    },

    async updateChannel(
        req: FastifyRequest<{
            Params: { channelId: string },
            Body: { name: string }
        }>
    ) {
        if (req.user) {
            return channelService.updateChannel({
                userId: req.user.id,
                channelId: req.params.channelId,
                name: req.body.name,
            });
        }
    },

    async deleteChannel(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        if (req.user) {
            return channelService.deleteChannel({
                userId: req.user.id,
                channelId: req.params.channelId
            })
        }
    },

    async getChannelMessages(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        if (req.user) {
            return channelService.getChannelMessages({
                userId: req.user.id,
                channelId: req.params.channelId
            })
        }
    },

    async createChannelMessage(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        if (req.user) {
            return channelService.createChannelMessage({
                userId: req.user.id,
                channelId: req.params.channelId
            })
        }
    },

    async getChannelUsers(
        req: FastifyRequest<{ Params: { channelId: string } }>
    ) {
        if (req.user) {
            return channelService.getChannelUsers({
                userId: req.user.id,
                channelId: req.params.channelId
            })
        }
    },


}

