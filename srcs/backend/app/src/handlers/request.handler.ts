import { type FastifyRequest } from "fastify";
import { requestService } from "../services/request.service";


export const requestHandler = {

    async getRequests(
        req: FastifyRequest
    ) {    
        if (req.user) {
            return requestService.getRequests({
                userId: req.user.id
            });
        }
    },

    async getRequest(
        req: FastifyRequest<{
            Params: { requestId: string }
        }>
    ) {
        if (req.user) {
            return requestService.getRequest({
                userId: req.user.id,
                requestId: req.params.requestId
            });
        }
    },

    async createRequest(
        req: FastifyRequest<{
            Body: { targetUserId: string  }
        }>
    ) {
        if (req.user) {
            return requestService.createRequest({
                userId: req.user.id,
                targetUserId: req.body.targetUserId
            });
        }
    },

    async updateRequest(
        req: FastifyRequest<{
            Body: { targetUserId: string }
        }>
    ) {
        if (req.user) {
            return requestService.updateRequest({
                userId: req.user.id,
                targetUserId: req.body.targetUserId
            });
        }
    },

    async deleteRequest(
        req: FastifyRequest<{
            Body: { targetUserId: string }
        }>
    ) {
        if (req.user) {
            return requestService.deleteRequest({
                userId: req.user.id,
                targetUserId: req.body.targetUserId
            });
        }
    },

   


              
}