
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

const requiredError = {
    description: 'Server name required',
    type: 'object',
    properties: {
        statusCode: { type: "number", const: 400 },
        message: { type: "string" }
    },
    required: ["statusCode", "message"],
    example: {
        statusCode: 400,
        message: "Server name required"
    }
}

const PermissionDeniedError = {
    description: 'Not permitted',
    type: 'object',
    properties: {
        statusCode: { type: "number", const: 403 },
        message: { type: "string" }
    },
    required: ["statusCode", "message"],
    example: {
        statusCode: 403,
        message: "Forbidden"
    }
}

const serverParams = {
    type: 'object',
    properties: {
        serverId: { type: 'string' }
    },
    required: ['serverId']
}

const serverBody = {
    type: 'object',
    properties: {
        name: { type: 'string' }
    },
    required: ['name']
}


export const serverSchema = {
    getServers: {
        summary: "Get servers",
        tags: ["Servers"],
        response: {
            200: {
                description: "list of servers",
                type: 'array',
                items: { $ref: "Server#"},
                required: ["id", "name"]
            },
            401: unauthorizedError
        }
    },

    getServer: {
        summary: "Get a server",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "get a server",
                $ref: 'Server#'
            },
            401: unauthorizedError
        }
    },
     
    createServer: {
        summary: "Create a server",
        tags: ["Servers"],
        body: serverBody,
        response: {
            200: {
                description: "created server",
                $ref: "Server#"
            },
            401: unauthorizedError,
            409: conflictError,
            400: requiredError
        }
    },

    updateServer: {
        summary: "Update a server",
        tags: ["Servers"],
        body: serverBody,
        params: serverParams,
        response: {
            200: {
                description: "update server",
                $ref: "Server#"
            },
            401: unauthorizedError,
            409: conflictError
        }
    },

    deleteServer: {
        summary: "Delete a server",
        tags: ["Servers"],
        params: serverParams,
        response: {
            200: {
                description: "delete server",
                $ref: "Server#"
            },
            401: unauthorizedError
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
            401: unauthorizedError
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
            401: unauthorizedError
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
            401: unauthorizedError
        }
    },

    kickServer: {
        summary: "Kick a user from a server",
        tags: ["Servers"],
        params: {
            type: "object",
            properties: {
                ...serverParams.properties,
                targetUserId: { type: "string" }
            },
            required: [...serverParams.required, "targetUserId"]

        },
        response: {
            200: {
                description: "kick from server",
                $ref: "Server#"
            },
            401: unauthorizedError,
            403: PermissionDeniedError
        }
    },

    banServer: {
        summary: "Ban a user from a server",
        tags: ["Servers"],
        params: serverParams,
        body: {
            type: 'object',
            properties: {
                targetUserId: { type: 'string' }
            },
            required: ['targetUserId']
        },
        response: {
            200: {
                description: "ban from server",
                $ref: "Server#"
            },
            401: unauthorizedError,
            403: PermissionDeniedError,
            
        }
    },

    getServerChannels: {
        summary: "get server channels",
        tags: ["Servers"],
        params: serverParams,
        response: {
            401: unauthorizedError
        }
    },

    createServerChannel: {
        summary: "create server channel",
        tags: ["Servers"],
        response: {
            401: unauthorizedError
        }
    }
}
