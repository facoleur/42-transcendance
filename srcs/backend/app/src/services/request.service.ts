import { HttpError } from "../errors";
import type { RequestStatus } from "../generated/prisma/enums";
import { requestRepo } from "../repositories/request.repo";
import { userRepo } from "../repositories/user.repo";
import { channelService } from "./channel.service";

export const requestService = {

    async getRequests(data: {
        userId: string
    }) {
        return requestRepo.getRequests(data);
    },

    async getRequest(data: {
        requestId: string;
        userId: string
    }) {
       
        return requestRepo.getRequest(data);
    },


    async createRequest(data: {
        userId: string;
        receiverId: string
    }) {
        if (data.userId === data.receiverId)
            throw new HttpError(400, "Bad request");
        return requestRepo.createRequest(data);
    },


    async updateRequest(data: {
        requestId: string;
        userId: string;
        status: RequestStatus
    }) {
        const request = await requestRepo.getRequest({ requestId: data.requestId });
        if (data.status !== 'accepted' && data.status !== 'cancelled')
            throw new HttpError(400, "Bad request");
        if (data.status === 'accepted') {
            await userRepo.addFriend({
                userId: request!.senderId,
                targetUserId: request!.receiverId
            });
            await channelService.createDmChannel({
                userId: request!.senderId,
                friendId: request!.receiverId
            });
        }       
        return requestRepo.deleteRequest({ requestId: request!.id });
        
    },


    async deleteRequest(data: {
        requestId: string;
        userId: string
    }) {
        return requestRepo.deleteRequest(data);
    },

}
