import { banRepo } from "../repositories/ban.repo";


export const banService = {

    async findBan(data: {
        serverId: string;
        userId: string
    }) {
        return banRepo.findBan(data);
    }
}