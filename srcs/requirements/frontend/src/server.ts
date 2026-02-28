// import { Server } from "socket.io";

// const JSON_SERVER_URL = process.env.JSON_SERVER_URL ?? "http://localhost:3001";

// const io = new Server(3002, {
//   cors: { origin: "*" },
// });

// io.on("connection", (socket) => {
//   console.log("socket connected:", socket.id);

//   socket.on("join_room", ({ room }) => {
//     socket.join(room);
//     console.log(`${socket.id} joined ${room}`);
//   });

//   socket.on("leave_room", ({ room }) => {
//     socket.leave(room);
//     console.log(`${socket.id} left ${room}`);
//   });

//   socket.on("message:send", async (payload) => {
//     const message = {
//       ...payload,
//       createdAt: new Date().toISOString(),
//     };

//     try {
//       const res = await fetch(`${JSON_SERVER_URL}/messages`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(message),
//       });
//       const saved = await res.json();

//       const room = payload.channelId
//         ? `channel:${payload.channelId}`
//         : `dm:${payload.recipientId}`;

//       io.to(room).emit("message:new", saved);
//       console.log(`message persisted and broadcast to ${room}:`, saved.id);
//     } catch (err) {
//       console.error("failed to persist message:", err);
//     }
//   });

//   socket.on("disconnect", () => {
//     console.log("socket disconnected:", socket.id);
//   });
// });

// console.log("Socket server running on port 3002");
