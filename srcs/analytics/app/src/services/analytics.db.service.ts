import { prisma } from "../db/prisma";

type Filters = {
  from: Date;
  to: Date;
  serverId?: string | null;
  channelId?: string | null;
  userId?: string | null;
  limit?: number | null;
};

type ChannelTypeFilter = "textOnly" | "dmAndText";

function clampLimit(limit: unknown, fallback = 10) {
  const n = Number(limit);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(Math.max(Math.trunc(n), 1), 50);
}

function buildResponseFilters(f: Filters, limit?: number) {
  return {
    from: f.from.toISOString(),
    to: f.to.toISOString(),
    serverId: f.serverId ?? null,
    channelId: f.channelId ?? null,
    userId: f.userId ?? null,
    ...(limit !== undefined ? { limit } : {}),
  };
}

function buildMessageWhereClause(
  f: Filters,
  mode: ChannelTypeFilter,
  withLimit = false,
) {
  const params: Array<string | number> = [
    f.from.toISOString(),
    f.to.toISOString(),
  ];

  const where: string[] = [`m."createdAt" >= $1`, `m."createdAt" <= $2`];

  if (mode === "textOnly") {
    where.push(`c."type" = 'text'`);
  } else {
    where.push(`c."type" IN ('dm', 'text')`);
  }

  if (f.userId) {
    params.push(f.userId);
    where.push(`m."userId" = $${params.length}`);
  }

  if (f.channelId) {
    params.push(f.channelId);
    where.push(`m."channelId" = $${params.length}`);
  }

  if (f.serverId) {
    params.push(f.serverId);
    where.push(`c."serverId" = $${params.length}`);
  }

  const limit = withLimit ? clampLimit(f.limit, 10) : undefined;

  if (withLimit && limit !== undefined) {
    params.push(limit);
  }

  return {
    whereSql: where.join(" AND "),
    params,
    limit,
    limitPlaceholder:
      withLimit && limit !== undefined ? `$${params.length}` : undefined,
  };
}

async function rawQuery<T>(
  sql: string,
  params: Array<string | number> = [],
): Promise<T[]> {
  return prisma.$queryRawUnsafe<T[]>(sql, ...params);
}

export async function getServersFromDb() {
  const items = await prisma.server.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return {
    items: items.map((s) => ({
      serverId: s.id,
      serverName: s.name,
    })),
  };
}

export async function getTopChannelsFromDb(f: Filters) {
  const { whereSql, params, limit, limitPlaceholder } = buildMessageWhereClause(
    f,
    "textOnly",
    true,
  );

  const rows = await rawQuery<{
    channelId: string;
    channelName: string;
    messages: number;
  }>(
    `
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
    WHERE ${whereSql}
    GROUP BY c."id", c."name", s."name"
    ORDER BY COUNT(*) DESC
    LIMIT ${limitPlaceholder}
    `,
    params,
  );

  return {
    filters: buildResponseFilters(f, limit),
    items: rows.map((r) => ({
      channelId: r.channelId,
      channelName: r.channelName,
      messages: Number(r.messages ?? 0),
    })),
  };
}

export async function getTopUsersFromDb(f: Filters) {
  const { whereSql, params, limit, limitPlaceholder } = buildMessageWhereClause(
    f,
    "dmAndText",
    true,
  );

  const rows = await rawQuery<{
    userId: string;
    username: string;
    messages: number;
  }>(
    `
    SELECT
      u."id" as "userId",
      u."username" as "username",
      COUNT(*)::int as "messages"
    FROM "Message" m
    JOIN "User" u ON u."id" = m."userId"
    JOIN "Channel" c ON c."id" = m."channelId"
    WHERE ${whereSql}
    GROUP BY u."id", u."username"
    ORDER BY COUNT(*) DESC, u."id" ASC
    LIMIT ${limitPlaceholder}
    `,
    params,
  );

  return {
    filters: buildResponseFilters(f, limit),
    items: rows.map((r) => ({
      userId: r.userId,
      username: r.username,
      messages: Number(r.messages ?? 0),
    })),
  };
}

