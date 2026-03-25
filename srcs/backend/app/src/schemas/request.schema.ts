import { responseSchema } from "./utils.schema";

const requestParams = {
    type: 'object',
    properties: {
        requestId: { type: 'string', minLength: 1 },
    },
    required: ['requestId']
};

const createRequestBody = {
    type: 'object',
    properties: {
        receiverId: { type: 'string', minLength: 1 },
    },
    required: ['receiverId']
};

const updateRequestBody = {
    type: 'object',
    properties: {
        status: { 
            type: 'string',
            enum: ["accepted", "cancelled"]
        },
        
    },
    required: ['status']
};


export const requestSchema = {

    request: {
        $id: "Request",
        type: "object",
        properties: {
            id: { type: "string" },
            senderId: { type: "string" },
            receiverId: { type: "string" },
            status: { 
                type: "string",
                enum: ["pending"], // "accepted", "cancelled"]
            }
        }
    },

    getRequests: {
        summary: "Get requests",
        tags: ["Requests"],
        response: {
            200: {
                description: "list of requests",
                type: 'array',
                items: { $ref: 'Request#' },
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError
        } 
    },

    getRequest: {
        summary: "Get a request",
        tags: ["Requests"],
        params: requestParams,
        response: {
            200: {
                description: "request",
                $ref: "Request#"
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },

    createRequest: {
        summary: "Create a request",
        tags: ["Requests"],
        body: createRequestBody,
        response: {
            200: {
                description: "created request",
                $ref: 'Request#'
            },
            ...responseSchema.unauthorized,
            ...responseSchema.internalServerError,
            ...responseSchema.badRequest,
            ...responseSchema.notFound

        }
    },

    updateRequest: {
        summary: "Update a request",
        tags: ["Requests"],
        params: requestParams,
        body: updateRequestBody,
        response: {
            200: {
                description: "updated request",
                type: "object",
                properties: {
                    statusCode: { type: "number" },
                    message: { type: "string" }
                },
                example: {
                    statusCode: 200,
                    message: "OK"
                }
            },
            ...responseSchema.unauthorized,
            ...responseSchema.forbidden,
            ...responseSchema.internalServerError,
            ...responseSchema.notFound,
            ...responseSchema.badRequest
        }
    },

    // deleteRequest: {
    //     summary: "Delete a request",
    //     tags: ["Requests"],
    //     params: requestParams,
    //     response: {
    //         200: {
    //             description: "deleted request",
    //             $ref: "Request"
    //         },
    //         ...responseSchema.unauthorized,
    //         ...responseSchema.internalServerError,
    //         ...responseSchema.forbidden,
    //         ...responseSchema.notFound,
    //         ...responseSchema.badRequest,
    //     }
    // },
    
}