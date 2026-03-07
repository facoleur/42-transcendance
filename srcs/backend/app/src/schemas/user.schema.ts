
const unauthorizedError = {
    description: 'Unauthorized access',
    type: 'object',
    properties: {
        statusCode: { type: 'number' },
        message: { type: 'string' },
    },
    example: {
        statusCode: 401,
        message: 'Unauthorized'
    }
}

export const userSchema = {
    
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
            401: unauthorizedError
        }
    },

    createUser: {
        summary: "Create a user",
        tags: ["Users"],
        body: {
            type: 'object',
            properties: {
                username: { type: 'string' },
                email: { type: 'string' },
                password: { type: 'string' },
                firstName: { type: 'string' },
                lastName: { type: 'string' },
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
            400: {
                description: 'User creation conflict',
                type: 'object',
                properties: { 
                    statusCode: {type: 'number'},
                    message: { 
                        type: 'string', 
                        enum: ['User name is missing', 'error-invalid-email'] } },
                example: {                    
                    statusCode: 400,
                    message: 'User name is missing'
                
                }
            }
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
            401: unauthorizedError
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
            401: unauthorizedError
        }
    },

    deleteUser: {
        summary: "Delete a user",
        tags: ["Users"],
    },

    getUserFriends: {
        summary: "Get user friends",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                items: { $ref: "User#" }
            },
            401: unauthorizedError
        }
    },

    deleteUserFriend: {
        summary: "Delete a user friend",
        tags: ["Users"],
    },

    getUserServers: {
        summary: "Get user servers",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                items: { $ref: "Server#" }
            },
            401: unauthorizedError
        }
    },

   
}