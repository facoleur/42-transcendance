import 'fastify'
import type { RequestStatus } from '../generated/prisma/enums';

declare module "fastify" {
    interface FastifyRequest {
        user: { 
            id: string; 
            username: string;
            email: string;
        } | null;
        channel: {
            id: string;
            name: string | null;
            serverId: string | null;
            type: string
        } | null;
        message: {
            id: string;
            text: string;
            userId: string;
            channelId: string;
            createdAt: Date;
        } | null;
        request: {
            id: string;
            senderId: string;
            receiverId: string;
            status: RequestStatus;
        } | null;
    }
    
    interface FastifyInstance {
        requireAuth: (req: any, reply:any) => Promise<void>;
    }
   

}

export {};