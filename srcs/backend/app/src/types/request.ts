
import type { User } from './user';


export type RequestType = {
    id: string;
    senderId: string;
    sender: User;
    receiverId: string;
    receiver: User;
    status: string;
}

