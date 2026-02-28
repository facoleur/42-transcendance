import { channelRepo } from "../repositories/channel.repo";
import { serverRoleRepo } from "../repositories/serverRole.repo";
import { ChannelCreateInput, ChannelsGetInput } from "../types/channel";


export const channelService = {

    async create(data: ChannelCreateInput) {
        // validate first
        if (!(await serverRoleRepo.canCreateChannel(data.userId, data.serverId ?? null))) {
            return { ok: false, error: { message: "Permission denied" }};
        }
        
        return await channelRepo.create(data);
    },

    async get(data: ChannelsGetInput) {

        return await channelRepo.get(data);
    },


   

    


}


