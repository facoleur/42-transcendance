
import { Server } from './server';
import { Message } from './message';
import { User } from './user';

export type Channel = {
    id: string;  
    name: string | null;
    key: string | null;
    serverId: string | null;
    server: Server | null;
    messages: Message[];
    users: User[]
}


export type ChannelCreateInput = {
    name?: string;
    userId: string;
    friendId?: string;
    serverId?: string;
}

export type ChannelCreateOutput = (
    | { ok: boolean; channel: Channel }
    | { ok: boolean; message?: string }
)

export type ChannelsGetInput = {
    userId: string;
    channelName: string;
    serverId: string;
}