import { channelErrors, responseSchema } from "./utils.schema"

const channelParams = {
    type: 'object',
    properties: {
        channelId: { type: 'string', minLength: 2 },
    },
    required: ['channelId']
}

const createChannelBody = {
    type: 'object',
    properties: {
        name: { type: 'string', minLength: 1 },
        type: { 
            type: 'string',
            enum: ["voice", "text"]
        },
        serverId: { type: "string", minLength: 1 }
    },
    required: ['type', 'name', 'serverId']
};

const createChannelMessageBody = {
    type: 'object',
    properties: {
        text: { type: "string", minLength: 1 },
    },
    required: ["text"]
};

const updateChannelBody = {
    type: 'object',
    properties: {
        name: { type: 'string', minLength: 1 }
    },
    required: ['name']
};

export const channelSchema = {

    channel: {
        $id: "Channel",
        type: "object",
        properties: {
            id: { type: "string" },
            name: { type: "string" },
            serverId: { type: "string" },
            type: {
                type: "string",
                enum: ["voice", "text", "dm"]
            },
            recipientId: { type: "string" },
            recipientAvatar: { type: "string" }
        },
        required: ['id', 'name', 'serverId', 'type']
    },

    getChannels: {
        summary: "Get channels",
        tags: ["Channels"],    
        response: {
            200: {
                description: "list of channels",
                type: 'array',
                items: { $ref: "Channel#" },
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError            
        }
    },

    createChannel: {
        summary: "Create a channel",
        tags: ["Channels"],
        body: createChannelBody,
        response: {
            200: {
                description: "created channel",
                $ref: "Channel#",
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.forbidden,
            ...responseSchema.badRequest,
            409: channelErrors.conflict,
        }
    },

    getChannel: {
        summary: "Get a channel",
        tags: ["Channels"],
        params: channelParams,
        response: {
            200: {
                description: "channel",
                $ref: 'Channel#'
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },

    updateChannel: {
        summary: "Update a channel",
        tags: ["Channels"],
        params: channelParams,
        body: updateChannelBody,
        response: {
            200: {
                description: "updated channel",
                $ref: "Channel#"
            },
            ...responseSchema.unauthorized,
            409: channelErrors.conflict,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }

    },

    deleteChannel: {
        summary: "Delete a channel",
        tags: ["Channels"],
        Params: channelParams,
        response: {
            200: {
                description: "deleted channel",
                $ref: "Channel#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.forbidden,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },

    getChannelMessages: {
        summary: "Get a channel's messages",
        tags: ["Channels"],
        Params: channelParams,
        response: {
            200: {
                description: "channel messages",
                type: 'array',
                items: { $ref: "Message#" },
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },

    createChannelMessage: {
        summary: "Create a channel's message",
        tags: ["Channels"],
        Params: channelParams,
        Body: createChannelMessageBody,
        response: {
            200: {
                description: "channel message",
                $ref: "Message#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }

    },

    getChannelUsers: {
        summary: "Get a channel's users",
        tags: ["Channels"],
        Params: channelParams,
        response: {
            200: {
                description: "channel users",
                type: 'array',
                items: { $ref: "User#" },
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },



}