import 'fastify'

declare module "fastify" {
    interface FastifyRequest {
        user: { 
            id: string; 
            username: string;
            email: string;
        } | null;
        cookies: {
            access_token?: string;
            refresh_token?: string;
        }
    }
    interface FastifyInstance {
        config: {
            CLIENT_SECRET: string;
            NODE_ENV: string;
            
        }
    }

}

export {};