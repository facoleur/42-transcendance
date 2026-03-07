
export const responseSchema = {

    unauthorizedErrorResponse: {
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

    internalErrorResponse: {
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
    }

}




