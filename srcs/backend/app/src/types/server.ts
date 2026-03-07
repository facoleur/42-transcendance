

import type { Channel } from './channel';
import type { User } from './user';

export type Server = {
    id: string;
    name: string;
    channels: Channel[];
    users: [User, ...User[]];
}

