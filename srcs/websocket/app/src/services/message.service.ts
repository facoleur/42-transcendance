import { websocketEventsEmittedTotal } from "../metrics";
import { io } from "../server";

export const messageService = {
  messageCreated(message: string) {
    const msg = JSON.parse(message);
    const room = msg.channelId;

    websocketEventsEmittedTotal.inc({ event: "message:created" });
    io.to(room).emit("message:created", msg);
  },
};
