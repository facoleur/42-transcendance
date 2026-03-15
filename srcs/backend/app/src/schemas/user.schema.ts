import { responseSchema } from "./utils.schema"

export const userSchema = {
    
    user: {
        $id: "User",
        type: 'object',
        properties: {
            id: { type: "string" },
            username: { type: "string" },
            bio: { type: ["string", "null"] },
            avatar: { type: ["string", "null"] },
            email: { type: "string" },
            createdAt: { type: "string", format: "date-time" }
        }
    },
    
    getUsers: {
        summary: "Get users",
        tags: ["Users"],
        response: {
            200: {
                description: "list of users",
                type: 'array',
                items: { $ref: "User#"},
                required: ["id", "username", "email", "createdAt"]
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    createUser: {
        summary: "Create a user",
        tags: ["Users"],
        body: {
            type: 'object',
            properties: {
                username: { type: 'string', minLength: 3 },
                email: { type: 'string', minLength: 3},
                password: { type: 'string', minLength: 3 },
                firstName: { type: 'string', minLength: 3 },
                lastName: { type: 'string', minLength: 3 },
            },
            required: ['username', 'email', 'password', 'firstName', 'lastName']
        },
        response: {
            200: { 
                description: "Created user",
                $ref: "User#"
            },
            409: {
                description: 'User creation conflict',
                type: 'object',
                properties: { 
                    statusCode: {type: 'number'},
                    message: { 
                        type: 'string', 
                        enum: ['User exists with same username', 'User exists with same email'] } },
                required: ['message'],
                example: {
                    statusCode: 409,
                    message: 'User exists with same username'
                }
        
            },
            ...responseSchema.badRequest,
            ...responseSchema.internalServerError
            
        }
        
    },

    getUser: {
        summary: "Get a user",
        tags: ["Users"],
        response: {
            200: {
                description: "User data",
                $ref: "User#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    updateUser: {
        summary: "Update user data",
        tags: ["Users"],
        body: {
            type: 'object',
            properties: {
                bio: { type: 'string' },
                avatar: { type: 'string' },
            }
        },
        response: {
            200: {
                description: "Updated user data",
                $ref: "User#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    deleteUser: {
        summary: "Delete a user",
        tags: ["Users"],
        response: {
            200: {
                description: "deleted user data",
                $ref: "User#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
        
    },

    getUserFriends: {
        summary: "Get user friends",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                items: { $ref: "User#" }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    deleteUserFriend: {
        summary: "Delete a user friend",
        tags: ["Users"],
        response: {
            200: {
                description: "User data",
                $ref: "User#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
            ...responseSchema.notFound
        }
    },

    getUserServers: {
        summary: "Get user servers",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                items: { $ref: "Server#" }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

   
}