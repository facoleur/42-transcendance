
export const channelErrors = {

    conflict: {
        description: 'Conflict error',
        type: "object",
        properties: {
            statusCode: { type: "number", const: 409 },
            message: { type: "string" }
        },
        required: ["statusCode", "message"],
        example: {
            statusCode: 409,
            message: "Channel name already exists"
        }
    },

    // required: {
    //     description: 'Required',
    //     type: 'object',
    //     properties: {
    //         statusCode: { type: "number", const: 400 },
    //         message: { 
    //             type: "string",
    //             enum: ["Channel name required", "Channel type required"]
    //         }
    //     },
    //     required: ["statusCode", "message"],
    //     example: {
    //         statusCode: 400,
    //         message: "Channel name required"
    //     }
    // },
}


export const responseSchema = {

    unauthorized: {
        401: {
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
    },

    internalServerError: {
        500: {
            description: "Internal server error",
            type: "object",
            properties: {
                statusCode: { type: "number" },
                message: { type: "string" }
            },
            example: {
                statusCode: 500,
                message: "Error"
            }
        }
    },

    redirectResponse: {
        302: {
            description: "Successful login - redirect to frontend",
            headers: {
                Location: {
                    description: "Redirect URL",
                    type: "string"
                }
            }
        }
    },

    forbidden: {
        403: {
            description: 'Forbidden',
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
    },

    notFound: {
        404: {
            description: 'Not found',
            type: 'object',
            properties: {
                statusCode: { type: "number", const: 404 },
                message: { type: "string" }
            },
            required: ["statusCode", "message"],
            example: {
                statusCode: 404,
                message: "Not found"
            }
        }
    },

    badRequest: {
        400: {
            description: 'Bad request',
            type: 'object',
            properties: {
                statusCode: { type: "number", const: 400 },
                message: { type: "string" }
            },
            required: ["statusCode", "message"],
            example: {
                statusCode: 400,
                message: "Bad request"
            }
        }
    },

}




