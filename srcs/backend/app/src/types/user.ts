
import type { RequestType } from './request';


export type User = {
    id: string;
    username: string;
    email: string;
    bio?: string;
    avatar?: string;
    friends?: User[] | [];
    friendof?: User[] | [];
    requestsSent?: RequestType[] | [];
    requestsReceived?: RequestType[] | [];
    createdAt?: Date;
}

// export type UserAddFriendInput = {
//     userId: string;
//     friendId: string;
// }

// // export type UserUpsertUserInput = {
// //     userId: string;
// //     username: string;
// //     email: string;
// // }

// export type UsersGetInput = {
//     userId: string;
//     username: string;
//     email: string;
// }