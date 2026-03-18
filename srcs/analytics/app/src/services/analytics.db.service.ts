import { pool } from "../db/pool";

type Filters = {
  from: Date;
  to: Date;
  serverId?: string | null;
  channelId?: string | null;
  userId?: string | null;
  limit?: number | null;
};

function clampLimit(limit: any, fallback = 10) {
  const n = Number(limit);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(Math.max(Math.trunc(n), 1), 50);
}

export async function getServersFromDb() {
  const sql = `
    SELECT
      s."id" as "serverId",
      s."name" as "serverName"
    FROM "Server" s
    ORDER BY s."name" ASC
  `;

  const res = await pool.query(sql);

  return {
    items: res.rows.map((r) => ({
      serverId: r.serverId,
      serverName: r.serverName,
    })),
  };
}

export async function getTopChannelsFromDb(f: Filters) {
  const limit = clampLimit(f.limit, 10);

  const params: any[] = [f.from.toISOString(), f.to.toISOString()];
  let i = params.length;

  const where: string[] = [
    `m."createdAt" >= $1`,
    `m."createdAt" <= $2`,
    `c."type" = 'text'`, // top channels = only server text channels
  ];

  if (f.userId) {
    params.push(f.userId);
    i++;
    where.push(`m."userId" = $${i}`);
  }

  if (f.channelId) {
    params.push(f.channelId);
    i++;
    where.push(`m."channelId" = $${i}`);
  }

  if (f.serverId) {
    params.push(f.serverId);
    i++;
    where.push(`c."serverId" = $${i}`);
  }

  params.push(limit);
  i++;

  const sql = `
    SELECT
      c."id" as "channelId",
      CASE
        WHEN s."name" IS NULL THEN COALESCE(c."name", '(unnamed)')
        ELSE COALESCE(c."name", '(unnamed)') || ' (' || s."name" || ')'
      END as "channelName",
      COUNT(*)::int as "messages"
    FROM "Message" m
    JOIN "Channel" c ON c."id" = m."channelId"
    LEFT JOIN "Server" s ON s."id" = c."serverId"
    WHERE ${where.join(" AND ")}
    GROUP BY c."id", c."name", s."name"
    ORDER BY COUNT(*) DESC
    LIMIT $${i}
  `;

  const res = await pool.query(sql, params);

  return {
    filters: {
      from: f.from.toISOString(),
      to: f.to.toISOString(),
      serverId: f.serverId ?? null,
      channelId: f.channelId ?? null,
      userId: f.userId ?? null,
      limit,
    },
    items: res.rows.map((r) => ({
      channelId: r.channelId,
      channelName: r.channelName,
      messages: Number(r.messages ?? 0),
    })),
  };
}

export async function getTopUsersFromDb(f: Filters) {
  const limit = clampLimit(f.limit, 10);

  const params: any[] = [f.from.toISOString(), f.to.toISOString()];
  let i = params.length;

  const where: string[] = [
    `m."createdAt" >= $1`,
    `m."createdAt" <= $2`,
    `c."type" IN ('dm', 'text')`, // ignore voice channels for message analytics
  ];

  if (f.channelId) {
    params.push(f.channelId);
    i++;
    where.push(`m."channelId" = $${i}`);
  }

  if (f.serverId) {
    params.push(f.serverId);
    i++;
    where.push(`c."serverId" = $${i}`);
  }

  if (f.userId) {
    params.push(f.userId);
    i++;
    where.push(`m."userId" = $${i}`);
  }

  params.push(limit);
  i++;

  const sql = `
    SELECT
      u."id" as "userId",
      u."username" as "username",
      COUNT(*)::int as "messages"
    FROM "Message" m
    JOIN "User" u ON u."id" = m."userId"
    JOIN "Channel" c ON c."id" = m."channelId"
    WHERE ${where.join(" AND ")}
    GROUP BY u."id", u."username"
    ORDER BY COUNT(*) DESC, u."id" ASC
    LIMIT $${i}
  `;

  const res = await pool.query(sql, params);

  return {
    filters: {
      from: f.from.toISOString(),
      to: f.to.toISOString(),
      serverId: f.serverId ?? null,
      channelId: f.channelId ?? null,
      userId: f.userId ?? null,
      limit,
    },
    items: res.rows.map((r) => ({
      userId: r.userId,
      username: r.username,
      messages: Number(r.messages ?? 0),
    })),
  };
}

