import { responseSchema } from "./utils.schema";

const createMessageBody = {
    type: 'object',
    properties: {
        text: { type: "string", minLength: 1 },
        channelId: { type: "string", minLength: 1 },
    },
    required: ["text", "channelId"]
};

const messageParams = {
    type: 'object',
    properties: {
        messageId: { type: 'string', minLength: 1 }
    },
    required: ['messageId']
}

// const requiredError = {
//     description: 'Required',
//     type: 'object',
//     properties: {
//         statusCode: { type: "number", const: 400 },
//         message: {
//             type: "string",
//             enum: ["Message channelId required"]
//         }
//     }
// }

export const messageSchema = {

    message: {
        $id: "Message",
        type: "object",
        // additionalProperties: false,
        required: ["id", "text", "userId", "channelId", "createdAt"],
        properties: {
            id: { type: "string" },
            text: { type: "string" },
            userId: { type: "string" },
            channelId: { type: "string" },
            createdAt: { type: "string", format: "date-time" }
        }
    },

    getMessages: {
        summary: "Get messages",
        tags: ["Messages"],
        response: {
            200: {
                description: "list of messages",
                type: "array",
                items: { $ref: "Message#" }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        }
    },

    createMessage: {
        summary: "Create a message",
        tags: ["Messages"],
        body: createMessageBody,
        response: {
            200: {
                description: "created message",
                $ref: "Message#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.forbidden,
            ...responseSchema.badRequest,
        }
    },

    getMessage: {
        summary: "Get a message",
        tags: ["Messages"],
        params: messageParams,
        response: {
            200: {
                description: "message",
                $ref: 'Message#'
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },

    deleteMessage: {
        summary: "Delete a message",
        tags: ["Messages"],
        params: messageParams,
        response: {
            200: { 
                description: "deleted channel",
                $ref: "Message#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.forbidden,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },


}