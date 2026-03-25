import { channelErrors, responseSchema } from "./utils.schema";

const conflictError = {
    description: 'Conflict error',
    type: "object",
    properties: {
        statusCode: { type: "number", const: 409 },
        message: { type: "string" }
    },
    required: ["statusCode", "message"],
    example: {
        statusCode: 409,
        message: "Server name already exists"
    }
};

const serverParams = {
    type: 'object',
    properties: {
        serverId: { type: 'string', minLength: 1 }
    },
    required: ['serverId']
}

const createServerBody = {
    type: 'object',
    properties: {
        name: { type: 'string', minLength: 1 }
    },
    required: ['name']
};

const createServerChannelBody = {
    type: 'object',
    properties: {
        name: { type: 'string', minLength: 1 },
        type: { 
            type: 'string',
            enum: ["voice", "text"]
        },
    },
    required: ['name', 'type']
};


export const serverSchema = {
    server: {
        $id: "Server",
        type: 'object',
        properties: {
            id: { type: "string" },
            name: { type: "string" },
            logo: { type: ["string", "null"] },
        },
        required: ["id", "name"]
    },

    uploadLogo: {
        summary: "Upload server logo",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                type: 'object',
                properties: {
                    logo: { type: 'string' }
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.badRequest,
            ...responseSchema.internalServerError
        }
    },

    getServers: {
        summary: "Get public servers",
        tags: ["Servers"],
        response: {
            200: {
                description: "list of servers",
                type: 'array',
                items: { $ref: "Server#"},
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
        }
    },

    getServersMe: {
        summary: "Get servers user belongs to",
        tags: ["Servers"],
        response: {
            200: {
                description: "list of servers",
                type: 'array',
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
            ...responseSchema.internalServerError,
        }
    },

    getServer: {
        summary: "Get a server",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "server",
                allOf: [
                    { $ref: 'Server#' },
                    {
                        type: 'object',
                        properties: {
                            role: { type: 'string' }
                        }
                    }
                ]
               
            },
            ...responseSchema.unauthorized,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.forbidden,
            ...responseSchema.badRequest
        }
    },
     
    createServer: {
        summary: "Create a server",
        tags: ["Servers"],
        body: createServerBody,
        response: {
            200: {
                description: "created server",
                $ref: "Server#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
            409: conflictError,
            
        }
    },

    updateServer: {
        summary: "Update a server",
        tags: ["Servers"],
        body: createServerBody,
        params: serverParams,
        response: {
            200: {
                description: "updated server",
                $ref: "Server#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
            ...responseSchema.forbidden,
            409: conflictError
        }
    },

    deleteServer: {
        summary: "Delete a server",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "deleted server",
                $ref: "Server#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.notFound,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest
        }
    },

    getServerUsers: {
        summary: "Get server users",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "get server users",
                type: 'array',
                items: { $ref: "User#"},
                required: ["id", "username"]
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest,
            ...responseSchema.forbidden
        }        
    },

    joinServer: {
        summary: "join server",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "join server",
                $ref: "Server#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
        }
    },

    leaveServer: {
        summary: "Leave a server",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "leave server",
                $ref: "Server#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
            ...responseSchema.forbidden
        }
    },

    kickServer: {
        summary: "Kick a user from a server",
        tags: ["Servers"],
        params: {
            type: "object",
            properties: {
                ...serverParams.properties,
                targetUserId: { type: "string", minLength: 1 }

            },
            required: [...serverParams.required, "targetUserId"]

        },
        response: {
            200: {
                description: "kick from server",
                $ref: "Server#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest
        }
    },

    banServer: {
        summary: "Ban a user from a server",
        tags: ["Servers"],
        params: serverParams,
        body: {
            type: 'object',
            properties: {
                targetUserId: { type: 'string', minLength: 1 }
            },
            required: ['targetUserId']
        },
        response: {
            200: {
                description: "ban from server",
                type: 'object',
                properties: {
                    serverId: { type: 'string' },
                    userId: { type: 'string' }
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest
            
        }
    },

    unbanServer: {
        summary: "Unban a user from a server",
        tags: ["Servers"],
        params: {
            type: 'object',
            properties: {
                ...serverParams.properties,
                targetUserId: { type: 'string', minLength: 1 }
            },
            required: [
                ...(serverParams.required ?? []),
                "targetUserId"
            ]
        },
        
        response: {
            200: {
                description: "unban from server",
                $ref: "Server#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest
            
        }
    },

    getUserServerChannels: {
        summary: "get server channels",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "server channels",
                type: 'array',
                items: { $ref: 'Channel#' }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest
        }
    },

    getServerBans: {
        summary: "Get users banned by server ",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "server bans",
                type: 'array',
                items: { 
                    type: 'object',
                    properties: { 
                        id: { type: 'string' },
                        username: { type: 'string' }
                    },
                    required: ['id', 'username']
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest
        }
    },




    createServerChannel: {
        summary: "create a server channel",
        tags: ["Servers"],
        params: serverParams,
        body: createServerChannelBody,
        response: {
            200: {
                description: "server channel",
                $ref: "Channel#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.notFound,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
            409: channelErrors.conflict,
            

        }
    }
}
