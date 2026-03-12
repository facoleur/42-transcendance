


export type Room  = {
    id: string;
    users: Set<string>;
    channels: Set<string>;
}