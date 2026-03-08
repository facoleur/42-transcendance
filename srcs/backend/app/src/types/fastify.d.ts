import 'fastify'

declare module "fastify" {
    interface FastifyRequest {
        user: { 
            id: string; 
            username: string;
            email: string;
        } | null;
        metricsStartTime?: bigint;
        // cookies: {
        //     access_token?: string;
        //     refresh_token?: string;
        //     [key: string]: string | undefined;
        // };
    }
    interface FastifyInstance {
        // config: {
        //     CLIENT_SECRET: string;
        //     NODE_ENV: string;
        // };
        requireAuth: (req: any, reply:any) => Promise<void>;
    }
    interface FastifyReply {
        getResponseTime: () => Number
    }

}

export {};