export async function getSummaryFromDb(f: Filters) {
  const params: any[] = [f.from.toISOString(), f.to.toISOString()];
  let i = params.length;

  const where: string[] = [
    `m."createdAt" >= $1`,
    `m."createdAt" <= $2`,
    `c."type" IN ('dm', 'text')`, // only channels that can logically contain text analytics
  ];

  if (f.userId) {
    params.push(f.userId);
    i++;
    where.push(`m."userId" = $${i}`);
  }

  if (f.channelId) {
    params.push(f.channelId);
    i++;
    where.push(`m."channelId" = $${i}`);
  }

  if (f.serverId) {
    params.push(f.serverId);
    i++;
    where.push(`c."serverId" = $${i}`);
  }

  const sql = `
    SELECT
      COUNT(*)::int as "messages",
      COUNT(DISTINCT m."userId")::int as "activeUsers",
      COUNT(*) FILTER (WHERE c."type" = 'dm')::int as "dmMessages",
      COUNT(*) FILTER (WHERE c."type" = 'text')::int as "serverMessages"
    FROM "Message" m
    JOIN "Channel" c ON c."id" = m."channelId"
    WHERE ${where.join(" AND ")}
  `;

  const res = await pool.query(sql, params);

  const row = res.rows[0] ?? {
    messages: 0,
    activeUsers: 0,
    dmMessages: 0,
    serverMessages: 0,
  };

  // Friend requests: choose only pending requests created in the period
  const reqRes = await pool.query(
    `
    SELECT COUNT(*)::int as "friendRequests"
    FROM "Request"
    WHERE "createdAt" >= $1
      AND "createdAt" <= $2
      AND "status" = 'pending'
    `,
    [f.from.toISOString(), f.to.toISOString()]
  );

  const friendRequests =
    Number(reqRes.rows?.[0]?.friendRequests ?? reqRes.rows?.[0]?.friendrequests ?? 0);

  return {
    filters: {
      from: f.from.toISOString(),
      to: f.to.toISOString(),
      serverId: f.serverId ?? null,
      channelId: f.channelId ?? null,
      userId: f.userId ?? null,
    },
    totals: {
      messages: Number(row.messages ?? 0),
      activeUsers: Number(row.activeUsers ?? row.activeusers ?? 0),
      friendRequests,
    },
    breakdown: {
      dmVsServer: [
        { label: "DM", value: Number(row.dmMessages ?? row.dmmessages ?? 0) },
        { label: "Server", value: Number(row.serverMessages ?? row.servermessages ?? 0) },
      ],
    },
  };
}

export async function getTimeseriesFromDb(f: Filters) {
  const params: any[] = [f.from.toISOString(), f.to.toISOString()];
  let i = params.length;

  const where: string[] = [
    `m."createdAt" >= $1`,
    `m."createdAt" <= $2`,
    `c."type" IN ('dm', 'text')`,
  ];

  if (f.userId) {
    params.push(f.userId);
    i++;
    where.push(`m."userId" = $${i}`);
  }

  if (f.channelId) {
    params.push(f.channelId);
    i++;
    where.push(`m."channelId" = $${i}`);
  }

  if (f.serverId) {
    params.push(f.serverId);
    i++;
    where.push(`c."serverId" = $${i}`);
  }

  const sql = `
    SELECT
      to_char(date_trunc('day', m."createdAt"), 'YYYY-MM-DD') as "ts",
      COUNT(*)::int as "messages"
    FROM "Message" m
    JOIN "Channel" c ON c."id" = m."channelId"
    WHERE ${where.join(" AND ")}
    GROUP BY 1
    ORDER BY 1 ASC
  `;

  const res = await pool.query(sql, params);

  return {
    filters: {
      from: f.from.toISOString(),
      to: f.to.toISOString(),
      serverId: f.serverId ?? null,
      channelId: f.channelId ?? null,
      userId: f.userId ?? null,
    },
    points: res.rows.map((r) => ({
      ts: r.ts,
      messages: Number(r.messages ?? 0),
    })),
  };
}

