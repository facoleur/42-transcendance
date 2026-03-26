import { io } from "../server";
import { websocketEventsEmittedTotal } from "../metrics";

export const messageService = {
  messageCreated(message: string) {
    const msg = JSON.parse(message);
    console.log(msg);
    const room = msg.channelId;

    websocketEventsEmittedTotal.inc({ event: "message:created" });
    io.to(room).emit("message:created", msg);
  },
};
