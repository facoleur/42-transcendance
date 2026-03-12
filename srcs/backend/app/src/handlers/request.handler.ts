import { type FastifyRequest } from "fastify";
import { requestService } from "../services/request.service";
import type { RequestStatus } from "../generated/prisma/enums";
import { HttpError } from "../errors";


export const requestHandler = {

    async validate(
        req: FastifyRequest<{ Params: { requestId: string } }>
    ) {
        const { requestId } = req.params;
        const userId = req.user!.id;
        if (!requestId)
            throw new HttpError(400, "Bad request");
        const request = await requestService.getRequest({ requestId, userId });
        if (!request)
            throw new HttpError(404, "Not found");
        if (request.senderId !== userId && request.receiverId !== userId)
            throw new HttpError(403, "Forbidden");
        req.requestEntity = request;
    },

    async getRequests(
        req: FastifyRequest
    ) {    
        return requestService.getRequests({
            userId: req.user!.id
        });        
    },

    async getRequest(
        req: FastifyRequest<{
            Params: { requestId: string }
        }>
    ) {
        return req.requestEntity;
    },

    async createRequest(
        req: FastifyRequest<{
            Body: { receiverId: string  }
        }>
    ) {
        return requestService.createRequest({
            userId: req.user!.id,
            receiverId: req.body.receiverId
        });
    },

    async updateRequest(
        req: FastifyRequest<{
            Body: { status: string },
            Params: { requestId: RequestStatus }
        }>
    ) {
        return requestService.updateRequest({
            userId: req.user!.id,
            requestId: req.params.requestId,
            status: req.body.status as RequestStatus
        });
    },

    async deleteRequest(
        req: FastifyRequest<{
            Params: { requestId: string }
        }>
    ) {
        return requestService.deleteRequest({
            requestId: req.params.requestId,
            userId: req.user!.id
        });
    
    },

   


              
}