// export const user = {
//     username: "mike",
//     password: "mike",
// }

const BASE_URL = 'http://localhost' // your Fastify service URL

export const userService = {

    async createUser(data: {
        username: string;
        email: string;
        password: string;
        firstName: string;
        lastName: string;
    }) {
        const response = await fetch(`${BASE_URL}/api/users`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        const json = await response.json();
        return { status: response.status, body: json };
    },

    async getUserFriends(token: string) {
        const response = await fetch(`${BASE_URL}/api/users/me/friends`, {
            headers: {
                "Authorization": `Bearer ${token}`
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

    async getUsers(token: string) {
        const response = await fetch(`${BASE_URL}/api/users`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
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

    async getUsersMe(token: string) {
        const response = await fetch(`${BASE_URL}/api/users/me`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
        return { status: response.status, body: await response.json(),
        }
    },

    async patchUser(user: { 
        token: string;
        bio?: string;
    }) {
        const payload = {
            bio: user.bio
        }
        const response = await fetch(`${BASE_URL}/api/users/me`, {
            method: "PATCH",
            body: JSON.stringify(payload),
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${user.token}`
            }
        });
        return { status: response.status, body: await response.json() }
    }

}

