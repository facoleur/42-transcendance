export const queryKeys = {
  messages: {
    all: (channelId: string) => ["messages", channelId] as const,
    infinite: (channelId: string) =>
      ["messages", channelId, "infinite"] as const,
  },
  servers: {
    all: () => ["servers"] as const,
    joined: () => ["servers", "joined"] as const,
    discover: () => ["servers", "discover"] as const,
    detail: (id: string) => ["servers", id] as const,
    channels: (id: string) => ["servers", id, "channels"] as const,
    members: (id: string) => ["servers", id, "members"] as const,
    bans: (id: string) => ["servers", id, "bans"] as const,
  },
  dms: {
    all: () => ["dms"] as const,
    detail: (id: string) => ["dms", id] as const,
    byUser: (userId: string) => ["dms", "user", userId] as const,
  },
  friends: {
    all: () => ["friends"] as const,
    detail: (id: string) => ["friends", id] as const,
    pendingSent: () => ["friends", "pending", "sent"] as const,
    pendingReceived: () => ["friends", "pending", "received"] as const,
  },
  blocks: {
    all: () => ["blocks"] as const,
  },
  channels: {
    byServer: (serverId: string) => ["channels", serverId] as const,
  },
  members: {
    all: () => ["members"] as const,
  },
  setup: {
    all: () => ["setup"] as const,
  },
  settings: {
    all: () => ["settings"] as const,
  },
  user: {
    me: () => ["user", "me"] as const,
  },
};
