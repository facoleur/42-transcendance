import { HttpError } from "../errors";
import { requestRepo } from "../repositories/request.repo";
import { userRepo } from "../repositories/user.repo";

export const requestService = {

    async getRequests(data: {
        userId: string
    }) {
        return requestRepo.getRequests(data);
    },

    async getRequest(data: {
        userId: string;
        requestId: string
    }) {
        const request = await requestRepo.findById({ requestId: data.requestId });
        if (!request)
            throw new HttpError(404, "Request not found");

        if (request.senderId !== data.userId && request.receiverId !== data.userId)
            throw new HttpError(403, "Access denied");
        
        return request;
    },


    async createRequest(data: {
        userId: string;
        targetUserId: string
    }) {
        
        // const targetUser = await userRepo.findById({ userId: data.userId });
        // if (!targetUser)
        //     throw new HttpError(404, "Target user not found");

        // return requestRepo.createRequest(data);
    },


    async updateRequest(data: {
        userId: string;
        targetUserId: string
    }) {
        // const targetUser = await userRepo.findById({ userId: data.userId });
        // if (!targetUser)
        //     throw new HttpError(404, "Target user not found");

        // const request = await requestRepo.find({
        //     userId1: data.userId,
        //     userId2: data.targetUserId
        // });

        // if (!request)
        //     throw new HttpError(404, "Request not found");

        // return requestRepo.acceptRequest({
        //     requestId: request.id
        // });
    },


    async deleteRequest(data: {
        userId: string;
        targetUserId: string
    }) {
        // const targetUser = await userRepo.findById({ userId: data.userId });
        // if (!targetUser)
        //     throw new HttpError(404, "Target user not found");

        // const request = await requestRepo.find({
        //     userId1: data.userId,
        //     userId2: data.targetUserId,
        // });

        // if (!request)
        //     throw new HttpError(404, "Request not found");

        // requestRepo.cancelRequest({ requestId: request.id });
        // return requestRepo.deleteRequest({ requestId: request.id });
    },

}
