

import { Channel } from './channel';
import { User } from './user';

export type Server = {
    id: string;
    name: string;
    channels: Channel[];
    users: User[];
}


export type ServersGetInput = {
   userId: string;
   serverName: string;
   serverId: string;
}




export type ServerCreateInput = {
    userId: string;
    name: string;
}

export type ServerJoinInput = {
    userId: string;
    serverId: string;
}