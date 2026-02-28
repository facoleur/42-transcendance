import { requestRepo } from "../repositories/request.repo";
import { RequestCreateInput, RequestsGetInput } from "../types/request";

export const requestService = {

    async create(data: RequestCreateInput) {
        if (!data.receiverId || !data.senderId)
            return ({ ok: false, error: { message: "Can't add yourself" }});
        return requestRepo.create(data);
    },

    async accept(data: RequestCreateInput) {
        return requestRepo.accept(data);
    },

    async get(data: RequestsGetInput) {
        return requestRepo.get(data);
    }
}
