

export const authSchema = {

    authMe: {
        summary: "Get authenticated user",
        tags: ["Auth"],
        response: {
            200: {
                description: "Auth user data",
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    username: { type: 'string' },
                    email: { type: 'string' }
                    // message: { type: 'string' }
                }
            },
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
        }
    }
}