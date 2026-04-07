function parseDate(input: unknown, fallback: Date) {
  const s = typeof input === "string" ? input : "";
  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : fallback;
}

export function getMockSummary(q: any) {
  const to = parseDate(q.to, new Date());
  const from = parseDate(q.from, new Date(to.getTime() - 7 * 86400000));

  return {
    filters: {
      from: from.toISOString(),
      to: to.toISOString(),
      serverId: q.serverId ?? null,
      channelId: q.channelId ?? null,
      userId: q.userId ?? null,
    },
    totals: {
      messages: 1234,
      activeUsers: 42,
      friendRequests: 12,
    },
    breakdown: {
      dmVsServer: [
        { label: "DM", value: 420 },
        { label: "Server", value: 814 },
      ],
      topChannels: [
        { label: "general", value: 300 },
        { label: "random", value: 250 },
      ],
    },
  };
}

export function getMockTimeseries(q: any) {
  const to = parseDate(q.to, new Date());
  const from = parseDate(q.from, new Date(to.getTime() - 7 * 86400000));

  const points = [];
  const dayMs = 86400000;
  for (let t = from.getTime(); t <= to.getTime(); t += dayMs) {
    points.push({
      ts: new Date(t).toISOString().slice(0, 10),
      messages: Math.floor(80 + Math.random() * 120),
      friendRequests: Math.floor(1 + Math.random() * 8),
    });
  }

  return {
    filters: {
      from: from.toISOString(),
      to: to.toISOString(),
      serverId: q.serverId ?? null,
      channelId: q.channelId ?? null,
      userId: q.userId ?? null,
    },
    points,
  };
}
