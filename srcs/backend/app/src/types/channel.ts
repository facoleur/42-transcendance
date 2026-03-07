
import type { Server } from './server';
import type { Message } from './message';
import type { User } from './user';

export type Channel = {
    id: string;  
    name: string | null;
    key: string | null;
    serverId: string | null;
    server: Server | null;
    messages: Message[];
    users: User[]
}

