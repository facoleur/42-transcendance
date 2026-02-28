
import { RequestType } from './request';


export type User = {
    id: string;
    name: string;
    friends: User[];
    friendof: User[];
    requestsSent: RequestType[];
    requestsReceived: RequestType[];
}

export type UserAddFriendInput = {
    userId: string;
    friendId: string;
}

export type UserUpsertUserInput = {
    userId: string;
    username: string;
    email: string;
}

export type UsersGetInput = {
    userId: string;
    username: string;
    email: string;
}