import { serverService } from "./server.service.js";
import { userService } from "./user.service.js";

 
export async function cleanUp(data: {
        createdServers: { id: string; name: string, token: string }[],
        createdUsers: { id: string; token: string }[]
    }) {
        for (const server of data.createdServers) {
            if (server?.id)
                await serverService.deleteServer({ token: server.token, serverId: server.id });
        }
        
        for (const user of data.createdUsers) {
            if (user?.id)
                await userService.deleteUser({ token: user.token });
        }
    }