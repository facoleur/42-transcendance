
const channelParams = {
    type: 'object',
    properties: {
        channelId: { type: 'string' },
    },
    required: ['channelId']
}

const channelBody = {
    type: 'object',
    properties: {
        name: { type: 'string' },
    }
}

export const channelSchema = {

    getChannels: {
        summary: "Get channels",
        tags: ["Channels"],    
    },

    createChannel: {
        summary: "Create a channel",
        tags: ["Channels"],
        body: {
            type: 'object',
            properties: {
                name: { type: 'string' },
                type: { type: 'string' },
                serverId: { type: 'string' },
                friendId: { type: 'string' },
            },
            required: ['type']

        }
    },

    getChannel: {
        summary: "Get a channel",
        tags: ["Channels"],
        params: channelParams
    },

    updateChannel: {
        summary: "Update a channel",
        tags: ["Channels"],
        params: channelParams,
        body: channelBody,
    },

    deleteChannel: {
        summary: "Delete a channel",
        tags: ["Channels"],
        Params: channelParams
    },

    getChannelMessages: {
        summary: "Get a channel's messages",
        tags: ["Channels"],
        Params: channelParams
    },

    createChannelMessage: {
        summary: "Create a channel's message",
        tags: ["Channels"],
        Params: channelParams
    },

    getChannelUsers: {
        summary: "Get a channel's users",
        tags: ["Channels"],
        Params: channelParams
    },



}