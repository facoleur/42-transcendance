import { websocketEventsEmittedTotal } from "./metrics";
import { io } from "./server";

export function emitToRoom(room: string, event: string, data?: unknown): void {
  console.log(`[ws->client] ${event} -> ${room}`, data ?? "");
  websocketEventsEmittedTotal.inc({ event });
  io.to(room).emit(event, data);
}

export function emitToRooms(
  rooms: string[],
  event: string,
  data?: unknown,
): void {
  console.log(`[ws->client] ${event} -> [${rooms.join(", ")}]`, data ?? "");
  websocketEventsEmittedTotal.inc({ event });
  io.to(rooms).emit(event, data);
}
