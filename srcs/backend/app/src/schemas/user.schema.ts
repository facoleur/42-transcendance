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
    
    // getUsers: {
    //     summary: "Get users",
    //     tags: ["Users"],
    //     response: {
    //         200: {
    //             description: "list of users",
    //             type: 'array',
    //             items: { $ref: "User#"},
    //             required: ["id", "username", "email", "createdAt"]
    //         },
    //         ...responseSchema.unauthorized,
    //         ...responseSchema.internalServerError
    //     }
    // },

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

    uploadAvatar: {
        summary: "Upload user avatar",
        tags: ["Users"],
        response: {
            200: {
                type: 'object',
                properties: {
                    avatar: { type: 'string' }
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.badRequest,
            ...responseSchema.internalServerError
        }
    },

    getUserFriends: {
        summary: "Get user friends",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        username: { type: 'string' },
                        avatar: { type: ['string', 'null'] }
                    }
                },
                required: ['id', 'name']
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    createUserFriend: {
        summary: "Add a friend by sending a request",
        tags: ["Users"],
        body: {
            type: 'object',
            properties: {
                targetUsername: { type: 'string', minLength: 3 }
            },
            required: ['targetUsername']
        },
        response: {
            200: {
                description: 'Sent request',
                type: 'object',
                properties: {
                    statusCode: { type:  'number' },
                    message: { type: 'string' }
                },
                example: {
                    statusCode: 200,
                    message: "Request sent"
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest,
            ...responseSchema.forbidden
        }
    },


    updateUserFriend: {
        summary: "Update a friend request",
        tags: ["Users"],
        body: {
            type: 'object',
            properties: {
                targetUserId: { type: 'string', minLength: 3 },
                status: { 
                    type: 'string', 
                    enum: ["reject", "cancel", "accept"],
                    minLength: 3
                },
            },
            required: ["targetUserId", "status"]
        },
        response: {
            200: {
                description: 'Sent request',
                type: 'object',
                properties: {
                    statusCode: { type: 'number' },
                    message: { type: 'string' }
                },
                example: {
                    statusCode: 200,
                    message: "OK"
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
            ...responseSchema.notFound
        }
    },

    deleteUserFriend: {
        summary: "Delete a user friend",
        tags: ["Users"],
        params: {
            type: 'object',
            properties: {
                targetUserId: { type: 'string', minLength: 3 }
            },
            required: ["targetUserId"]
        },
        response: {
            200: {
                description: 'friend removed',
                type: 'object',
                properties: {
                    statusCode: { type: 'number' },
                    message: { type: 'string' }
                },
                example: {
                    statusCode: 200,
                    message: "OK"
                }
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
                description: "user servers and roles",
                items: { 
                    allOf: [
                        { $ref: "Server#" },
                        {
                            type: 'object',
                            properties: {
                                role: { type: 'string' }
                            }
                        }
                    ]
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    getUserChannels: {
        summary: "Get list of user channels",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                description: 'list of user channels',
                items: { $ref: "Channel#" }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    getUserRequestsSent: {
        summary: "Get friend requests sent",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                description: 'friend requests sent',
                items: { $ref: "Request#" }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    getUserRequestsReceived: {
        summary: "Get friend requests received",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                description: 'friend requests received',
                items: { $ref: "Request#" }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    getUserServersBans: {
        summary: "Get list of servers user is banned from",
        tags: ["Users"],
        response: {
            200: {
                type: 'array',
                // items: { $ref: "Server#" }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    getUserBlocks: {
        summary: "Get list of users blocked by user",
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

    blockUser: {
        summary: "block a user",
        tags: ["Users"],
        body: {
            type: 'object',
            properties: {
                targetUserId: { type: 'string', minLength: 3 }
            },
            required: ["targetUserId"]
        },
        response: {
            200: {
                description: 'user blocked',
                type: 'object',
                properties: {
                    statusCode: { type: 'number' },
                    message: { type: 'string' }
                },
                example: {
                    statusCode: 200,
                    message: "User blocked"
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },

    unblockUser: {
        summary: "unblock a user",
        tags: ["Users"],
        params: {
            type: 'object',
            properties: {
                targetUserId: { type: 'string', minLength: 3 }
            },
            required: ['targetUserId']
        },
        response: {
            200: {
                description: 'user unblocked',
                type: 'object',
                properties: {
                    statusCode: { type: 'number' },
                    message: { type: 'string' }
                },
                example: {
                    statusCode: 200,
                    message: "User unblocked"
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
            ...responseSchema.notFound
        }
    },


    

   
}