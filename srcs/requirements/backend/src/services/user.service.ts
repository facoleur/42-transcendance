import { userRepo } from "../repositories/user.repo";
import { UserAddFriendInput, UsersGetInput } from "../types/user";



export const userService = {

    async addFriend({ userId, friendId}: UserAddFriendInput) {
        // validate first
        if (userId === friendId)
            return { ok: false, error: { message: "Error: Can't add yourself"} };

        return await userRepo.addFriend({ userId, friendId });
    },

    async get(data: UsersGetInput) {
        return await userRepo.get(data)
    }
}
