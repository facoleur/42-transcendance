
import type { User } from './user';
import type { Channel } from './channel';

export type Message = {
    id: string;
    text: string;
    userId: string;
    user: User;
    channelId: string;
    channel: Channel;

}

export type MessageCreateInput = {
    text: string;
    userId: string;
    channelId: string;
}

export type MessagesGetInput = {
    messageId: string;
    userId: string;
    channelId: string;
}