import { responseSchema } from "./utils.schema";

const authExchangeQuery = {
    type: 'object',
    required: ["code"],
    properties: {
        code: { type: "string" }
    }
};

const authTokenBody = {
    type: 'object',
    required: ["username", "password"],
    properties: {
        username: { type: "string" },
        password: { type: "string" }
    }
};

const authTokenResponse = {
    type: 'object',
    properties: {
        access_token: { type: "string" },
        expires_in: { type: "number" },
        refresh_expires_in: { type: "number" },
        refresh_token: { type: "string" },
        token_type: { type: "string" },
    },
    required: ["access_token", "expires_in", "refresh_token", "refresh_expires_in", "token_type"]
}

export const authSchema = {

    authMe: {
        summary: "Check if authenticated",
        tags: ["Auth"],
        response: {
            200: {
                description: "auth status",
                type: 'object',
                properties: {
                    statusCode: { type: 'number' },
                    authenticated: { type: 'boolean' },
                    user:  { $ref: "User#" }
                },
                example: {
                    statusCode: 200,
                    authenticated: true,
                    user: {
                        id: "userid",
                        username: "john",
                        email: "john@email.com"
                    }
                }
            },
        }
    },

    authExchange: {
        summary: "Exchange OAuth code for tokens and login user",
        tags: ["Auth"],
        querystring: authExchangeQuery,
        response: {
            ...responseSchema.redirectResponse,
            ...responseSchema.unauthorizedErrorResponse,
            ...responseSchema.internalErrorResponse
        },
    },

    authToken: {
        summary: "Obtain access token using username/password",
        tags: ["Auth"],
        body: authTokenBody,
        response: {
            200: authTokenResponse,
            400: {
                description: "Missing username or password",
                type: "object",
                properties: { statusCode: { type: "number" }, message: { type: "string" } },
                example: { statusCode: 400, message: "Missing username or password" }
            },
            ...responseSchema.unauthorizedErrorResponse,
            ...responseSchema.internalErrorResponse
        }
    },

    logout: {
        summary: "logout",
        tags: ["Auth"],
        response: {
            200: {
                description: "logout",
                type: 'object',
                properties: {
                    statusCode: { type: 'number' },
                    message: { type: 'boolean' },
                },
                example: {
                    statusCode: 200,
                    message: true
                }
            },
        }
    },

    login: {
        summary: "Login via OAuth",
        tags: ["Auth"],
        response: {
            302: {
                description: "Redirect to identity provider",
                headers: {
                    Location: {
                        description: "Redirect URL",
                        type: "string"
                    }
                }
            }
        }
    }

}