
const BASE_URL = 'http://localhost' // your Fastify service URL

export type User = {
    id: string;
    username: string;
    token: string;
}


export const userService = {

    async createUser(data?: Partial<{
        username: string;
        email: string;
        password: string;
        firstName: string;
        lastName: string
    }>) {
        let payload = {
            username: `user${Date.now()}`,
            email: `user${Date.now()}@gmail.com`,
            password: "user",
            firstName: "user",
            lastName: "user",
            ...data
        };

        const response = await fetch(`${BASE_URL}/api/users`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const json = await response.json();
        const s = response.status;
        const b = json;
        const { status, body } = await this.getToken({
            username: payload.username, 
            password: payload.password
        });
        const token = body.access_token;
        return { 
            status: response.status, 
            body: json,
            token: token
        };
    },

    async getUserFriends(data: {
        token: string
    }) {
        const response = await fetch(`${BASE_URL}/api/users/me/friends`, {
            headers: {
                "Authorization": `Bearer ${data.token}`
            }
        });
        const json = await response.json();
        return { status: response.status, body: json };
    },

    async getUserServers(token: string) {
        const response = await fetch(`${BASE_URL}/api/users/me/servers`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        const json = await response.json();
        return { status: response.status, body: json };
    },

    async deleteUser(data: {
        token: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/users/me`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${data.token}`}
        });
        return { status: response.status, body: await response.json() }
    },

    async getUsers(data: {
        token: string
    }) {
        const response = await fetch(`${BASE_URL}/api/users`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${data.token}`
            }
        });
        return { status: response.status, body: await response.json() }
    },

    async getToken(user: { 
        username: string;
        password: string;
    }) {
        const payload = {
            username: user.username,
            password: user.password
        }
        const response = await fetch(`${BASE_URL}/api/auth/token`, {
            method: "POST",
            body: JSON.stringify(payload),
            headers: { "Content-Type": "application/json" }
        })
        return { status: response.status, body: await response.json() }
    },

    async getUsersMe(data: {
        token: string
    }) {
        const response = await fetch(`${BASE_URL}/api/users/me`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${data.token}`
            }
        })
        return { status: response.status, body: await response.json(),
        }
    },

    async patchUser(user: { 
        token: string;
        bio?: string;
    }) {
        const payload = { bio: user.bio }
        const response = await fetch(`${BASE_URL}/api/users/me`, {
            method: "PATCH",
            body: JSON.stringify(payload),
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${user.token}`
            }
        });
        return { status: response.status, body: await response.json() }
    },

    async deleteUserFriend(data: {
        token: string;
        targetUserId: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/users/me/friends/${data.targetUserId}`, {
            method: "DELETE",
            headers: { 
                "Authorization": `Bearer ${data.token}`
            }
        });
        return { status: response.status, body: await response.json() }
    },

    async cleanUp(data: {
        createdUsers: { id: string; token: string }[],
    }) {
        
        for (const user of data.createdUsers) {
            if (user?.id)
                await this.deleteUser({ token: user.token });
        }
    }

}