export async function getSummaryFromDb(f: Filters) {
  const { whereSql, params } = buildMessageWhereClause(f, "dmAndText");

  const [summaryRows, friendRequestCount] = await Promise.all([
    rawQuery<{
      messages: number;
      activeUsers: number;
      dmMessages: number;
      serverMessages: number;
    }>(
      `
      SELECT
        COUNT(*)::int as "messages",
        COUNT(DISTINCT m."userId")::int as "activeUsers",
        COUNT(*) FILTER (WHERE c."type" = 'dm')::int as "dmMessages",
        COUNT(*) FILTER (WHERE c."type" = 'text')::int as "serverMessages"
      FROM "Message" m
      JOIN "Channel" c ON c."id" = m."channelId"
      WHERE ${whereSql}
      `,
      params,
    ),
    prisma.request.count({
      where: {
        createdAt: {
          gte: f.from,
          lte: f.to,
        },
        status: "pending",
      },
    }),
  ]);

  const row = summaryRows[0] ?? {
    messages: 0,
    activeUsers: 0,
    dmMessages: 0,
    serverMessages: 0,
  };

  return {
    filters: buildResponseFilters(f),
    totals: {
      messages: Number(row.messages ?? 0),
      activeUsers: Number(row.activeUsers ?? 0),
      friendRequests: friendRequestCount,
    },
    breakdown: {
      dmVsServer: [
        { label: "DM", value: Number(row.dmMessages ?? 0) },
        { label: "Server", value: Number(row.serverMessages ?? 0) },
      ],
    },
  };
}

export async function getTimeseriesFromDb(f: Filters) {
  const { whereSql, params } = buildMessageWhereClause(f, "dmAndText");

  const rows = await rawQuery<{
    ts: string;
    messages: number;
  }>(
    `
    SELECT
      to_char(date_trunc('day', m."createdAt"), 'YYYY-MM-DD') as "ts",
      COUNT(*)::int as "messages"
    FROM "Message" m
    JOIN "Channel" c ON c."id" = m."channelId"
    WHERE ${whereSql}
    GROUP BY 1
    ORDER BY 1 ASC
    `,
    params,
  );

  return {
    filters: buildResponseFilters(f),
    points: rows.map((r) => ({
      ts: r.ts,
      messages: Number(r.messages ?? 0),
    })),
  };
}

export async function getActiveUsersTimeseriesFromDb(f: Filters) {
  const { whereSql, params } = buildMessageWhereClause(f, "dmAndText");

  const rows = await rawQuery<{
    ts: string;
    activeUsers: number;
  }>(
    `
    SELECT
      to_char(date_trunc('day', m."createdAt"), 'YYYY-MM-DD') as "ts",
      COUNT(DISTINCT m."userId")::int as "activeUsers"
    FROM "Message" m
    JOIN "Channel" c ON c."id" = m."channelId"
    WHERE ${whereSql}
    GROUP BY 1
    ORDER BY 1 ASC
    `,
    params,
  );

  return {
    filters: buildResponseFilters(f),
    points: rows.map((r) => ({
      ts: r.ts,
      activeUsers: Number(r.activeUsers ?? 0),
    })),
  };
}

export async function getChannelShareFromDb(f: Filters) {
  const { whereSql, params } = buildMessageWhereClause(f, "textOnly");

  const rows = await rawQuery<{
    channelId: string;
    channelName: string;
    messages: number;
  }>(
    `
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
    WHERE ${whereSql}
    GROUP BY c."id", c."name", s."name"
    ORDER BY COUNT(*) DESC
    `,
    params,
  );

  return {
    filters: buildResponseFilters(f),
    items: rows.map((r) => ({
      channelId: r.channelId,
      channelName: r.channelName,
      value: Number(r.messages ?? 0),
    })),
  };
}
