import { userRepo } from "../repositories/user.repo";
import { authService } from "./auth.service";
import { HttpError } from "../errors";

export const userService = {

    async createUser(data: {
        email: string;
        username: string;
        firstName: string;
        lastName: string;
        password: string;

    }) {
        const serviceToken = await authService.getServiceToken();
        if (serviceToken) {
            // console.log("yayayaya");
            const payload = {
                username: data.username,
                email: data.email,
                firstName: data.firstName,
                lastName: data.lastName,
                enabled: true,
                credentials: [
                    {
                        type: "password",
                        value: data.password,
                        temporary: false
                    }
                ]
            }
            const res = await fetch("http://keycloak:8080/admin/realms/concord/users", {
                method: "POST",
                headers: { 
                    "Authorization": `Bearer ${serviceToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload),
            });
    
            if (res.ok) {
                const userId = res.headers.get("location")?.split("/").pop();
                if (userId) {
                    return userRepo.createUser({
                        userId: userId,
                        username: data.username,
                        email: data.email,
                    })
                }
            } else {
                const status = res.status;                
                const res_body = await res.json();
                throw new HttpError(status, res_body.errorMessage);   
               
            }
        }
        
        throw new Error("Error creating user");
    },

    async upsertUser(data: {
        id: string;
        email: string;
        username: string
    }) {
        return userRepo.upsertUser(data);
    },

    async getUsers() {
        return await userRepo.getUsers();
    },

    async getUser(data: {
        userId: string
    }) {
        return userRepo.findById(data);
    },

    async updateUser(data: {
        userId: string;
        bio: string;
        avatar: string;
    }) {
        return userRepo.updateUser(data);
    },

    async deleteUser(data: {
        userId: string
    }) {
        const serviceToken = await authService.getServiceToken();
        if (serviceToken) {
            const res = await fetch(`http://keycloak:8080/admin/realms/concord/users/${data.userId}`, {
                method: "DELETE",
                headers: { 
                    "Authorization": `Bearer ${serviceToken}`,
                },
            });
            if (res.ok)
                return userRepo.deleteUser(data);
        }
        throw new Error("Error deleting user");
        
    },

    async getUserFriends(data: {
        userId: string
    }) {
        return userRepo.getUserFriends(data);
    },

    async deleteUserFriend(data: {
        userId: string;
        targetUserId: string
    }) {
        
        return userRepo.deleteUserFriend(data);
    },

    async getUserServers(data: {
        userId: string;
    }) {
        return userRepo.getUserServers(data);
    }


   

    
}
