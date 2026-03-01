
import { User } from './user';


export type RequestType = {
    id: string;
    senderId: string;
    sender: User;
    receiverId: string;
    receiver: User;
    status: string;
}


export type RequestCreateInput = {
    senderId: string;
    receiverId: string;
}


export type RequestsGetInput = {
    requestId: string;
    senderId: string;
    receiverId: string;
    status: string;
}