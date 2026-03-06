// somewhere global.d.ts or types/socket.d.ts
import "socket.io";

declare module "socket.io" {
  interface Socket {
    user: {
      id: string;
      name: string;
    };
  }
}
