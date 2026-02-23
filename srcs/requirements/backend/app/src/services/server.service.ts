import { serverRepo } from "../repositories/server.repo";
import { ServerCreateInput, ServersGetInput, ServerJoinInput } from "../types/server";


export const serverService = {

    async create(data: ServerCreateInput) {
        if (!data.userId || !data.name)
            return { ok: false, error: { message: "Error" }};

        return await serverRepo.create(data);
    },

    async get(data: ServersGetInput) {

        return await serverRepo.get(data);
    },

    async join(data: ServerJoinInput) {
        return await serverRepo.join(data);
    }
}
