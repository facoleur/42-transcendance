import { emitToRoom } from "../emit";
import { SOCKET_EVENTS } from "../events";

export const messageService = {
  messageCreated(message: string) {
    const msg = JSON.parse(message);
    emitToRoom(msg.channelId, SOCKET_EVENTS.MESSAGE_CREATED, msg);
  },
};