export async function getActiveUsersTimeseriesFromDb(f: Filters) {
  const params: any[] = [f.from.toISOString(), f.to.toISOString()];
  let i = params.length;

  const where: string[] = [
    `m."createdAt" >= $1`,
    `m."createdAt" <= $2`,
    `c."type" IN ('dm', 'text')`,
  ];

  if (f.userId) {
    params.push(f.userId);
    i++;
    where.push(`m."userId" = $${i}`);
  }

  if (f.channelId) {
    params.push(f.channelId);
    i++;
    where.push(`m."channelId" = $${i}`);
  }

  if (f.serverId) {
    params.push(f.serverId);
    i++;
    where.push(`c."serverId" = $${i}`);
  }

  const sql = `
    SELECT
      to_char(date_trunc('day', m."createdAt"), 'YYYY-MM-DD') as "ts",
      COUNT(DISTINCT m."userId")::int as "activeUsers"
    FROM "Message" m
    JOIN "Channel" c ON c."id" = m."channelId"
    WHERE ${where.join(" AND ")}
    GROUP BY 1
    ORDER BY 1 ASC
  `;

  const res = await pool.query(sql, params);

  return {
    filters: {
      from: f.from.toISOString(),
      to: f.to.toISOString(),
      serverId: f.serverId ?? null,
      channelId: f.channelId ?? null,
      userId: f.userId ?? null,
    },
    points: res.rows.map((r) => ({
      ts: r.ts,
      activeUsers: Number(r.activeUsers ?? r.activeusers ?? 0),
    })),
  };
}

export async function getChannelShareFromDb(f: Filters) {
  const params: any[] = [f.from.toISOString(), f.to.toISOString()];
  let i = params.length;

  const where: string[] = [
    `m."createdAt" >= $1`,
    `m."createdAt" <= $2`,
    `c."type" = 'text'`,
  ];

  if (f.userId) {
    params.push(f.userId);
    i++;
    where.push(`m."userId" = $${i}`);
  }

  if (f.channelId) {
    params.push(f.channelId);
    i++;
    where.push(`m."channelId" = $${i}`);
  }

  if (f.serverId) {
    params.push(f.serverId);
    i++;
    where.push(`c."serverId" = $${i}`);
  }

  const sql = `
    SELECT
      c."id" as "channelId",
      CASE
        WHEN s."name" IS NULL THEN COALESCE(c."name", '(unnamed)')
        ELSE COALESCE(c."name", '(unnamed)') || ' (' || s."name" || ')'
      END as "channelName",
      COUNT(*)::int as "messages"
    FROM "Message" m
    JOIN "Channel" c ON c."id" = m."channelId"
    LEFT JOIN "Server" s ON s."id" = c."serverId"
    WHERE ${where.join(" AND ")}
    GROUP BY c."id", c."name", s."name"
    ORDER BY COUNT(*) DESC
  `;

  const res = await pool.query(sql, params);

  return {
    filters: {
      from: f.from.toISOString(),
      to: f.to.toISOString(),
      serverId: f.serverId ?? null,
      channelId: f.channelId ?? null,
      userId: f.userId ?? null,
    },
    items: res.rows.map((r) => ({
      channelId: r.channelId,
      channelName: r.channelName,
      value: Number(r.messages ?? 0),
    })),
  };
}
